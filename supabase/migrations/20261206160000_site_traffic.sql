-- Traffic analytics for the marketing site (ADR-007).
--
-- Privacy by design: no cookies, no IP addresses and no user ids are stored. The `track` Edge
-- Function sees the visitor's IP only in memory, to look up country and city and to build
-- `visitor_hash` = SHA-256(daily secret salt + IP + browser). The salt changes every day and is
-- never stored, so a hash cannot be linked to a person or across days; it only lets us count
-- unique visitors per day.

create table public.site_visits (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  -- view: a page was shown; download: the /download/ page sent someone to the APK.
  kind text not null check (kind in ('view', 'download')),
  path text not null check (path ~ '^/[a-z0-9/_-]*$' and char_length(path) <= 200),
  locale text not null check (locale in ('en', 'ur')),
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  source text not null check (source in ('direct', 'search', 'social', 'referral', 'campaign')),
  referrer_host text check (char_length(referrer_host) <= 253),
  utm_source text check (char_length(utm_source) <= 100),
  utm_medium text check (char_length(utm_medium) <= 100),
  utm_campaign text check (char_length(utm_campaign) <= 100),
  country_code text check (country_code ~ '^[A-Z]{2}$'),
  city text check (char_length(city) <= 100),
  device text not null check (device in ('mobile', 'tablet', 'desktop')),
  os text not null check (os in ('android', 'ios', 'windows', 'mac', 'linux', 'other'))
);

create index site_visits_occurred_at_idx on public.site_visits (occurred_at);
create index site_visits_visitor_idx on public.site_visits (visitor_hash, occurred_at);

-- Default deny: no policies. Only the Edge Function writes (through record_site_visit) and
-- admins read aggregates through admin_traffic().
alter table public.site_visits enable row level security;
revoke all on public.site_visits from anon, authenticated;

-- One event from the `track` function. Returns false (and stores nothing) once a visitor has
-- sent 120 events in the last hour, which keeps a scripted flood from skewing the numbers.
create or replace function public.record_site_visit(
  p_kind text,
  p_path text,
  p_locale text,
  p_visitor_hash text,
  p_source text,
  p_referrer_host text,
  p_utm_source text,
  p_utm_medium text,
  p_utm_campaign text,
  p_country_code text,
  p_city text,
  p_device text,
  p_os text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.site_visits v
    where v.visitor_hash = p_visitor_hash and v.occurred_at > now() - interval '1 hour'
  ) >= 120 then
    return false;
  end if;
  insert into public.site_visits (
    kind, path, locale, visitor_hash, source, referrer_host, utm_source, utm_medium,
    utm_campaign, country_code, city, device, os
  ) values (
    p_kind, p_path, p_locale, p_visitor_hash, p_source, nullif(p_referrer_host, ''),
    nullif(p_utm_source, ''), nullif(p_utm_medium, ''), nullif(p_utm_campaign, ''),
    nullif(p_country_code, ''), nullif(p_city, ''), p_device, p_os
  );
  return true;
end;
$$;

revoke execute on function public.record_site_visit(
  text, text, text, text, text, text, text, text, text, text, text, text, text
) from public, anon, authenticated;

do $$
begin
  -- Supabase's service role (used only by Edge Functions). Plain Postgres in CI has none.
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.record_site_visit(
      text, text, text, text, text, text, text, text, text, text, text, text, text
    ) to service_role;
  end if;
end;
$$;

