-- The checks themselves. Started by accounts-test.sql and accounts-late-test.sql, never alone.
-- A small stand-in for Supabase Auth: the table, sessions that go with it, and the two functions that read the token.
create schema auth;
create table auth.users(id uuid primary key, email text);
create table auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, created_at timestamptz default now());
create table auth.audit_log_entries(id uuid primary key default gen_random_uuid(), payload json);
alter table auth.users enable row level security;
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
grant usage on schema auth to anon, authenticated;
insert into auth.users values ('00000000-0000-0000-0000-00000000000a', 'a@example.com'), ('00000000-0000-0000-0000-00000000000b', 'b@example.com');
insert into auth.sessions(id, user_id) select id, id from auth.users;
delete from private.taps;
create table before_4 as select p.oid::regprocedure::text as what, md5(p.prosrc) as body from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and p.prokind = 'f';
create table acl_4 as select oid::regprocedure::text as what, proacl::text as acl from pg_proc where oid::regprocedure::text in (select what from before_4);
select public.domt_store('ABCDEABCDEABCDEABCD0', 0, '{"highest":9,"version":2}') \gset
\ir 0004-accounts.sql
\ir 0004-accounts.sql

do $$
declare v json; i integer; f record; who text; big text := '{"highest":5,"version":2,"x":"' || repeat('y', 1500000) || '"}';
begin
 assert not exists (select from before_4 b where not exists (select from pg_proc p where p.oid::regprocedure::text = b.what and md5(p.prosrc) = b.body)), 'An old function changed';
 assert not exists (select from acl_4 a join pg_proc p on p.oid::regprocedure::text = a.what where p.proacl::text is distinct from a.acl), 'Rights on an old function changed';
 -- Who may do what.
 for f in select p.oid, p.proname, p.proconfig, p.prosecdef, n.nspname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and p.proname like '%family%' loop
  assert f.prosecdef and f.proconfig @> array['search_path=""'], f.proname || ' needs a fixed search path';
  assert not has_function_privilege('anon', f.oid, 'execute'), f.proname || ' is open to strangers';
  assert has_function_privilege('authenticated', f.oid, 'execute') = (f.nspname = 'public'), f.proname;
 end loop;
 for f in select c.oid, c.relname, c.relrowsecurity from pg_class c where c.relname in ('families', 'family_people', 'family_saves') loop
  assert f.relrowsecurity, f.relname;
  foreach who in array array['anon', 'authenticated'] loop assert not has_table_privilege(who, f.oid, 'select, insert, update, delete'), f.relname; end loop;
 end loop;
 begin set local role anon; perform public.domt_family(); assert false, 'A stranger got in'; exception when insufficient_privilege then reset role; end;
 begin set local role authenticated; perform 1 from private.family_people; assert false, 'The table is open'; exception when insufficient_privilege then reset role; end;

 set local role authenticated;
 -- A token without a person, for somebody unknown, and an anonymous one.
 perform set_config('request.jwt.claims', '', true); assert public.domt_family()->>'error' = 'login';
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000f"}', true); assert public.domt_family()->>'error' = 'login'; assert public.domt_family_person('aaaaaaaa', 1)->>'error' = 'login';
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","session_id":"00000000-0000-0000-0000-00000000000a","amr":[{"method":"otp"}],"is_anonymous":true}', true); assert public.domt_family()->>'error' = 'login';

 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","session_id":"00000000-0000-0000-0000-00000000000a","amr":[{"method":"otp","timestamp":1}]}', true);
 v := public.domt_family(); assert v->>'names' = 'false' and json_array_length(v->'people') = 0, v::text;
 -- A nickname does not get in without a yes.
 v := public.domt_family_person('aaaaaaaa', 13, 'Mia'); assert v->>'ok' = 'true' and v->>'named' = 'false', v::text;
 assert public.domt_family()#>>'{people,0,name}' is null, 'The nickname was stored without a yes';
 perform public.domt_family_names(true); v := public.domt_family_person('aaaaaaaa', 13, 'Mia'); assert v->>'named' = 'true';
 assert public.domt_family()#>>'{people,0,name}' = 'Mia';
 perform public.domt_family_names(false); assert public.domt_family()#>>'{people,0,name}' is null, 'A no deletes what is there';
 assert public.domt_family_names(null)->>'error' = 'invalid';
 foreach who in array array['', 'x', 'AAAAAAAA', 'aaaaaaaaa', 'aaaa aaa', '../../..'] loop assert public.domt_family_person(who, 1)->>'error' = 'invalid', who; end loop;
 assert public.domt_family_person(null, 1)->>'error' = 'invalid'; assert public.domt_family_person('aaaaaaaa', 64)->>'error' = 'invalid'; assert public.domt_family_person('aaaaaaaa', null)->>'error' = 'invalid';
 foreach who in array array['', repeat('x', 41), '<b>', E'a\nb'] loop assert public.domt_family_person('aaaaaaaa', 1, who)->>'error' = 'invalid', who; end loop;

 -- Saves: the same rules as with a code.
 v := public.domt_family_load('aaaaaaaa'); assert v->>'revision' = '0' and v->>'save' is null, v::text;
 for i in 0..4 loop v := public.domt_family_store('aaaaaaaa', i, json_build_object('highest', i + 1, 'version', 2)::text); assert (v->>'revision')::integer = i + 1, v::text; end loop;
 assert public.domt_family_store('aaaaaaaa', 2, '{"highest":1,"version":2}')->>'error' = 'changed';
 assert public.domt_family_load('aaaaaaaa')#>>'{save,highest}' = '5'; assert public.domt_family_load('aaaaaaaa', 3)#>>'{save,highest}' = '3'; assert public.domt_family_load('aaaaaaaa', 2)->>'error' = 'missing';
 assert public.domt_family_load('aaaaaaaa', null, 5)->>'same' = 'true';
 assert public.domt_family_store('bbbbbbbb', 0, '{"highest":1,"version":2}')->>'error' = 'left', 'Nobody of that name';
 foreach who in array array['5', '[]', '{', '{"highest":3}', 'null'] loop assert public.domt_family_store('aaaaaaaa', 5, who)->>'error' = 'invalid', who; end loop;
 assert public.domt_family_store('aaaaaaaa', 5, repeat(' ', 1572865))->>'error' = 'large';
 v := public.domt_family(); assert v#>>'{people,0,highest}' = '5' and v#>>'{people,0,revision}' = '5', v::text;

 -- The neighbors see nothing of it and cannot reach it by knowing the id.
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","session_id":"00000000-0000-0000-0000-00000000000b","amr":[{"method":"otp","timestamp":1}]}', true);
 assert json_array_length(public.domt_family()->'people') = 0; assert public.domt_family_load('aaaaaaaa')->>'error' = 'left'; assert public.domt_family_store('aaaaaaaa', 5, '{"highest":1,"version":2}')->>'error' = 'left';
 assert public.domt_family_remove('aaaaaaaa')->>'error' = 'missing';
 -- The same id in two households is two players.
 perform public.domt_family_person('aaaaaaaa', 2); perform public.domt_family_store('aaaaaaaa', 0, '{"highest":77,"version":2}');
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","session_id":"00000000-0000-0000-0000-00000000000a","amr":[{"method":"otp","timestamp":1}]}', true); assert public.domt_family_load('aaaaaaaa')#>>'{save,highest}' = '5';

 -- Six players. One leaves and comes back.
 for i in 2..6 loop assert public.domt_family_person('aaaaaaa' || i, i)->>'ok' = 'true'; end loop;
 assert public.domt_family_person('aaaaaaa7', 7)->>'error' = 'full';
 assert public.domt_family_remove('aaaaaaaa')->>'ok' = 'true'; assert public.domt_family_load('aaaaaaaa')->>'error' = 'left'; assert public.domt_family_store('aaaaaaaa', 5, '{"highest":9,"version":2}')->>'error' = 'left';
 assert public.domt_family_person('aaaaaaa7', 7)->>'ok' = 'true'; assert public.domt_family_remove('aaaaaaaa', true)->>'error' = 'full';
 perform public.domt_family_remove('aaaaaaa7'); assert public.domt_family_remove('aaaaaaaa', true)->>'ok' = 'true'; assert public.domt_family_load('aaaaaaaa')#>>'{save,highest}' = '5', 'Back with the save';
 reset role; update private.family_people set gone = gone - 2592000001 where person = 'aaaaaaa7'; set local role authenticated;
 perform public.domt_family(); reset role; assert not exists (select from private.family_people where person = 'aaaaaaa7'), 'Thirty days are over';
 -- Delete now: only for somebody who was taken out, and only in one's own household.
 set local role authenticated; assert public.domt_family_forget('aaaaaaa5')->>'error' = 'missing', 'Still in the household'; perform public.domt_family_remove('aaaaaaa5'); assert public.domt_family_forget('aaaaaaa5')->>'ok' = 'true'; assert public.domt_family_remove('aaaaaaa5', true)->>'error' = 'missing'; perform public.domt_family_person('aaaaaaa5', 5); reset role;
 -- One household cannot fill the database.
 set local role authenticated;
 for i in 2..6 loop perform public.domt_family_store('aaaaaaa' || i, 0, big); v := public.domt_family_store('aaaaaaa' || i, 1, big); end loop;
 v := public.domt_family_store('aaaaaaa6', 0, big); assert v->>'error' = 'large', v::text;
 reset role; assert (select sum(octet_length(payload)) from private.family_saves) <= 12582912 + 100;
 -- Limits for one account, whatever the address.
 update private.taps set n = 900 where bucket like 'family-of-load%'; set local role authenticated; assert public.domt_family_load('aaaaaaaa')->>'error' = 'busy'; reset role;
 assert not exists (select from private.taps where bucket like '%00000000-0000%'), 'The id of the account is not in the counters';

 -- Signing out counts at once, somebody else's sign-in does not help, and 90 days are the end.
 set local role authenticated;
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true); assert public.domt_family()->>'error' = 'login', 'No sign-in named';
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","session_id":"00000000-0000-0000-0000-00000000000b","amr":[{"method":"otp","timestamp":1}]}', true); assert public.domt_family()->>'error' = 'login', 'A sign-in of the neighbors';
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","session_id":"00000000-0000-0000-0000-00000000000a","amr":[{"method":"otp","timestamp":1}]}', true); assert public.domt_family()->>'error' is null;
 foreach who in array array['', ',"amr":[]', ',"amr":null', ',"amr":["otp"]', ',"amr":[{"method":"password"}]', ',"amr":[{"method":"recovery"},{"method":"totp"}]'] loop
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","session_id":"00000000-0000-0000-0000-00000000000a"' || who || '}', true); assert public.domt_family()->>'error' = 'login', 'Signed in without a code: ' || who;
 end loop;
 perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","session_id":"00000000-0000-0000-0000-00000000000a","amr":[{"method":"otp","timestamp":1}]}', true);
 reset role; update auth.sessions set created_at = now() - interval '91 days' where user_id::text like '%a'; set local role authenticated; assert public.domt_family()->>'error' = 'login', 'Ninety days are over';
 reset role; update auth.sessions set created_at = now() where user_id::text like '%a';

 -- Delete everything.
 insert into auth.audit_log_entries(payload) values ('{"actor_id":"00000000-0000-0000-0000-00000000000a","actor_username":"a@example.com"}'), ('{"actor_id":"00000000-0000-0000-0000-000000000000","actor_username":"A@example.com"}'), ('{"actor_id":"00000000-0000-0000-0000-00000000000b","actor_username":"b@example.com"}');
 update auth.sessions set created_at = now() - interval '11 minutes' where user_id::text like '%a'; set local role authenticated; assert public.domt_family_delete()->>'error' = 'fresh', 'An old sign-in deletes nothing'; assert json_array_length(public.domt_family()->'people') > 0;
 reset role; update auth.sessions set created_at = now() where user_id::text like '%a';
 set local role authenticated; assert public.domt_family_delete()->>'ok' = 'true'; assert public.domt_family()->>'error' = 'login', 'The old token opens nothing'; assert public.domt_family_person('aaaaaaaa', 1)->>'error' = 'login'; reset role;
 assert (select count(*) from auth.audit_log_entries) = 1 and not exists (select from auth.audit_log_entries where payload::text ilike '%a@example.com%'), 'The log still names the address';
 assert (select count(*) from auth.users) = 1 and (select count(*) from auth.sessions) = 1;
 assert not exists (select from private.families where owner::text like '%a') and not exists (select from private.family_people where owner::text like '%a') and not exists (select from private.family_saves where owner::text like '%a');
 assert (select count(*) from private.family_saves) = 1, 'The neighbors keep theirs';
 -- Save codes never noticed.
 set local role anon; assert public.domt_load('ABCDEABCDEABCDEABCD0')#>>'{save,highest}' = '9'; reset role;
end $$;
