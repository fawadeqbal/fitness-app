-- Onboarding and the daily check-in (prototype parity).
-- training_profiles: what onboarding asks, one row per user, keyed by the user's id (like
-- nutrition_goals). The plan is generated on the device from this row, so it works offline.
-- daily_checkins: mood and "move today's workout to tomorrow", one row per user per day.
-- delete_my_account(): the person deletes their own account (rulebook: account deletion).
-- admin_analytics(): funnel, retention cohorts and feature use for the admin panel.

-- ---------------------------------------------------------------------------
-- training_profiles
-- ---------------------------------------------------------------------------
create table public.training_profiles (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  goal text not null check (goal in ('loseFat', 'buildMuscle', 'getFit', 'feelBetter', 'event')),
  birth_year integer not null check (birth_year between 1900 and 2100),
  height_cm integer not null check (height_cm between 120 and 230),
  sex text check (sex in ('female', 'male')),
  experience text not null check (experience in ('new', 'some', 'regular')),
  training_place text not null check (training_place in ('home', 'gym', 'both')),
  equipment text[] not null default '{}'
    check (equipment <@ array['none', 'dumbbells', 'bands', 'pullUpBar', 'bench', 'gym']),
  training_days smallint[] not null
    check (cardinality(training_days) between 1 and 7 and training_days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  session_minutes smallint not null check (session_minutes between 10 and 120),
  focus_muscles text[] not null default '{}' check (cardinality(focus_muscles) <= 14),
  avoid_muscles text[] not null default '{}' check (cardinality(avoid_muscles) <= 14),
  diet text not null default 'none' check (diet in ('none', 'halal', 'vegetarian', 'highProtein')),
  is_fasting boolean not null default false,
  coach_style text not null default 'calm' check (coach_style in ('calm', 'hype', 'data')),
  plan_started_on date not null,
  onboarded_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep the name admins see (profiles.display_name) in step with the one the person chose.
create or replace function public.sync_profile_display_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set display_name = new.display_name where id = new.id;
  return new;
end;
$$;

create trigger training_profiles_sync_display_name
  after insert or update of display_name on public.training_profiles
  for each row execute function public.sync_profile_display_name();

-- ---------------------------------------------------------------------------
-- daily_checkins
-- ---------------------------------------------------------------------------
create table public.daily_checkins (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  mood smallint check (mood between 0 and 4),
  moved_workout boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day)
);
create index daily_checkins_day_idx on public.daily_checkins (day);

-- ---------------------------------------------------------------------------
-- Owner-only RLS, plus the suspension backstop, the same as the other user-owned tables.
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
  owner_column text;
begin
  foreach t in array array['training_profiles', 'daily_checkins'] loop
    owner_column := case when t = 'training_profiles' then 'id' else 'user_id' end;
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "%1$s: owner can read" on public.%1$I for select to authenticated using ((select auth.uid()) = %2$I)',
      t, owner_column);
    execute format(
      'create policy "%1$s: owner can insert" on public.%1$I for insert to authenticated with check ((select auth.uid()) = %2$I)',
      t, owner_column);
    execute format(
      'create policy "%1$s: owner can update" on public.%1$I for update to authenticated using ((select auth.uid()) = %2$I) with check ((select auth.uid()) = %2$I)',
      t, owner_column);
    execute format(
      'create policy "%1$s: owner can delete" on public.%1$I for delete to authenticated using ((select auth.uid()) = %2$I)',
      t, owner_column);
    execute format(
      'create policy %I on public.%I as restrictive for insert to authenticated with check (not (select public.is_suspended()))',
      t || ': suspended users cannot insert', t);
    execute format(
      'create policy %I on public.%I as restrictive for update to authenticated using (not (select public.is_suspended()))',
      t || ': suspended users cannot update', t);
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$I for each row execute function public.set_updated_at()',
      t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- delete_my_account: removes the caller's auth user; every table cascades from it.
-- ---------------------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = caller;
end;
$$;

