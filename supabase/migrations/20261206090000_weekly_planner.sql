-- ---------------------------------------------------------------------------
-- Weekly planner: people put anything on any day (a workout they build, a walk, a match), and
-- edit, move or remove the generated workout.
-- planned_entries: one row per thing on the calendar. Workouts carry their moves as jsonb (the
--   exercise ids point at the published library); activities carry a type and minutes.
-- daily_checkins.plan_off: the person took the generated workout off that day (removed it, or
--   edited or moved a copy of it into planned_entries).
-- ---------------------------------------------------------------------------
alter table public.daily_checkins
  add column plan_off boolean not null default false;

create table public.planned_entries (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('workout', 'activity')),
  name text check (name is null or char_length(name) between 1 and 60),
  added_at timestamptz not null,
  moves jsonb not null default '[]'::jsonb
    check (jsonb_typeof(moves) = 'array' and jsonb_array_length(moves) <= 20),
  activity text check (activity in ('walk', 'run', 'cycle', 'swim', 'yoga', 'stretch', 'hike', 'sport', 'dance', 'other')),
  duration_min smallint check (duration_min between 5 and 600),
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint planned_entries_shape check (
    (kind = 'workout' and activity is null and duration_min is null and done_at is null)
    or (kind = 'activity' and activity is not null and duration_min is not null
        and jsonb_array_length(moves) = 0)
  )
);
create index planned_entries_user_day_idx on public.planned_entries (user_id, day);

-- Owner-only RLS, plus the suspension backstop, the same as the other user-owned tables.
alter table public.planned_entries enable row level security;
create policy "planned_entries: owner can read" on public.planned_entries
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "planned_entries: owner can insert" on public.planned_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "planned_entries: owner can update" on public.planned_entries
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "planned_entries: owner can delete" on public.planned_entries
  for delete to authenticated using ((select auth.uid()) = user_id);
create policy "planned_entries: suspended users cannot insert" on public.planned_entries
  as restrictive for insert to authenticated with check (not (select public.is_suspended()));
create policy "planned_entries: suspended users cannot update" on public.planned_entries
  as restrictive for update to authenticated using (not (select public.is_suspended()));
create trigger planned_entries_set_updated_at before update on public.planned_entries
  for each row execute function public.set_updated_at();
revoke all on public.planned_entries from anon;
grant select, insert, update, delete on public.planned_entries to authenticated;
