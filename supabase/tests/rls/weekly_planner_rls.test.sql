-- planned_entries and daily_checkins.plan_off (weekly planner).
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000001a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000001b', 'b@example.test');

-- User A plans a workout and a run, ticks the run off and removes Tuesday's generated workout
select tests.authenticate_as('00000000-0000-4000-8000-00000000001a');
insert into public.planned_entries (id, day, kind, name, added_at, moves)
  values ('90000000-0000-4000-8000-000000000001', '2026-12-08', 'workout', 'Leg day', now(),
          '[{"exercise_id":"goblet-squat","kind":"reps","sets":3,"target":10,"target_weight_kg":12.5,"rest_sec":60}]');
insert into public.planned_entries (id, day, kind, added_at, activity, duration_min)
  values ('90000000-0000-4000-8000-000000000002', '2026-12-09', 'activity', now(), 'run', 30);
insert into public.planned_entries (id, day, kind, added_at, activity, duration_min, done_at)
  values ('90000000-0000-4000-8000-000000000002', '2026-12-10', 'activity', now(), 'run', 30, now())
  on conflict (id) do update set day = excluded.day, done_at = excluded.done_at;
select tests.assert_equals((select count(*) from public.planned_entries where day = '2026-12-10' and done_at is not null), 1,
  'moving and ticking off an entry is an idempotent upsert');
insert into public.daily_checkins (id, day, plan_off) values ('80000000-0000-4000-8000-00000000001a', '2026-12-08', true);
select tests.assert_equals((select count(*) from public.daily_checkins where plan_off), 1,
  'A takes the generated workout off a day');

select tests.assert_fails($$insert into public.planned_entries (id, day, kind, added_at, activity, duration_min)
  values ('90000000-0000-4000-8000-000000000003', '2026-12-09', 'activity', now(), 'teleport', 30)$$,
  'unknown activities are rejected');
select tests.assert_fails($$insert into public.planned_entries (id, day, kind, added_at, activity, duration_min)
  values ('90000000-0000-4000-8000-000000000004', '2026-12-09', 'activity', now(), 'walk', 0)$$,
  'an activity lasts at least five minutes');
select tests.assert_fails($$insert into public.planned_entries (id, day, kind, added_at, activity, duration_min)
  values ('90000000-0000-4000-8000-000000000005', '2026-12-09', 'workout', now(), 'walk', 30)$$,
  'a workout cannot carry activity fields');
select tests.assert_fails($$insert into public.planned_entries (id, day, kind, added_at, moves)
  values ('90000000-0000-4000-8000-000000000006', '2026-12-09', 'workout', now(), '{"a":1}')$$,
  'moves are a list');
select tests.assert_fails($$insert into public.planned_entries (id, user_id, day, kind, added_at, moves)
  values ('90000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-00000000001b', '2026-12-09', 'workout', now(), '[]')$$,
  'cannot plan on another user''s calendar');

-- User B sees and changes nothing of A's
select tests.authenticate_as('00000000-0000-4000-8000-00000000001b');
select tests.assert_equals((select count(*) from public.planned_entries), 0, 'B cannot read A''s calendar');
update public.planned_entries set day = '2026-12-31';
delete from public.planned_entries;
select tests.assert_fails($$insert into public.planned_entries (id, day, kind, added_at, moves)
  values ('90000000-0000-4000-8000-000000000001', '2026-12-08', 'workout', now(), '[]')
  on conflict (id) do update set moves = excluded.moves$$, 'B cannot overwrite A''s entry by upserting its id');

select tests.authenticate_as('00000000-0000-4000-8000-00000000001a');
select tests.assert_equals((select count(*) from public.planned_entries), 2, 'A''s calendar is untouched by B');

-- A suspended user cannot plan
reset role;
insert into public.user_suspensions (user_id, reason) values ('00000000-0000-4000-8000-00000000001b', 'test');
select tests.authenticate_as('00000000-0000-4000-8000-00000000001b');
select tests.assert_fails($$insert into public.planned_entries (id, day, kind, added_at, moves)
  values ('90000000-0000-4000-8000-0000000000b1', '2026-12-08', 'workout', now(), '[]')$$,
  'a suspended user cannot plan');

-- Anyone signed out sees nothing
select tests.as_anon();
select tests.assert_fails($$select count(*) from public.planned_entries$$, 'anon cannot read planned entries');

rollback;
