-- Cloud saves and level totals for the public game (Supabase project "domt").
-- Nothing here identifies a player. A save belongs to whoever holds its code,
-- and only a hash of the code is stored. Level stats are running totals.
-- The browser can call the four functions at the bottom and nothing else.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.saves(
 owner text not null,
 revision integer not null check (revision > 0),
 saved_at bigint not null,
 payload text not null check (octet_length(payload) <= 1572864),
 primary key(owner, revision)
);
create table private.level_stats(
 week date not null,
 version text not null,
 mode text not null,
 level integer not null,
 players bigint not null default 0,      -- first time anyone tried it on a device
 starts bigint not null default 0,
 wins bigint not null default 0,
 losses bigint not null default 0,       -- times somebody ran out of moves
 tries_to_win bigint not null default 0, -- summed over wins
 moves_left bigint not null default 0,   -- summed over wins, bought moves excluded
 moves_given bigint not null default 0,  -- summed over wins
 close_wins bigint not null default 0,   -- won with two moves or fewer left
 stars bigint not null default 0,
 bought_wins bigint not null default 0,
 primary key(week, version, mode, level)
);
-- Rate limits. The address is hashed with a salt that is replaced every day, and
-- rows are dropped after a day, so the hash cannot be traced back or followed.
create table private.salt(only_row boolean primary key default true check (only_row), day date not null, value text not null);
create table private.taps(bucket text not null, slot bigint not null, n integer not null, primary key(bucket, slot));
alter table private.saves enable row level security;
alter table private.level_stats enable row level security;
alter table private.salt enable row level security;
alter table private.taps enable row level security;

