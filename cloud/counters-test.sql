-- Checks 0002-counters.sql on a throwaway local database. Never run this on the real one.
--   createdb domt_test
--   psql -v ON_ERROR_STOP=1 -d domt_test -f cloud/counters-test.sql
\set QUIET on
do $$ begin
 if current_database() <> 'domt_test' then raise exception 'Use a database called domt_test'; end if;
 if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
 if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;
\ir public-schema.sql
create table before_it as select p.oid::regprocedure::text as what, md5(p.prosrc) as body from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and p.prokind = 'f';
\ir 0002-counters.sql

do $$
declare v json; v_day integer := (now() at time zone 'utc')::date - date '1970-01-01'; v_n bigint; i integer;
 r text := repeat('a', 32); r2 text := repeat('b', 32); bad json;
begin
 assert not exists (select from before_it b where not exists (select from pg_proc p where p.oid::regprocedure::text = b.what and md5(p.prosrc) = b.body)), 'An old function changed';
 set local role anon;
 v := public.domt_tally('2.7.0', r, json_build_array(json_build_object('d', v_day, 'k', 'visit', 'n', 'first'), json_build_object('d', v_day, 'k', 'use', 'n', 'shop'), json_build_object('d', v_day, 'k', 'use', 'n', 'shop')));
 assert v->>'ok' = 'true', v::text;
 -- The answer was lost, so the game sends the same batch again.
 v := public.domt_tally('2.7.0', r, json_build_array(json_build_object('d', v_day, 'k', 'visit', 'n', 'first')));
 assert v->>'ok' = 'true', v::text;
 -- Another player, with some nonsense mixed in.
 v := public.domt_tally('2.7.0', r2, ('[{"d":' || v_day || ',"k":"visit","n":"first"},{"d":' || v_day - 1 || ',"k":"visit","n":"first"},{"d":' || v_day - 60 || ',"k":"visit","n":"day1"},{"d":' || v_day + 9 || ',"k":"visit","n":"day1"},{"d":"x","k":"visit","n":"day1"},{"d":99999999999999,"k":"visit","n":"day1"},{"d":-1,"k":"visit","n":"day1"},{"d":1.5,"k":"visit","n":"day1"},{"k":"use","n":"shop"},{"d":' || v_day || ',"k":"use","n":"Robert"},{"d":' || v_day || ',"k":"visit","n":"shop"},5,null,"a",[1],{}]')::json);
 assert v->>'ok' = 'true', v::text;
 reset role;
 select count(*) into v_n from private.daily_tally; assert v_n = 3, 'Rows: ' || v_n;
 select n into v_n from private.daily_tally where name = 'first' and day = current_date; assert v_n = 2, 'Two first days, counted ' || v_n;
 select n into v_n from private.daily_tally where name = 'shop'; assert v_n = 1, 'Once per day and request';
 -- Refused whole.
 foreach bad in array array['{}'::json, '[]'::json, '5'::json, 'null'::json, (select json_agg(json_build_object('d', v_day, 'k', 'use', 'n', 'hq')) from generate_series(1, 61)), json_build_array(json_build_object('x', repeat('y', 9000)))] loop
  v := public.domt_tally('2.7.0', repeat('c', 32), bad); assert v->>'error' = 'invalid', bad::text;
 end loop;
 assert public.domt_tally('2.7.0', null, '[1]')->>'error' = 'invalid';
 assert public.domt_tally('2.7.0', 'ABC', '[1]')->>'error' = 'invalid';
 assert public.domt_tally('two', r, '[1]')->>'error' = 'invalid';
 assert public.domt_tally(null, r, '[1]')->>'error' = 'invalid';
 assert public.domt_tally('2.7.0', r, null)->>'error' = 'invalid';
 select count(*) into v_n from private.tally_receipts; assert v_n = 2, 'A refused request leaves no receipt';
 -- Old receipts go. New ones stay.
 update private.tally_receipts set at = now() - interval '15 days' where receipt = r;
 perform public.domt_tally('2.7.0', repeat('d', 32), json_build_array(json_build_object('d', v_day, 'k', 'visit', 'n', 'day1')));
 assert not exists (select from private.tally_receipts where receipt = r) and exists (select from private.tally_receipts where receipt = r2);
 -- The reports.
 select day_1_pct into v_n from private.return_report where day = current_date; assert v_n = 100, 'One of one came back';
 assert (select pct from private.feature_report where feature = 'shop') is not null;
 -- Rate limit for one address.
 for i in 1..70 loop v := public.domt_tally('2.7.0', md5(i::text), json_build_array(json_build_object('d', v_day, 'k', 'use', 'n', 'hq'))); end loop;
 assert v->>'error' = 'busy', v::text;
end $$;

-- The browser can call the function and see nothing else.
do $$
declare t text; who text;
begin
 foreach who in array array['anon', 'authenticated'] loop
  assert not has_schema_privilege(who, 'private', 'usage'), who;
  foreach t in array array['tally_names', 'daily_tally', 'tally_receipts', 'return_report', 'feature_report'] loop
   assert not has_table_privilege(who, 'private.' || t, 'select, insert, update, delete'), who || ' ' || t;
  end loop;
 end loop;
 assert has_function_privilege('anon', 'public.domt_tally(text, text, json)', 'execute');
 assert not has_function_privilege('authenticated', 'public.domt_tally(text, text, json)', 'execute');
 assert (select bool_and(relrowsecurity) from pg_class where oid in ('private.tally_names'::regclass, 'private.daily_tally'::regclass, 'private.tally_receipts'::regclass));
end $$;
\echo Counters passed: shared totals only, repeats ignored, nonsense refused, limits hold, old functions unchanged.