-- ---------------------------------------------------------------------------
-- admin_analytics: the Analytics page. Admin only (assert_admin), read only.
-- Funnel and cohorts count people who signed up in the window; "active" means they finished a
-- workout or logged a meal in that week.
-- ---------------------------------------------------------------------------
create or replace function public.admin_analytics(as_of timestamptz, weeks integer default 6)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  window_start timestamptz := as_of - make_interval(weeks => weeks);
  week_start timestamptz := as_of - interval '7 days';
  result jsonb;
begin
  perform public.assert_admin();
  if weeks not between 1 and 26 then
    raise exception 'weeks must be between 1 and 26' using errcode = '22023';
  end if;

  with signups as (
    select p.id, p.created_at from public.profiles p
    where p.created_at > window_start and p.created_at <= as_of
  ),
  workouts as (
    select s.user_id, count(*) as finished
    from public.workout_sessions s
    where s.finished_at is not null
    group by s.user_id
  ),
  activity as (
    select s.user_id, s.started_at as at from public.workout_sessions s where s.finished_at is not null
    union all
    select m.user_id, m.logged_at from public.meal_logs m
  ),
  cohorts as (
    select date_trunc('week', s.created_at) as cohort_week, s.id
    from signups s
  )
  select jsonb_build_object(
    'funnel', jsonb_build_object(
      'signed_up', (select count(*) from signups),
      'onboarded', (select count(*) from signups s join public.training_profiles t on t.id = s.id),
      'first_workout', (select count(*) from signups s join workouts w on w.user_id = s.id),
      'three_workouts', (select count(*) from signups s join workouts w on w.user_id = s.id where w.finished >= 3)
    ),
    'cohorts', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'week', c.cohort_week::date,
        'size', c.size,
        'retained', (
          select coalesce(jsonb_agg(r.active order by r.offset_weeks), '[]'::jsonb)
          from (
            select o.offset_weeks, (
              select count(distinct a.user_id) from activity a
              join cohorts m on m.id = a.user_id and m.cohort_week = c.cohort_week
              where a.at >= c.cohort_week + make_interval(weeks => o.offset_weeks)
                and a.at < c.cohort_week + make_interval(weeks => o.offset_weeks + 1)
            ) as active
            from generate_series(1, 4) as o(offset_weeks)
            where c.cohort_week + make_interval(weeks => o.offset_weeks) <= as_of
          ) r
        )
      ) order by c.cohort_week), '[]'::jsonb)
      from (select cohort_week, count(*) as size from cohorts group by cohort_week) c
    ),
    'features_7d', jsonb_build_object(
      'workouts', (select count(distinct s.user_id) from public.workout_sessions s where s.started_at > week_start and s.started_at <= as_of),
      'meals', (select count(distinct m.user_id) from public.meal_logs m where m.logged_at > week_start and m.logged_at <= as_of),
      'water', (select count(distinct w.user_id) from public.water_logs w where w.logged_at > week_start and w.logged_at <= as_of),
      'weight', (select count(distinct w.user_id) from public.weight_logs w where w.measured_at > week_start and w.measured_at <= as_of),
      'coach', (select count(distinct c.user_id) from public.coach_messages c where c.created_at > week_start and c.created_at <= as_of),
      'check_ins', (select count(distinct d.user_id) from public.daily_checkins d where d.day > week_start::date and d.day <= as_of::date)
    ),
    'coach_messages_7d', (select count(*) from public.coach_messages c where c.created_at > week_start and c.created_at <= as_of),
    'active_users_7d', (select count(distinct a.user_id) from activity a where a.at > week_start and a.at <= as_of)
  ) into result;
  return result;
end;
$$;

revoke execute on function
  public.delete_my_account(),
  public.admin_analytics(timestamptz, integer),
  public.sync_profile_display_name()
from public, anon;

grant execute on function
  public.delete_my_account(),
  public.admin_analytics(timestamptz, integer)
to authenticated;