-- Everything the admin Traffic page shows, for the `days` days up to `as_of` (passed in, so
-- the numbers are reproducible in tests). "Visitors" are unique visitors per day, summed.
create or replace function public.admin_traffic(as_of timestamptz, days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  window_start timestamptz := as_of - make_interval(days => days);
  result jsonb;
begin
  perform public.assert_admin();
  if days not between 1 and 365 then
    raise exception 'days must be between 1 and 365' using errcode = '22023';
  end if;

  with visits as (
    select v.*, (v.occurred_at at time zone 'utc')::date as day
    from public.site_visits v
    where v.occurred_at > window_start and v.occurred_at <= as_of
  ),
  -- One row per visitor per day, with what they did and where they came from (first view).
  visitor_days as (
    select
      day,
      visitor_hash,
      bool_or(kind = 'download') as downloaded,
      (array_agg(source order by occurred_at))[1] as source,
      (array_agg(referrer_host order by occurred_at))[1] as referrer_host,
      (array_agg(country_code order by occurred_at))[1] as country_code,
      (array_agg(city order by occurred_at))[1] as city,
      (array_agg(device order by occurred_at))[1] as device,
      (array_agg(os order by occurred_at))[1] as os,
      (array_agg(locale order by occurred_at))[1] as locale,
      (array_agg(utm_campaign order by occurred_at))[1] as utm_campaign,
      (array_agg(utm_source order by occurred_at))[1] as utm_source,
      (array_agg(utm_medium order by occurred_at))[1] as utm_medium
    from visits
    group by day, visitor_hash
  ),
  signups as (
    select p.created_at, (p.created_at at time zone 'utc')::date as day, p.locale
    from public.profiles p
    where p.created_at > window_start and p.created_at <= as_of
  ),
  days_series as (
    select d::date as day
    from generate_series(
      (window_start at time zone 'utc')::date + 1, (as_of at time zone 'utc')::date, interval '1 day'
    ) d
  )
  select jsonb_build_object(
    'totals', jsonb_build_object(
      'views', (select count(*) from visits where kind = 'view'),
      'visitors', (select count(*) from visitor_days),
      'downloads', (select count(*) from visits where kind = 'download'),
      'downloaders', (select count(*) from visitor_days where downloaded),
      'signups', (select count(*) from signups)
    ),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'day', s.day,
        'views', (select count(*) from visits v where v.day = s.day and v.kind = 'view'),
        'visitors', (select count(*) from visitor_days d where d.day = s.day),
        'downloads', (select count(*) from visits v where v.day = s.day and v.kind = 'download'),
        'signups', (select count(*) from signups g where g.day = s.day)
      ) order by s.day), '[]'::jsonb)
      from days_series s
    ),
    'countries', (
      select coalesce(jsonb_agg(jsonb_build_object('code', c.code, 'visitors', c.visitors, 'downloads', c.downloads)
        order by c.visitors desc, c.code), '[]'::jsonb)
      from (
        select coalesce(country_code, '') as code, count(*) as visitors, count(*) filter (where downloaded) as downloads
        from visitor_days group by 1 order by 2 desc, 1 limit 12
      ) c
    ),
    'cities', (
      select coalesce(jsonb_agg(jsonb_build_object('city', c.city, 'code', c.code, 'visitors', c.visitors)
        order by c.visitors desc, c.city), '[]'::jsonb)
      from (
        select city, coalesce(country_code, '') as code, count(*) as visitors
        from visitor_days where city is not null group by 1, 2 order by 3 desc, 1 limit 12
      ) c
    ),
    'sources', (
      select coalesce(jsonb_agg(jsonb_build_object('source', s.source, 'visitors', s.visitors, 'downloads', s.downloads)
        order by s.visitors desc, s.source), '[]'::jsonb)
      from (
        select source, count(*) as visitors, count(*) filter (where downloaded) as downloads
        from visitor_days group by 1
      ) s
    ),
    'referrers', (
      select coalesce(jsonb_agg(jsonb_build_object('host', r.host, 'visitors', r.visitors)
        order by r.visitors desc, r.host), '[]'::jsonb)
      from (
        select referrer_host as host, count(*) as visitors
        from visitor_days where referrer_host is not null group by 1 order by 2 desc, 1 limit 12
      ) r
    ),
    'campaigns', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'campaign', c.campaign, 'source', c.utm_source, 'medium', c.utm_medium,
        'visitors', c.visitors, 'downloads', c.downloads
      ) order by c.visitors desc, c.campaign), '[]'::jsonb)
      from (
        select utm_campaign as campaign, coalesce(utm_source, '') as utm_source, coalesce(utm_medium, '') as utm_medium,
          count(*) as visitors, count(*) filter (where downloaded) as downloads
        from visitor_days where utm_campaign is not null group by 1, 2, 3 order by 4 desc, 1 limit 12
      ) c
    ),
    'devices', (
      select coalesce(jsonb_agg(jsonb_build_object('device', d.device, 'visitors', d.visitors)
        order by d.visitors desc, d.device), '[]'::jsonb)
      from (select device, count(*) as visitors from visitor_days group by 1) d
    ),
    'systems', (
      select coalesce(jsonb_agg(jsonb_build_object('os', o.os, 'visitors', o.visitors)
        order by o.visitors desc, o.os), '[]'::jsonb)
      from (select os, count(*) as visitors from visitor_days group by 1) o
    ),
    'languages', (
      select coalesce(jsonb_agg(jsonb_build_object('locale', l.locale, 'visitors', l.visitors, 'signups', l.signups)
        order by l.locale), '[]'::jsonb)
      from (
        select x.locale,
          (select count(*) from visitor_days d where d.locale = x.locale) as visitors,
          (select count(*) from signups g where g.locale = x.locale) as signups
        from (values ('en'), ('ur')) as x(locale)
      ) l
    ),
    'pages', (
      select coalesce(jsonb_agg(jsonb_build_object('path', p.path, 'views', p.views)
        order by p.views desc, p.path), '[]'::jsonb)
      from (
        select path, count(*) as views from visits where kind = 'view' group by 1 order by 2 desc, 1 limit 12
      ) p
    )
  ) into result;
  return result;
end;
$$;

revoke execute on function public.admin_traffic(timestamptz, integer) from public, anon;
grant execute on function public.admin_traffic(timestamptz, integer) to authenticated;
