-- Milestone 3: the admin panel.
-- Staff roles, the exercise library, challenges, suspensions and an audit log.
-- Rulebook: RLS on every table, default deny. Admin rights come only from staff_members,
-- which no client can write: the first admin is added once in the SQL editor (README).
-- Admins never get blanket read policies on user data tables (the mobile app would then
-- show them everyone's rows); they read users and stats only through the admin_* functions.

-- ---------------------------------------------------------------------------
-- staff_members: who may use the admin panel.
-- ---------------------------------------------------------------------------
create table public.staff_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);

create index staff_members_created_by_idx on public.staff_members (created_by);

alter table public.staff_members enable row level security;

-- Definer rights so the check works without a read policy on staff_members (no recursion).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members m where m.user_id = (select auth.uid()) and m.role = 'admin'
  );
$$;

create policy "staff_members: admins can read"
  on public.staff_members for select to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- user_suspensions: a suspended user can still sign in and read, but not write.
-- ---------------------------------------------------------------------------
create table public.user_suspensions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 500),
  suspended_at timestamptz not null default now(),
  suspended_by uuid references auth.users (id) on delete set null
);

create index user_suspensions_suspended_by_idx on public.user_suspensions (suspended_by);

alter table public.user_suspensions enable row level security;

create policy "user_suspensions: owner and admins can read"
  on public.user_suspensions for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

create or replace function public.is_suspended()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.user_suspensions s where s.user_id = (select auth.uid()));
$$;

-- Restrictive policies AND with the owner policies: owners still need their own rows,
-- and suspended owners cannot write at all.
create policy "workout_sessions: suspended users cannot insert"
  on public.workout_sessions as restrictive for insert to authenticated
  with check (not (select public.is_suspended()));
create policy "workout_sessions: suspended users cannot update"
  on public.workout_sessions as restrictive for update to authenticated
  using (not (select public.is_suspended()));
create policy "workout_sets: suspended users cannot insert"
  on public.workout_sets as restrictive for insert to authenticated
  with check (not (select public.is_suspended()));
create policy "workout_sets: suspended users cannot update"
  on public.workout_sets as restrictive for update to authenticated
  using (not (select public.is_suspended()));
create policy "profiles: suspended users cannot update"
  on public.profiles as restrictive for update to authenticated
  using (not (select public.is_suspended()));

-- ---------------------------------------------------------------------------
-- admin_audit_log: every admin write, newest first. Written only by definer code.
-- ---------------------------------------------------------------------------
create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (char_length(action) between 1 and 60),
  target_type text not null check (char_length(target_type) between 1 and 60),
  target_id text not null check (char_length(target_id) between 1 and 120),
  created_at timestamptz not null default now()
);

create index admin_audit_log_created_idx on public.admin_audit_log (created_at desc);
create index admin_audit_log_actor_idx on public.admin_audit_log (actor_id);

alter table public.admin_audit_log enable row level security;

create policy "admin_audit_log: admins can read"
  on public.admin_audit_log for select to authenticated
  using ((select public.is_admin()));

