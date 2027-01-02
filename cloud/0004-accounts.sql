-- One grown-up account for all players of a household (Supabase project "domt").
-- NEEDS   cloud/public-schema.sql and Supabase Auth, nothing else. 0002 and 0003 may come before, later or never.
-- ADDS    three tables in schema private: families (yes or no to nicknames), family_people (random id, number of
--         a face, nickname only after a yes) and family_saves (the last three saves of each player).
-- ADDS    eight functions for a signed-in grown-up (role authenticated): domt_family, _person, _names, _remove,
--         _forget, _load, _store and _delete. Strangers (role anon) may call none of them.
-- ADDS    two private helpers, which the browser cannot call: who is signed in, and the rate limit.
-- CHANGES nothing that exists. Saves with a code go on as they are. Running it twice does no harm.
-- SAFE    The tables are closed to the browser. Each function takes the account from the signed token, never from
--         the request, and touches that household only. Deleting the account deletes all of it, the address too.
--         Only a code by email counts as signed in, for 90 days at most. A password somebody set on the account with
--         a stolen token opens nothing.
-- The email address stays with Supabase Auth, in auth.users and its log. Deleting the account clears both.
begin;

do $$ begin
 if to_regclass('auth.users') is null or to_regprocedure('auth.uid()') is null or to_regprocedure('auth.jwt()') is null then raise exception 'This needs Supabase Auth'; end if;
 if to_regprocedure('private.allow(text, integer, integer)') is null or to_regclass('private.salt') is null or to_regclass('private.taps') is null then raise exception 'Run cloud/public-schema.sql first'; end if;
 if (select count(*) from pg_attribute where attrelid = to_regclass('auth.sessions') and attname in ('id', 'user_id', 'created_at') and not attisdropped) <> 3 or not has_table_privilege(current_user, 'auth.sessions', 'select') then raise exception 'Role % may not read auth.sessions', current_user; end if;
 if to_regclass('auth.audit_log_entries') is null or not has_table_privilege(current_user, to_regclass('auth.audit_log_entries'), 'select') or not has_table_privilege(current_user, to_regclass('auth.audit_log_entries'), 'delete') then raise exception 'Role % may not clear auth.audit_log_entries, where email addresses are kept', current_user; end if;
 -- "Delete account" removes the row in auth.users. Better to find out now than when somebody asks for it.
 if not has_table_privilege(current_user, 'auth.users', 'select, references') or not has_table_privilege(current_user, 'auth.users', 'delete') then raise exception 'Role % may not delete from auth.users', current_user; end if;
 if (select relrowsecurity from pg_class where oid = 'auth.users'::regclass) and not (select rolbypassrls or rolsuper from pg_roles where rolname = current_user)
  and not pg_has_role(current_user, (select relowner from pg_class where oid = 'auth.users'::regclass), 'usage') then raise exception 'Role % would see no rows in auth.users', current_user; end if;
end $$;

create table if not exists private.families(
 owner uuid primary key references auth.users(id) on delete cascade,
 names boolean not null default false -- the grown-up agreed that nicknames are stored
);
create table if not exists private.family_people(
 owner uuid not null references private.families(owner) on delete cascade,
 person text not null check (person ~ '^[a-z0-9]{8}$'),
 face smallint not null check (face between 0 and 63),
 name text check (char_length(name) between 1 and 40 and name !~ '[[:cntrl:]<>]'),
 gone bigint, -- removed then, deleted 30 days later
 primary key(owner, person)
);
create table if not exists private.family_saves(
 owner uuid not null,
 person text not null,
 revision integer not null check (revision > 0),
 saved_at bigint not null,
 payload text not null check (octet_length(payload) <= 1572864),
 primary key(owner, person, revision),
 foreign key(owner, person) references private.family_people(owner, person) on delete cascade
);
create index if not exists family_people_gone on private.family_people(gone) where gone is not null;
-- No policies on purpose: the functions below are the only way in.
alter table private.families enable row level security;
alter table private.family_people enable row level security;
alter table private.family_saves enable row level security;

-- Who is signed in, or null. By itself a token stays good for up to an hour after signing out or deleting the
-- account, and a sign-in lasts for ever. So look both up, and end a sign-in after 90 days. Whoever reads a token
-- once can set a password with it and come back with that, so only a sign-in by code (amr: otp) counts.
create or replace function private.family_owner() returns uuid
language sql stable security definer set search_path = '' as $$
 select u.id from auth.users u join auth.sessions s on s.user_id = u.id
 where u.id = (select auth.uid()) and s.id::text = (select auth.jwt())->>'session_id' and s.created_at > now() - interval '90 days'
  and coalesce((select auth.jwt())->'amr' @> '[{"method":"otp"}]', false) and coalesce((select auth.jwt())->>'is_anonymous', 'false') <> 'true'
$$;

