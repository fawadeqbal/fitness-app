-- Milestone 2: profiles and the offline workout log.
-- Rulebook: RLS on every table in the migration that creates it, default deny, policies on
-- auth.uid() = user_id, every foreign key and filter column indexed, weights in kg, snake_case.

-- ---------------------------------------------------------------------------
-- Shared: keep updated_at current on every write.
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, created by trigger on sign-up.
-- Sex and birth year are optional (collect the minimum); they arrive with onboarding.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  locale text not null default 'en' check (locale in ('en', 'ur')),
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lb')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: owner can read"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: owner can update"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Runs as the table owner so a brand-new user can get a profile before any policy allows it.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- workout_sessions: ids are client UUIDs so offline upserts are idempotent.
-- ---------------------------------------------------------------------------
create table public.workout_sessions (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_id text not null check (char_length(plan_id) between 1 and 120),
  started_at timestamptz not null,
  finished_at timestamptz check (finished_at is null or finished_at >= started_at),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workout_sessions_user_started_idx on public.workout_sessions (user_id, started_at desc);

alter table public.workout_sessions enable row level security;

create policy "workout_sessions: owner can read"
  on public.workout_sessions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "workout_sessions: owner can insert"
  on public.workout_sessions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "workout_sessions: owner can update"
  on public.workout_sessions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "workout_sessions: owner can delete"
  on public.workout_sessions for delete to authenticated
  using ((select auth.uid()) = user_id);

create trigger workout_sessions_set_updated_at
  before update on public.workout_sessions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- workout_sets: one completed set. `value` is reps, or seconds for a timed set.
-- ---------------------------------------------------------------------------
create table public.workout_sets (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_id uuid not null references public.workout_sessions (id) on delete cascade,
  exercise_id text not null check (char_length(exercise_id) between 1 and 120),
  set_number integer not null check (set_number > 0),
  kind text not null check (kind in ('reps', 'timed')),
  value integer not null check (value >= 0),
  weight_kg numeric(6, 2) check (weight_kg is null or weight_kg >= 0),
  completed_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workout_sets_session_idx on public.workout_sets (session_id);
create index workout_sets_user_completed_idx on public.workout_sets (user_id, completed_at desc);

alter table public.workout_sets enable row level security;

-- A set may only point at one of the caller's own sessions.
create or replace function public.owns_session(target_session_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.workout_sessions s
    where s.id = target_session_id and s.user_id = (select auth.uid())
  );
$$;

create policy "workout_sets: owner can read"
  on public.workout_sets for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "workout_sets: owner can insert into own session"
  on public.workout_sets for insert to authenticated
  with check ((select auth.uid()) = user_id and public.owns_session(session_id));

create policy "workout_sets: owner can update within own session"
  on public.workout_sets for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and public.owns_session(session_id));

create policy "workout_sets: owner can delete"
  on public.workout_sets for delete to authenticated
  using ((select auth.uid()) = user_id);

create trigger workout_sets_set_updated_at
  before update on public.workout_sets
  for each row execute function public.set_updated_at();

-- Anonymous visitors get nothing; signed-in users reach rows only through the policies above.
revoke all on public.profiles, public.workout_sessions, public.workout_sets from anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.workout_sessions, public.workout_sets to authenticated;
