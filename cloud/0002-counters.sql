-- Two anonymous daily counters for the public game (Supabase project "domt").
-- Run once, after cloud/public-schema.sql. It only adds: no existing table, function or row
-- changes. Until it is applied the game keeps its ticks on the device and says nothing.
--
-- visit: first | day1 | week | month | later. Days since this device started playing.
-- use:   the name of a feature opened that day.
-- Every tick adds one to a shared total for a day and version. There is no player, device or
-- save in the request or in the tables, so one person's ticks cannot be told apart or joined up.
begin;

-- The only things that can be counted. Add a row here before the game sends a new name.
create table private.tally_names(
 kind text not null check (kind in ('visit', 'use')),
 name text not null check (name ~ '^[a-z][a-z0-9]{1,15}$'),
 primary key(kind, name)
);
insert into private.tally_names(kind, name) values
 ('visit', 'first'), ('visit', 'day1'), ('visit', 'week'), ('visit', 'month'), ('visit', 'later'),
 ('use', 'daily'), ('use', 'events'), ('use', 'prize'), ('use', 'clock'), ('use', 'trips'), ('use', 'race'),
 ('use', 'week'), ('use', 'game'), ('use', 'shift'), ('use', 'payday'), ('use', 'bonus'), ('use', 'shop'),
 ('use', 'hq'), ('use', 'studio'), ('use', 'staff'), ('use', 'album'), ('use', 'story'), ('use', 'mail'),
 ('use', 'streak'), ('use', 'tools'), ('use', 'skill'), ('use', 'fold'), ('use', 'shuffle'), ('use', 'moves'),
 ('use', 'headstart'), ('use', 'saver'), ('use', 'practice'),
 -- Friend links, and one name kept ready for later.
 ('use', 'share'), ('use', 'link'), ('use', 'annex');

create table private.daily_tally(
 day date not null,
 version text not null,
 kind text not null,
 name text not null,
 n bigint not null default 0,
 primary key(day, version, kind, name),
 foreign key(kind, name) references private.tally_names(kind, name)
);
-- A random number for one request, so sending it again after a lost answer adds nothing.
-- The game makes a new one each time. Dropped after two weeks.
create table private.tally_receipts(receipt text primary key, at timestamptz not null default now());
create index tally_receipts_at on private.tally_receipts(at);
alter table private.tally_names enable row level security;
alter table private.daily_tally enable row level security;
alter table private.tally_receipts enable row level security;

-- Each tick is {d: days since 1970 on the player's calendar, k: kind, n: name}.
create function public.domt_tally(p_version text, p_receipt text, p_ticks json) returns json
language plpgsql security definer set search_path = '' as $$
declare v_today integer := (now() at time zone 'utc')::date - date '1970-01-01';
begin
 if p_version is null or p_version !~ '^[0-9]{1,3}(\.[0-9]{1,3}){1,2}$' or p_receipt is null or p_receipt !~ '^[0-9a-f]{32}$'
  or p_ticks is null or octet_length(p_ticks::text) > 8192 or json_typeof(p_ticks) <> 'array' then return json_build_object('error', 'invalid'); end if;
 if json_array_length(p_ticks) not between 1 and 60 then return json_build_object('error', 'invalid'); end if;
 if not private.allow('tally', 60, 3600) or pg_database_size(current_database()) > 450000000 then return json_build_object('error', 'busy'); end if;
 delete from private.tally_receipts where at < now() - interval '14 days';
 insert into private.tally_receipts(receipt) values (p_receipt) on conflict do nothing;
 if not found then return json_build_object('ok', true); end if;
 -- Unknown names and days outside the last month are skipped. A day, kind and name counts once per
 -- request. Rows are taken in one order, so two requests at the same moment cannot block each other.
 insert into private.daily_tally as t(day, version, kind, name, n)
 select date '1970-01-01' + x.d, p_version, x.kind, x.name, 1 from (
  select distinct case when e.value->>'d' ~ '^[0-9]{1,6}$' then (e.value->>'d')::integer end as d, a.kind, a.name
  from json_array_elements(p_ticks) as e(value)
  join private.tally_names as a on a.kind = e.value->>'k' and a.name = e.value->>'n') as x
 where x.d between v_today - 31 and v_today + 1
 order by 1, 2, 3, 4
 on conflict (day, version, kind, name) do update set n = t.n + 1;
 return json_build_object('ok', true);
end $$;

-- The reports Tommy reads. Not reachable from the browser.
-- People who came back, by day. Compare day1 with the "first" of the day before.
create view private.return_report with (security_invoker = true) as
 with days as (select day, sum(n) as visitors,
   coalesce(sum(n) filter (where name = 'first'), 0) as first_day, coalesce(sum(n) filter (where name = 'day1'), 0) as day_1,
   coalesce(sum(n) filter (where name = 'week'), 0) as days_2_7, coalesce(sum(n) filter (where name = 'month'), 0) as days_8_30,
   coalesce(sum(n) filter (where name = 'later'), 0) as later
  from private.daily_tally where kind = 'visit' group by day)
 select d.*, round(100.0 * d.day_1 / nullif(before.first_day, 0)) as day_1_pct from days d left join days before on before.day = d.day - 1;
-- Share of visitors who used each feature, by week.
create view private.feature_report with (security_invoker = true) as
 with weeks as (select date_trunc('week', day)::date as week, kind, name, sum(n) as n from private.daily_tally group by 1, 2, 3),
  seen as (select week, sum(n) as visitors from weeks where kind = 'visit' group by week)
 select w.week, w.name as feature, w.n as days_used, s.visitors as visitor_days, round(100.0 * w.n / nullif(s.visitors, 0), 1) as pct
 from weeks w left join seen s using (week) where w.kind = 'use';

revoke all on private.tally_names, private.daily_tally, private.tally_receipts, private.return_report, private.feature_report from public, anon, authenticated;
revoke all on function public.domt_tally(text, text, json) from public, anon, authenticated;
grant execute on function public.domt_tally(text, text, json) to anon;
commit;