create or replace function public.write_admin_audit(action text, target_type text, target_id text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.admin_audit_log (actor_id, action, target_type, target_id)
  values ((select auth.uid()), action, target_type, target_id);
$$;

-- Content tables log their own changes, whoever writes them.
create or replace function public.audit_content_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_id text := case when tg_op = 'DELETE' then old.id::text else new.id::text end;
begin
  perform public.write_admin_audit(lower(tg_op), tg_table_name, row_id);
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- exercises: the workout library. Ids are the slugs workout_sets.exercise_id stores.
-- Content text in every supported language (en, ur), like core's LocalizedText.
-- ---------------------------------------------------------------------------
create table public.exercises (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(id) <= 120),
  name_en text not null check (char_length(name_en) between 1 and 120),
  name_ur text not null default '' check (char_length(name_ur) <= 120),
  tip_en text not null default '' check (char_length(tip_en) <= 500),
  tip_ur text not null default '' check (char_length(tip_ur) <= 500),
  primary_muscles text[] not null check (
    cardinality(primary_muscles) between 1 and 4
    and primary_muscles <@ array['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'abs',
      'obliques', 'lats', 'traps', 'lowerBack', 'glutes', 'quads', 'hamstrings', 'calves']
  ),
  secondary_muscles text[] not null default '{}' check (
    cardinality(secondary_muscles) <= 6
    and secondary_muscles <@ array['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'abs',
      'obliques', 'lats', 'traps', 'lowerBack', 'glutes', 'quads', 'hamstrings', 'calves']
  ),
  equipment text not null default 'none' check (equipment in ('none', 'dumbbells', 'gym', 'bands')),
  level text not null default 'beginner' check (level in ('beginner', 'intermediate', 'advanced')),
  set_kind text not null default 'reps' check (set_kind in ('reps', 'timed')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index exercises_published_name_idx on public.exercises (is_published, name_en);

alter table public.exercises enable row level security;

create policy "exercises: signed-in users read published, admins read all"
  on public.exercises for select to authenticated
  using (is_published or (select public.is_admin()));
create policy "exercises: admins can insert"
  on public.exercises for insert to authenticated
  with check ((select public.is_admin()));
create policy "exercises: admins can update"
  on public.exercises for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "exercises: admins can delete"
  on public.exercises for delete to authenticated
  using ((select public.is_admin()));

create trigger exercises_set_updated_at
  before update on public.exercises
  for each row execute function public.set_updated_at();
create trigger exercises_audit
  after insert or update or delete on public.exercises
  for each row execute function public.audit_content_change();

-- ---------------------------------------------------------------------------
-- challenges: time-boxed goals users can join (joins live in the motivation migration).
-- metric: workouts (finished sessions), active_minutes (session time), sets (logged sets).
-- ---------------------------------------------------------------------------
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  title_en text not null check (char_length(title_en) between 1 and 80),
  title_ur text not null default '' check (char_length(title_ur) <= 80),
  description_en text not null default '' check (char_length(description_en) <= 500),
  description_ur text not null default '' check (char_length(description_ur) <= 500),
  metric text not null check (metric in ('workouts', 'active_minutes', 'sets')),
  target integer not null check (target between 1 and 100000),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index challenges_published_dates_idx on public.challenges (is_published, starts_on, ends_on);

alter table public.challenges enable row level security;

create policy "challenges: signed-in users read published, admins read all"
  on public.challenges for select to authenticated
  using (is_published or (select public.is_admin()));
create policy "challenges: admins can insert"
  on public.challenges for insert to authenticated
  with check ((select public.is_admin()));
create policy "challenges: admins can update"
  on public.challenges for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "challenges: admins can delete"
  on public.challenges for delete to authenticated
  using ((select public.is_admin()));

create trigger challenges_set_updated_at
  before update on public.challenges
  for each row execute function public.set_updated_at();
create trigger challenges_audit
  after insert or update or delete on public.challenges
  for each row execute function public.audit_content_change();

-- ---------------------------------------------------------------------------
-- Admin functions. Each one refuses non-admins first (SQLSTATE 42501).
-- ---------------------------------------------------------------------------
create or replace function public.assert_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
end;
$$;

-- KPIs and a daily series for the overview. `as_of` is passed in (pure, testable).
create or replace function public.admin_dashboard_stats(as_of timestamptz, days integer default 14)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  week_start timestamptz := as_of - interval '7 days';
  result jsonb;
begin
  perform public.assert_admin();
  if days not between 1 and 90 then
    raise exception 'days must be between 1 and 90' using errcode = '22023';
  end if;

  select jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'new_users_7d', (select count(*) from public.profiles p where p.created_at > week_start and p.created_at <= as_of),
    'active_users_7d', (select count(distinct s.user_id) from public.workout_sessions s
                        where s.started_at > week_start and s.started_at <= as_of),
    'workouts_7d', (select count(*) from public.workout_sessions s
                    where s.finished_at is not null and s.started_at > week_start and s.started_at <= as_of),
    'sets_7d', (select count(*) from public.workout_sets w where w.completed_at > week_start and w.completed_at <= as_of),
    'suspended_users', (select count(*) from public.user_suspensions),
    'published_exercises', (select count(*) from public.exercises e where e.is_published),
    'live_challenges', (select count(*) from public.challenges c
                        where c.is_published and as_of::date between c.starts_on and c.ends_on),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'day', d.day,
        'workouts', (select count(*) from public.workout_sessions s
                     where s.finished_at is not null and s.started_at::date = d.day),
        'active_users', (select count(distinct s.user_id) from public.workout_sessions s
                         where s.started_at::date = d.day),
        'new_users', (select count(*) from public.profiles p where p.created_at::date = d.day)
      ) order by d.day), '[]'::jsonb)
      from (
        select generate_series(as_of::date - (days - 1), as_of::date, interval '1 day')::date as day
      ) d
    )
  ) into result;
  return result;
