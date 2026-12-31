-- =====================================================================
-- SADIQ WEBSITE UPGRADE, 31 December 2026
-- Paste ALL of this into Supabase > SQL Editor > New query, then press Run.
-- It only ADDS things. Your scans, reports, requests and directory stay as they are.
-- It is safe to run twice.
-- =====================================================================

-- 0. Stop early if the first Sadiq setup is missing.
do $$ begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'The first Sadiq setup was not found in this project. Check that you opened the right Supabase project.';
  end if;
end $$;

-- 1. EMAIL LIST ---------------------------------------------------------
create table if not exists public.subscribers (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  email           text not null check (char_length(email) between 6 and 200),
  source          text not null default 'tab' check (source in ('gate', 'popup', 'tab', 'early_access')),
  weekly          boolean not null default false,      -- Did this person ask for the weekly email?
  weekly_at       timestamptz,                         -- When they asked.
  early_access    boolean not null default false,      -- Did they join the extension waiting list?
  unsubscribed_at timestamptz,
  token           uuid not null default gen_random_uuid()   -- Used in the unsubscribe link.
);
create unique index if not exists subscribers_email on public.subscribers (lower(email));
create unique index if not exists subscribers_token on public.subscribers (token);
alter table public.subscribers enable row level security;
revoke all on public.subscribers from anon, authenticated;
grant select, delete on public.subscribers to authenticated;
drop policy if exists "admin reads subscribers" on public.subscribers;
create policy "admin reads subscribers" on public.subscribers for select to authenticated using (public.is_admin());
drop policy if exists "admin deletes subscribers" on public.subscribers;
create policy "admin deletes subscribers" on public.subscribers for delete to authenticated using (public.is_admin());

-- Visitors can only join through this function. It never says whether an address is already on the list.
create or replace function public.join_list(p_email text, p_source text, p_weekly boolean, p_early boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email));
begin
  if e is null or char_length(e) > 200 or e !~ '^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$' then raise exception 'That email address is not valid.'; end if;
  if (select count(*) from public.subscribers where created_at > now() - interval '1 minute') > 120 then raise exception 'Too many sign-ups at once. Try again in a minute.'; end if;
  insert into public.subscribers as s (email, source, weekly, weekly_at, early_access)
  values (e, case when p_source in ('gate', 'popup', 'tab', 'early_access') then p_source else 'tab' end, coalesce(p_weekly, false), case when p_weekly then now() end, coalesce(p_early, false))
  on conflict (lower(email)) do update set
    weekly          = s.weekly or excluded.weekly,
    weekly_at       = case when excluded.weekly and (not s.weekly or s.unsubscribed_at is not null) then now() else s.weekly_at end,
    early_access    = s.early_access or excluded.early_access,
    unsubscribed_at = case when excluded.weekly then null else s.unsubscribed_at end;
end $$;
revoke all on function public.join_list(text, text, boolean, boolean) from public;
grant execute on function public.join_list(text, text, boolean, boolean) to anon, authenticated;

create or replace function public.leave_list(p_token uuid)
returns void language sql security definer set search_path = '' as $$
  update public.subscribers set unsubscribed_at = coalesce(unsubscribed_at, now()), weekly = false, early_access = false where token = p_token;
$$;
revoke all on function public.leave_list(uuid) from public;
grant execute on function public.leave_list(uuid) to anon, authenticated;

-- 2. VISITOR NUMBERS ----------------------------------------------------
-- No names, no IP addresses, no messages. "visitor" is a random number kept in the visitor's own browser.
create table if not exists public.site_events (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor    uuid not null,
  visit      uuid not null,
  event      text not null,
  page       text not null default '',
  source     text not null default 'Direct or unknown',
  device     text not null default 'Unknown',
  os         text not null default 'Unknown',
  browser    text not null default 'Unknown',
  country    text not null default '',
  city       text not null default ''
);
create index if not exists site_events_time on public.site_events (created_at);
create index if not exists site_events_visitor on public.site_events (visitor, created_at);
alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;   -- Read only through site_metrics() below.

