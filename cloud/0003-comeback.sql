-- Coming back after a break, and exact day-7 and day-30 returns. Run once, after 0002-counters.sql.
-- It only adds five names to the list of things that can be counted, and one report. No table,
-- function, view or total that exists already changes. Until it runs, the server skips these names and
-- keeps the rest of each batch, so the game can be published first. Running it twice changes nothing.
--
-- These are kind "use", not "visit": return_report adds up every visit as a visitor, and somebody who
-- comes back is one visitor, not two. They do appear as rows in feature_report.
-- Still one shared total for a day and version. Nothing says who ticked.
begin;

insert into private.tally_names(kind, name) values
 ('use', 'back3'),     -- first visit after 3 to 13 days away
 ('use', 'back14'),    -- first visit after 14 days or more
 ('use', 'backplay'),  -- a board was finished on one of those days
 ('use', 'day7'),      -- a visit exactly 7 days after the first
 ('use', 'day30')      -- a visit exactly 30 days after the first
on conflict do nothing;

-- For Tommy. Not reachable from the browser.
-- day_7_pct is the share of the people who started seven days earlier that came on this exact day.
-- played_pct is the share of people coming back after a break who finished a board that day.
create or replace view private.comeback_report with (security_invoker = true) as
 with days as (select day,
   coalesce(sum(n) filter (where kind = 'visit' and name = 'first'), 0) as first_day,
   coalesce(sum(n) filter (where kind = 'use' and name = 'day7'), 0) as day_7,
   coalesce(sum(n) filter (where kind = 'use' and name = 'day30'), 0) as day_30,
   coalesce(sum(n) filter (where kind = 'use' and name = 'back3'), 0) as back_3_13,
   coalesce(sum(n) filter (where kind = 'use' and name = 'back14'), 0) as back_14,
   coalesce(sum(n) filter (where kind = 'use' and name = 'backplay'), 0) as played
  from private.daily_tally group by day)
 select d.day, d.day_7, round(100.0 * d.day_7 / nullif(w.first_day, 0), 1) as day_7_pct,
  d.day_30, round(100.0 * d.day_30 / nullif(m.first_day, 0), 1) as day_30_pct,
  d.back_3_13, d.back_14, d.played, round(100.0 * d.played / nullif(d.back_3_13 + d.back_14, 0), 1) as played_pct
 from days d left join days w on w.day = d.day - 7 left join days m on m.day = d.day - 30;

revoke all on private.comeback_report from public, anon, authenticated;
commit;
