-- ---------------------------------------------------------------------------
-- Plan ahead: people pick home or gym per day (today, tomorrow and the rest of the week).
-- Stored on the person's row for that day, so it reuses daily_checkins' owner-only RLS and
-- offline sync. null keeps their usual place from training_profiles.
-- ---------------------------------------------------------------------------
alter table public.daily_checkins
  add column training_place text check (training_place in ('home', 'gym'));