-- The limit for one address, and the same again for one account from everywhere. Both forget after a day.
create or replace function private.family_allow(p_owner uuid, p_kind text, p_limit integer, p_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_slot bigint := extract(epoch from clock_timestamp())::bigint / p_seconds * p_seconds; v_n integer;
begin
 if not private.allow('family-' || p_kind, p_limit, p_seconds) then return false; end if;
 insert into private.taps(bucket, slot, n)
 select 'family-of-' || p_kind || encode(sha256(convert_to(s.value || p_owner::text, 'UTF8')), 'hex'), v_slot, 1 from private.salt s
 on conflict (bucket, slot) do update set n = private.taps.n + 1 returning n into v_n;
 return v_n <= p_limit;
end $$;

-- Everybody in the household, with a line about their newest save. Also the moment old removals end, everybody's.
create or replace function public.domt_family() returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner(); v_now bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if not private.family_allow(v_owner, 'list', 600, 3600) then return json_build_object('error', 'busy'); end if;
 delete from private.family_people where gone <= v_now - 2592000000;
 return json_build_object('names', coalesce((select names from private.families where owner = v_owner), false), 'people', coalesce((
  select json_agg(json_build_object('id', p.person, 'face', p.face, 'name', p.name, 'gone', p.gone, 'revision', coalesce(s.revision, 0), 'savedAt', s.saved_at,
   'highest', case when s.highest ~ '^[0-9]{1,9}$' then s.highest::integer end) order by p.person)
  from private.family_people p left join lateral (select revision, saved_at, payload::json->>'highest' as highest from private.family_saves f where f.owner = p.owner and f.person = p.person order by revision desc limit 1) s on true
  where p.owner = v_owner), '[]'::json));
end $$;

-- Adds somebody or changes a face and nickname.
create or replace function public.domt_family_person(p_person text, p_face integer, p_name text default null) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner(); v_names boolean; v_new boolean;
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if p_person is null or p_person !~ '^[a-z0-9]{8}$' or p_face is null or p_face not between 0 and 63
  or p_name is not null and (char_length(p_name) not between 1 and 40 or p_name ~ '[[:cntrl:]<>]') then return json_build_object('error', 'invalid'); end if;
 if not private.family_allow(v_owner, 'person', 120, 3600) then return json_build_object('error', 'busy'); end if;
 perform pg_advisory_xact_lock(hashtextextended('family' || v_owner::text, 0));
 insert into private.families(owner) values (v_owner) on conflict do nothing;
 select names into v_names from private.families where owner = v_owner;
 v_new := not exists (select from private.family_people where owner = v_owner and person = p_person);
 if v_new and (select count(*) filter (where gone is null) >= 6 or count(*) >= 24 from private.family_people where owner = v_owner) then return json_build_object('error', 'full'); end if;
 insert into private.family_people as t(owner, person, face, name) values (v_owner, p_person, p_face, case when v_names then p_name end)
 on conflict (owner, person) do update set face = excluded.face, name = excluded.name;
 return json_build_object('ok', true, 'named', v_names and p_name is not null);
end $$;

-- Yes or no to storing nicknames. No also deletes the ones that are there.
create or replace function public.domt_family_names(p_yes boolean) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner();
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if p_yes is null then return json_build_object('error', 'invalid'); end if;
 if not private.family_allow(v_owner, 'person', 120, 3600) then return json_build_object('error', 'busy'); end if;
 perform pg_advisory_xact_lock(hashtextextended('family' || v_owner::text, 0));
 insert into private.families(owner, names) values (v_owner, p_yes) on conflict (owner) do update set names = excluded.names;
 if not p_yes then update private.family_people set name = null where owner = v_owner and name is not null; end if;
 return json_build_object('ok', true);
end $$;

-- Takes somebody out of the household, or back in. The save stays for 30 days.
create or replace function public.domt_family_remove(p_person text, p_back boolean default false) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner();
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if not private.family_allow(v_owner, 'person', 120, 3600) then return json_build_object('error', 'busy'); end if;
 perform pg_advisory_xact_lock(hashtextextended('family' || v_owner::text, 0));
 if p_back and (select count(*) from private.family_people where owner = v_owner and gone is null and person <> p_person) >= 6 then return json_build_object('error', 'full'); end if;
 update private.family_people set gone = case when p_back then null else coalesce(gone, (extract(epoch from clock_timestamp()) * 1000)::bigint) end where owner = v_owner and person = p_person;
 if not found then return json_build_object('error', 'missing'); end if;
 return json_build_object('ok', true);
end $$;

-- Somebody who was taken out does not have to wait the 30 days.
create or replace function public.domt_family_forget(p_person text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner();
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if not private.family_allow(v_owner, 'person', 120, 3600) then return json_build_object('error', 'busy'); end if;
 delete from private.family_people where owner = v_owner and person = p_person and gone is not null;
 if not found then return json_build_object('error', 'missing'); end if;
 return json_build_object('ok', true);
end $$;

-- The two below answer exactly like domt_load and domt_store, for a player instead of a code.
create or replace function public.domt_family_load(p_person text, p_revision integer default null, p_known integer default null) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner(); v_row private.family_saves;
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if not private.family_allow(v_owner, 'load', 900, 3600) then return json_build_object('error', 'busy'); end if;
 if not exists (select from private.family_people where owner = v_owner and person = p_person and gone is null) then return json_build_object('error', 'left'); end if;
 select * into v_row from private.family_saves where owner = v_owner and person = p_person and (p_revision is null or revision = p_revision) order by revision desc limit 1;
 if not found then
  return case when p_revision is null then json_build_object('revision', 0, 'savedAt', null, 'save', null) else json_build_object('error', 'missing') end;
 end if;
 if p_known = v_row.revision then return json_build_object('revision', v_row.revision, 'savedAt', v_row.saved_at, 'same', true); end if;
 return json_build_object('revision', v_row.revision, 'savedAt', v_row.saved_at, 'save', v_row.payload::json);
end $$;

create or replace function public.domt_family_store(p_person text, p_base integer, p_save text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner(); v_top integer; v_at bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint; v_save json;
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if p_person is null or p_base is null or p_base < 0 or p_save is null then return json_build_object('error', 'invalid'); end if;
 if octet_length(p_save) > 1572864 then return json_build_object('error', 'large'); end if;
 if not private.family_allow(v_owner, 'store', 900, 3600) then return json_build_object('error', 'busy'); end if;
 begin v_save := p_save::json; exception when others then return json_build_object('error', 'invalid'); end;
 if json_typeof(v_save) <> 'object' or v_save->>'highest' is null or v_save->>'version' is null then return json_build_object('error', 'invalid'); end if;
 perform pg_advisory_xact_lock(hashtextextended('family' || v_owner::text, 0));
 if not exists (select from private.family_people where owner = v_owner and person = p_person and gone is null) then return json_build_object('error', 'left'); end if;
 select coalesce(max(revision), 0) into v_top from private.family_saves where owner = v_owner and person = p_person;
 if v_top <> p_base then return json_build_object('error', 'changed'); end if;
 -- A whole household fits in 12 MB many times over. A player's table part stops growing with the third save. Near
 -- the 500 MB of the free plan those go first who would add to it, and then everybody, before the database stops.
 if v_top = 0 and (not private.family_allow(v_owner, 'new', 20, 86400) or pg_database_size(current_database()) > 420000000)
  or v_top in (1, 2) and pg_database_size(current_database()) > 440000000 or pg_database_size(current_database()) > 470000000 then return json_build_object('error', 'busy'); end if;
 if (select coalesce(sum(octet_length(payload)), 0) from private.family_saves where owner = v_owner and not (person = p_person and revision <= v_top - 2)) + octet_length(p_save) > 12582912 then return json_build_object('error', 'large'); end if;
 insert into private.family_saves values (v_owner, p_person, v_top + 1, v_at, p_save);
 delete from private.family_saves where owner = v_owner and person = p_person and revision <= v_top - 2;
 return json_build_object('revision', v_top + 1, 'savedAt', v_at);
end $$;

-- The account, the address and every player in it, at once and for good. Only within ten minutes of signing in, so
-- that a device left lying around, or a token read somewhere, is not enough.
create or replace function public.domt_family_delete() returns json
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid := private.family_owner(); v_mail text;
begin
 if v_owner is null then return json_build_object('error', 'login'); end if;
 if not private.family_allow(v_owner, 'delete', 20, 3600) then return json_build_object('error', 'busy'); end if;
 if not exists (select from auth.sessions where id::text = (select auth.jwt())->>'session_id' and user_id = v_owner and created_at > now() - interval '10 minutes') then return json_build_object('error', 'fresh'); end if;
 select lower(email) into v_mail from auth.users where id = v_owner;
 -- The log of Supabase Auth names the address too.
 delete from auth.audit_log_entries where payload->>'actor_id' = v_owner::text or lower(payload->>'actor_username') = v_mail or payload->'traits'->>'user_id' = v_owner::text or lower(payload->'traits'->>'user_email') = v_mail;
 delete from auth.users where id = v_owner;
 if not found then return json_build_object('error', 'busy'); end if;
 return json_build_object('ok', true);
end $$;

revoke all on private.families, private.family_people, private.family_saves from public, anon, authenticated;
revoke all on function private.family_owner(), private.family_allow(uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.domt_family(), public.domt_family_person(text, integer, text), public.domt_family_names(boolean), public.domt_family_remove(text, boolean), public.domt_family_forget(text),
 public.domt_family_load(text, integer, integer), public.domt_family_store(text, integer, text), public.domt_family_delete() from public, anon, authenticated;
grant execute on function public.domt_family(), public.domt_family_person(text, integer, text), public.domt_family_names(boolean), public.domt_family_remove(text, boolean), public.domt_family_forget(text),
 public.domt_family_load(text, integer, integer), public.domt_family_store(text, integer, text), public.domt_family_delete() to authenticated;
commit;