create or replace function public.track_event(p_visitor uuid, p_visit uuid, p_event text, p_page text, p_source text, p_device text, p_os text, p_browser text, p_country text, p_city text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor is null or p_visit is null or p_event not in ('page', 'check', 'gate', 'signup', 'shortcut_add', 'shortcut_use', 'early_access') then return; end if;
  if (select count(*) from public.site_events where visitor = p_visitor and created_at > now() - interval '1 day') >= 300 then return; end if;   -- One browser cannot flood the numbers.
  if (select count(*) from public.site_events where created_at > now() - interval '1 minute') >= 3000 then return; end if;
  insert into public.site_events (visitor, visit, event, page, source, device, os, browser, country, city)
  values (p_visitor, p_visit, p_event, left(coalesce(p_page, ''), 20), left(coalesce(nullif(trim(p_source), ''), 'Direct or unknown'), 60), left(coalesce(nullif(p_device, ''), 'Unknown'), 20), left(coalesce(nullif(p_os, ''), 'Unknown'), 20), left(coalesce(nullif(p_browser, ''), 'Unknown'), 30), left(coalesce(p_country, ''), 2), left(coalesce(p_city, ''), 80));
end $$;
revoke all on function public.track_event(uuid, uuid, text, text, text, text, text, text, text, text) from public;
grant execute on function public.track_event(uuid, uuid, text, text, text, text, text, text, text, text) to anon, authenticated;

-- Everything the dashboard shows, in one admin-only answer. p_days = 0 means all time. Days follow Dubai time.
create or replace function public.site_metrics(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare t0 timestamptz; r jsonb;
begin
  if not public.is_admin() then raise exception 'Admins only.'; end if;
  delete from public.site_events where created_at < now() - interval '13 months';
  t0 := case when p_days > 0 then ((now() at time zone 'Asia/Dubai')::date - (p_days - 1))::timestamp at time zone 'Asia/Dubai' else '2000-01-01'::timestamptz end;
  with e as materialized (select * from public.site_events where created_at >= t0),
  v as (select distinct on (visit) visit, visitor, source, device, os, browser, country, city from e order by visit, created_at, id),   -- One row for each visit.
  u as (select distinct on (visitor) visitor, device, os, browser, country, city from e order by visitor, created_at desc, id desc)     -- One row for each visitor, as last seen.
  select jsonb_build_object(
    'since', (select min(created_at) from public.site_events),
    'visitors', (select count(*) from u),
    'visits', (select count(*) from v),
    'checks', (select count(*) from e where event = 'check'),
    'checkers', (select count(distinct visitor) from e where event = 'check'),
    'gated', (select count(distinct visitor) from e where event = 'gate'),
    'joined', (select count(distinct visitor) from e where event = 'signup'),
    'list_new', (select count(*) from public.subscribers where created_at >= t0),
    'list_weekly', (select count(*) from public.subscribers where weekly and unsubscribed_at is null),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'visitors', n, 'checks', c) order by d) from (select (created_at at time zone 'Asia/Dubai')::date as d, count(distinct visitor) as n, count(*) filter (where event = 'check') as c from e group by 1) x), '[]'),
    'sources', coalesce((select jsonb_agg(jsonb_build_array(k, n) order by n desc, k) from (select source as k, count(*) as n from v group by 1 order by 2 desc, 1 limit 12) x), '[]'),
    'countries', coalesce((select jsonb_agg(jsonb_build_array(k, n) order by n desc, k) from (select country as k, count(*) as n from u group by 1 order by 2 desc, 1 limit 12) x), '[]'),
    'cities', coalesce((select jsonb_agg(jsonb_build_array(k, n) order by n desc, k) from (select case when city = '' then '' else city || ', ' || country end as k, count(*) as n from u group by 1 order by 2 desc, 1 limit 12) x), '[]'),
    'devices', coalesce((select jsonb_agg(jsonb_build_array(k, n) order by n desc, k) from (select device as k, count(*) as n from u group by 1) x), '[]'),
    'systems', coalesce((select jsonb_agg(jsonb_build_array(k, n) order by n desc, k) from (select os as k, count(*) as n from u group by 1 order by 2 desc, 1 limit 8) x), '[]'),
    'browsers', coalesce((select jsonb_agg(jsonb_build_array(k, n) order by n desc, k) from (select browser as k, count(*) as n from u group by 1 order by 2 desc, 1 limit 8) x), '[]'),
    'pages', coalesce((select jsonb_agg(jsonb_build_array(k, n) order by n desc, k) from (select page as k, count(distinct visitor) as n from e where event = 'page' group by 1 order by 2 desc, 1 limit 12) x), '[]'),
    'shortcut', jsonb_build_object(
      'added', (select count(distinct visitor) from e where event = 'shortcut_add'),
      'early', (select count(*) from public.subscribers where early_access),
      'uses', (select count(*) from e where event = 'shortcut_use'),
      'active7', (select count(distinct visitor) from public.site_events where event = 'shortcut_use' and created_at > now() - interval '7 days'),
      'active30', (select count(distinct visitor) from public.site_events where event = 'shortcut_use' and created_at > now() - interval '30 days'))
  ) into r;
  return r;
end $$;
revoke all on function public.site_metrics(integer) from public, anon;
grant execute on function public.site_metrics(integer) to authenticated;

-- 3. Tell the website that the new parts are ready, then show a clear answer.
notify pgrst, 'reload schema';
select 'Done. The email list and visitor numbers are ready.' as result;
