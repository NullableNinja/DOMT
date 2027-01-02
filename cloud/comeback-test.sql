-- Checks 0003-comeback.sql on a throwaway local database. Never run this on the real one.
--   createdb domt_test
--   psql -v ON_ERROR_STOP=1 -d domt_test -f cloud/comeback-test.sql
-- It runs counters-test.sql first, which builds everything up to 0002 and checks it.
\set QUIET on
\ir counters-test.sql
delete from private.daily_tally; delete from private.tally_receipts;
delete from private.taps;
create table before_3 as select p.oid::regprocedure::text as what, md5(p.prosrc) as body from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and p.prokind = 'f'
 union all select viewname, md5(definition) from pg_views where schemaname = 'private';

-- The new game against the old server: the known tick counts, the new ones are skipped, and nobody is told off.
do $$
declare v json; v_day integer := (now() at time zone 'utc')::date - date '1970-01-01';
begin
 set local role anon;
 v := public.domt_tally('2.8', repeat('1', 32), ('[{"d":' || v_day || ',"k":"visit","n":"week"},{"d":' || v_day || ',"k":"use","n":"back3"},{"d":' || v_day || ',"k":"use","n":"day7"}]')::json);
 reset role;
 assert v->>'ok' = 'true', v::text;
 assert (select count(*) from private.daily_tally) = 1, 'Only the known name counts';
 delete from private.daily_tally;
end $$;

\ir 0003-comeback.sql
\ir 0003-comeback.sql

do $$
declare v json; v_day integer := (now() at time zone 'utc')::date - date '1970-01-01'; r record; who text; i integer;
begin
 assert not exists (select from before_3 b where not exists (select from pg_proc p where p.oid::regprocedure::text = b.what and md5(p.prosrc) = b.body)
  and not exists (select from pg_views where viewname = b.what and md5(definition) = b.body)), 'Something old changed';
 -- Ten people started a week ago and four a month ago. Today two and one of them are here, one after a long break.
 insert into private.daily_tally(day, version, kind, name, n) values (current_date - 7, '2.8', 'visit', 'first', 10), (current_date - 30, '2.7', 'visit', 'first', 4);
 set local role anon;
 for i in 1..2 loop
  v := public.domt_tally('2.8', repeat(i::text, 31) || 'a', ('[{"d":' || v_day || ',"k":"visit","n":"week"},{"d":' || v_day || ',"k":"use","n":"day7"}]')::json); assert v->>'ok' = 'true', v::text;
 end loop;
 v := public.domt_tally('2.8', repeat('3', 32), ('[{"d":' || v_day || ',"k":"visit","n":"month"},{"d":' || v_day || ',"k":"use","n":"back14"},{"d":' || v_day || ',"k":"use","n":"day30"},{"d":' || v_day || ',"k":"use","n":"backplay"}]')::json); assert v->>'ok' = 'true', v::text;
 v := public.domt_tally('2.8', repeat('4', 32), ('[{"d":' || v_day || ',"k":"visit","n":"later"},{"d":' || v_day || ',"k":"use","n":"back3"}]')::json); assert v->>'ok' = 'true', v::text;
 reset role;
 select * into r from private.comeback_report where day = current_date;
 assert r.day_7 = 2 and r.day_7_pct = 20 and r.day_30 = 1 and r.day_30_pct = 25, r::text;
 assert r.back_3_13 = 1 and r.back_14 = 1 and r.played = 1 and r.played_pct = 50, r::text;
 assert (select visitors from private.return_report where day = current_date) = 4, 'Four people are four visitors';
 foreach who in array array['anon', 'authenticated'] loop
  assert not has_table_privilege(who, 'private.comeback_report', 'select, insert, update, delete'), who;
 end loop;
end $$;
\echo Comeback counters passed: old server skips them, exact days and breaks add up, visitors unchanged, nothing old changed.