create function private.allow(p_kind text, p_limit integer, p_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
 v_heads json := nullif(current_setting('request.headers', true), '')::json;
 v_ip text := coalesce(v_heads->>'cf-connecting-ip', split_part(v_heads->>'x-forwarded-for', ',', 1), 'none');
 v_now bigint := extract(epoch from clock_timestamp())::bigint;
 v_salt text; v_day date := current_date; v_bucket text; v_n integer;
begin
 select value into v_salt from private.salt where day = v_day;
 if v_salt is null then
  insert into private.salt(only_row, day, value) values (true, v_day, gen_random_uuid()::text || gen_random_uuid()::text)
  on conflict (only_row) do update set day = excluded.day, value = excluded.value where private.salt.day <> excluded.day;
  select value into v_salt from private.salt;
  delete from private.taps where slot < v_now - 86400;
 end if;
 v_bucket := p_kind || encode(sha256(convert_to(v_salt || v_ip, 'UTF8')), 'hex');
 insert into private.taps(bucket, slot, n) values (v_bucket, v_now / p_seconds * p_seconds, 1)
 on conflict (bucket, slot) do update set n = private.taps.n + 1 returning n into v_n;
 return v_n <= p_limit;
end $$;

-- 20 characters from a 32-letter alphabet: 100 random bits, not guessable.
create function private.owner_of(p_code text) returns text
language sql immutable set search_path = '' as $$
 select case when p_code ~ '^[0-9A-HJKMNP-TV-Z]{20}$' then encode(sha256(convert_to('domt:' || p_code, 'UTF8')), 'hex') end
$$;

create function public.domt_load(p_code text, p_revision integer default null, p_known integer default null) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner text := private.owner_of(p_code); v_row private.saves;
begin
 if v_owner is null then return json_build_object('error', 'invalid'); end if;
 if not private.allow('load', 900, 3600) then return json_build_object('error', 'busy'); end if;
 select * into v_row from private.saves where owner = v_owner and (p_revision is null or revision = p_revision) order by revision desc limit 1;
 if not found then
  return case when p_revision is null then json_build_object('revision', 0, 'savedAt', null, 'save', null) else json_build_object('error', 'missing') end;
 end if;
 -- The device already holds this copy. Skip sending it again.
 if p_known = v_row.revision then return json_build_object('revision', v_row.revision, 'savedAt', v_row.saved_at, 'same', true); end if;
 return json_build_object('revision', v_row.revision, 'savedAt', v_row.saved_at, 'save', v_row.payload::json);
end $$;

create function public.domt_store(p_code text, p_base integer, p_save text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner text := private.owner_of(p_code); v_top integer; v_at bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint; v_save json;
begin
 if v_owner is null or p_base is null or p_base < 0 or p_save is null then return json_build_object('error', 'invalid'); end if;
 if octet_length(p_save) > 1572864 then return json_build_object('error', 'large'); end if;
 if not private.allow('store', 900, 3600) then return json_build_object('error', 'busy'); end if;
 begin v_save := p_save::json; exception when others then return json_build_object('error', 'invalid'); end;
 if json_typeof(v_save) <> 'object' or v_save->>'highest' is null or v_save->>'version' is null then return json_build_object('error', 'invalid'); end if;
 perform pg_advisory_xact_lock(hashtextextended(v_owner, 0));
 select coalesce(max(revision), 0) into v_top from private.saves where owner = v_owner;
 if v_top <> p_base then return json_build_object('error', 'changed'); end if;
 -- New codes are the only way to grow the table without limit.
 if v_top = 0 and (not private.allow('new', 20, 86400) or pg_database_size(current_database()) > 420000000) then return json_build_object('error', 'busy'); end if;
 insert into private.saves values (v_owner, v_top + 1, v_at, p_save);
 delete from private.saves where owner = v_owner and revision <= v_top - 2;
 return json_build_object('revision', v_top + 1, 'savedAt', v_at);
end $$;

create function public.domt_erase(p_code text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner text := private.owner_of(p_code);
begin
 if v_owner is null then return json_build_object('error', 'invalid'); end if;
 if not private.allow('erase', 60, 3600) then return json_build_object('error', 'busy'); end if;
 delete from private.saves where owner = v_owner;
 return json_build_object('ok', true);
end $$;

-- Each event is {m: mode, l: level, e: start|win|loss, ...}. Values are clamped.
create function public.domt_count(p_version text, p_events json) returns json
language plpgsql security definer set search_path = '' as $$
declare e json; v_level integer; v_left integer; v_given integer; v_kind text; v_week date := date_trunc('week', now() at time zone 'utc')::date;
begin
 if p_version is null or p_version !~ '^[0-9]{1,3}(\.[0-9]{1,3}){1,2}$' or p_events is null or json_typeof(p_events) <> 'array' or json_array_length(p_events) > 60
  then return json_build_object('error', 'invalid'); end if;
 if not private.allow('count', 120, 3600) or pg_database_size(current_database()) > 450000000 then return json_build_object('error', 'busy'); end if;
 for e in select * from json_array_elements(p_events) loop
  v_kind := e->>'e';
  if v_kind not in ('start', 'win', 'loss') or v_kind is null or e->>'m' not in ('journey', 'challenge') or e->>'m' is null
   or coalesce(e->>'l', '') !~ '^[1-9][0-9]{0,4}$' then continue; end if;
  v_level := (e->>'l')::integer;
  if v_level > 20000 then continue; end if;
  v_left := case when e->>'left' ~ '^[0-9]{1,3}$' then least((e->>'left')::integer, 99) else 0 end;
  v_given := case when e->>'given' ~ '^[0-9]{1,3}$' then least((e->>'given')::integer, 200) else 0 end;
  insert into private.level_stats as t values (v_week, p_version, e->>'m', v_level,
   (v_kind = 'start' and e->>'first' = '1')::integer, (v_kind = 'start')::integer, (v_kind = 'win')::integer, (v_kind = 'loss')::integer,
   case when v_kind = 'win' and e->>'tries' ~ '^[0-9]{1,3}$' then greatest(1, (e->>'tries')::integer) when v_kind = 'win' then 1 else 0 end,
   case when v_kind = 'win' then v_left else 0 end, case when v_kind = 'win' then v_given else 0 end,
   (v_kind = 'win' and v_left <= 2)::integer,
   case when v_kind = 'win' and e->>'stars' ~ '^[1-3]$' then (e->>'stars')::integer else 0 end,
   (v_kind = 'win' and e->>'bought' = '1')::integer)
  on conflict (week, version, mode, level) do update set
   players = t.players + excluded.players, starts = t.starts + excluded.starts, wins = t.wins + excluded.wins, losses = t.losses + excluded.losses,
   tries_to_win = t.tries_to_win + excluded.tries_to_win, moves_left = t.moves_left + excluded.moves_left, moves_given = t.moves_given + excluded.moves_given,
   close_wins = t.close_wins + excluded.close_wins, stars = t.stars + excluded.stars, bought_wins = t.bought_wins + excluded.bought_wins;
 end loop;
 return json_build_object('ok', true);
end $$;

-- The report Tommy reads. Not reachable from the browser.
create view private.level_report with (security_invoker = true) as
 select mode, level, sum(players) as players, sum(starts) as starts, sum(wins) as wins,
  round(100.0 * sum(wins) / nullif(sum(starts), 0)) as win_pct,
  round(1.0 * sum(tries_to_win) / nullif(sum(wins), 0), 1) as tries,
  round(100.0 * sum(moves_left) / nullif(sum(moves_given), 0)) as moves_left_pct,
  round(100.0 * sum(close_wins) / nullif(sum(wins), 0)) as close_pct,
  greatest(0, sum(players) - sum(wins)) as stopped_here
 from private.level_stats group by mode, level;

revoke all on all tables in schema private from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.domt_load, public.domt_store, public.domt_erase, public.domt_count from public, anon, authenticated;
grant execute on function public.domt_load, public.domt_store, public.domt_erase, public.domt_count to anon;
