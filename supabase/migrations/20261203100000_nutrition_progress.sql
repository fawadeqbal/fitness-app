-- Nutrition, body tracking and challenge participation.
-- Rulebook: RLS on every table in the migration that creates it, default deny, owner-only
-- policies on auth.uid(), indexed filter columns, metric units in column names, snake_case.
-- Ids are client UUIDs so the offline queue can upsert idempotently.

-- ---------------------------------------------------------------------------
-- meal_logs: one logged food. Nutrients are a snapshot at logging time.
-- ---------------------------------------------------------------------------
create table public.meal_logs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  logged_at timestamptz not null,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  food_id text check (food_id is null or char_length(food_id) between 1 and 120),
  name text not null check (char_length(name) between 1 and 120),
  grams numeric(7, 1) not null check (grams >= 0 and grams <= 5000),
  kcal integer not null check (kcal between 0 and 10000),
  protein_g numeric(6, 1) not null check (protein_g >= 0),
  carbs_g numeric(6, 1) not null check (carbs_g >= 0),
  fat_g numeric(6, 1) not null check (fat_g >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index meal_logs_user_logged_idx on public.meal_logs (user_id, logged_at desc);

-- ---------------------------------------------------------------------------
-- water_logs: one drink.
-- ---------------------------------------------------------------------------
create table public.water_logs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  logged_at timestamptz not null,
  amount_ml integer not null check (amount_ml between 1 and 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index water_logs_user_logged_idx on public.water_logs (user_id, logged_at desc);

-- ---------------------------------------------------------------------------
-- weight_logs: one weigh-in, always in kg (converted at display).
-- ---------------------------------------------------------------------------
create table public.weight_logs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  measured_at timestamptz not null,
  weight_kg numeric(5, 2) not null check (weight_kg between 20 and 400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index weight_logs_user_measured_idx on public.weight_logs (user_id, measured_at desc);

-- ---------------------------------------------------------------------------
-- nutrition_goals: one row per user, keyed by the user's id.
-- The app enforces the personal calorie floor (1200 / 1500 kcal); the database keeps a
-- hard backstop so no client can store an unsafe target.
-- ---------------------------------------------------------------------------
create table public.nutrition_goals (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  kcal integer not null check (kcal between 1200 and 6000),
  protein_g integer not null check (protein_g between 0 and 500),
  carbs_g integer not null check (carbs_g between 0 and 1000),
  fat_g integer not null check (fat_g between 0 and 400),
  water_ml integer not null check (water_ml between 500 and 6000),
  sex text check (sex in ('female', 'male')),
  age_years integer check (age_years between 13 and 100),
  height_cm integer check (height_cm between 120 and 230),
  activity text check (activity in ('sedentary', 'light', 'moderate', 'active', 'veryActive')),
  goal text check (goal in ('lose', 'maintain', 'gain')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- challenge_joins: which challenges a person has joined. challenge_id refers to
-- public.challenges (admin migration); no foreign key so the two can ship in either order.
-- ---------------------------------------------------------------------------
create table public.challenge_joins (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  challenge_id uuid not null,
  joined_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);
create index challenge_joins_challenge_idx on public.challenge_joins (challenge_id);

-- ---------------------------------------------------------------------------
-- Owner-only RLS, the same four policies on every user-owned table.
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
  owner_column text;
begin
  foreach t in array array['meal_logs', 'water_logs', 'weight_logs', 'nutrition_goals', 'challenge_joins'] loop
    owner_column := case when t = 'nutrition_goals' then 'id' else 'user_id' end;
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
      'create trigger %1$s_set_updated_at before update on public.%1$I for each row execute function public.set_updated_at()',
      t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end;
$$;
