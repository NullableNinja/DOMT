-- Checks 0004-accounts.sql on a throwaway local database, on top of public-schema.sql alone. Then 0002 and 0003
-- arrive afterwards. Never run this on the real one.
--   createdb domt_test
--   psql -v ON_ERROR_STOP=1 -d domt_test -f cloud/accounts-test.sql
-- The other order, 0002 and 0003 first, is in accounts-late-test.sql.
\set QUIET on
do $$ begin
 if current_database() <> 'domt_test' then raise exception 'Use a database called domt_test'; end if;
 if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
 if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;
\ir public-schema.sql
\ir accounts-checks.sql
create table with_4 as select p.oid::regprocedure::text as what, md5(p.prosrc) as body, p.proacl::text as acl from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and p.prokind = 'f';
delete from private.taps;
\ir 0002-counters.sql
\ir 0003-comeback.sql
do $$
declare v json; v_day integer := (now() at time zone 'utc')::date - date '1970-01-01';
begin
 assert not exists (select from with_4 b where not exists (select from pg_proc p where p.oid::regprocedure::text = b.what and md5(p.prosrc) = b.body and p.proacl::text is not distinct from b.acl)), 'A function changed';
 set local role authenticated; perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","session_id":"00000000-0000-0000-0000-00000000000b","amr":[{"method":"otp","timestamp":1}]}', true);
 assert public.domt_family_load('aaaaaaaa')#>>'{save,highest}' = '77'; assert public.domt_family_store('aaaaaaaa', 1, '{"highest":78,"version":2}')->>'revision' = '2'; reset role;
 set local role anon; v := public.domt_tally('2.9', repeat('1', 32), ('[{"d":' || v_day || ',"k":"visit","n":"week"},{"d":' || v_day || ',"k":"use","n":"back3"}]')::json); assert v->>'ok' = 'true', v::text; reset role;
 assert (select count(*) from private.daily_tally) = 2, 'Both counters work';
end $$;
\echo Accounts passed on public-schema.sql alone, and 0002 and 0003 fit on top.