end;
$$;

-- One page of users, newest first, with email from auth and activity counts.
create or replace function public.admin_list_users(search text default '', page_size integer default 25, page_offset integer default 0)
returns table (
  id uuid,
  email text,
  display_name text,
  locale text,
  created_at timestamptz,
  workout_count bigint,
  last_workout_at timestamptz,
  is_admin boolean,
  suspended_at timestamptz,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  pattern text := '%' || replace(replace(replace(coalesce(trim(search), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  perform public.assert_admin();
  if page_size not between 1 and 100 or page_offset < 0 then
    raise exception 'invalid page' using errcode = '22023';
  end if;

  return query
  with matching as (
    select p.id, u.email::text as email, p.display_name, p.locale, p.created_at
    from public.profiles p
    join auth.users u on u.id = p.id
    where u.email ilike pattern or coalesce(p.display_name, '') ilike pattern
  )
  select
    m.id, m.email, m.display_name, m.locale, m.created_at,
    (select count(*) from public.workout_sessions s where s.user_id = m.id),
    (select max(s.started_at) from public.workout_sessions s where s.user_id = m.id),
    exists (select 1 from public.staff_members st where st.user_id = m.id),
    (select us.suspended_at from public.user_suspensions us where us.user_id = m.id),
    count(*) over ()
  from matching m
  order by m.created_at desc, m.id
  limit page_size offset page_offset;
end;
$$;

create or replace function public.admin_set_suspended(target_user_id uuid, suspended boolean, reason text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  if target_user_id = (select auth.uid()) then
    raise exception 'you cannot suspend yourself' using errcode = '22023';
  end if;
  if suspended then
    insert into public.user_suspensions (user_id, reason, suspended_by)
    values (target_user_id, coalesce(reason, ''), (select auth.uid()))
    on conflict (user_id) do update set reason = excluded.reason;
    perform public.write_admin_audit('suspend', 'user', target_user_id::text);
  else
    delete from public.user_suspensions where user_id = target_user_id;
    perform public.write_admin_audit('unsuspend', 'user', target_user_id::text);
  end if;
end;
$$;

create or replace function public.admin_set_staff(target_user_id uuid, make_admin boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  if target_user_id = (select auth.uid()) then
    raise exception 'you cannot change your own admin role' using errcode = '22023';
  end if;
  if make_admin then
    insert into public.staff_members (user_id, created_by)
    values (target_user_id, (select auth.uid()))
    on conflict (user_id) do nothing;
    perform public.write_admin_audit('grant_admin', 'user', target_user_id::text);
  else
    delete from public.staff_members where user_id = target_user_id;
    perform public.write_admin_audit('revoke_admin', 'user', target_user_id::text);
  end if;
end;
$$;

-- Deletes the auth user; every user table cascades (rulebook: account deletion).
create or replace function public.admin_delete_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  if target_user_id = (select auth.uid()) then
    raise exception 'you cannot delete yourself' using errcode = '22023';
  end if;
  delete from auth.users where id = target_user_id;
  perform public.write_admin_audit('delete', 'user', target_user_id::text);
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants. Functions are executable by PUBLIC by default in Postgres: take that back.
-- ---------------------------------------------------------------------------
revoke all on public.staff_members, public.user_suspensions, public.admin_audit_log,
  public.exercises, public.challenges from anon, authenticated;
grant select on public.staff_members, public.user_suspensions, public.admin_audit_log to authenticated;
grant select, insert, update, delete on public.exercises, public.challenges to authenticated;

revoke execute on function
  public.is_admin(), public.is_suspended(), public.assert_admin(),
  public.write_admin_audit(text, text, text), public.audit_content_change(),
  public.admin_dashboard_stats(timestamptz, integer),
  public.admin_list_users(text, integer, integer),
  public.admin_set_suspended(uuid, boolean, text),
  public.admin_set_staff(uuid, boolean),
  public.admin_delete_user(uuid)
from public, anon;

grant execute on function
  public.is_admin(), public.is_suspended(),
  public.admin_dashboard_stats(timestamptz, integer),
  public.admin_list_users(text, integer, integer),
  public.admin_set_suspended(uuid, boolean, text),
  public.admin_set_staff(uuid, boolean),
  public.admin_delete_user(uuid)
to authenticated;
