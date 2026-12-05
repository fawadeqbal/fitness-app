-- training_profiles, daily_checkins, delete_my_account() and admin_analytics().
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000ad', 'admin@example.test'),
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test');
insert into public.staff_members (user_id) values ('00000000-0000-4000-8000-0000000000ad');

-- User A finishes onboarding and checks in, as the offline sync would (upserts by id)
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
insert into public.training_profiles (display_name, goal, birth_year, height_cm, sex, experience,
  training_place, equipment, training_days, session_minutes, focus_muscles, plan_started_on, onboarded_at)
  values ('Ali', 'buildMuscle', 2002, 175, 'male', 'new', 'home', '{dumbbells}', '{0,2,4}', 30, '{chest}',
          '2026-11-30', now());
insert into public.training_profiles (id, display_name, goal, birth_year, height_cm, experience, training_place,
  training_days, session_minutes, plan_started_on, onboarded_at)
  values ('00000000-0000-4000-8000-00000000000a', 'Ali K', 'getFit', 2002, 175, 'some', 'gym', '{1}', 45, '2026-11-30', now())
  on conflict (id) do update set display_name = excluded.display_name, goal = excluded.goal;
select tests.assert_equals((select count(*) from public.training_profiles where goal = 'getFit'), 1,
  'profile upsert is idempotent and last write wins');
select tests.assert_equals((select count(*) from public.profiles where display_name = 'Ali K'), 1,
  'the chosen name reaches profiles.display_name');
insert into public.daily_checkins (id, day, mood) values ('80000000-0000-4000-8000-000000000001', '2026-12-03', 3);
insert into public.daily_checkins (id, day, mood, moved_workout)
  values ('80000000-0000-4000-8000-000000000001', '2026-12-03', 1, true)
  on conflict (id) do update set mood = excluded.mood, moved_workout = excluded.moved_workout;
select tests.assert_equals((select mood from public.daily_checkins), 1, 'check-in upsert updates the day');
insert into public.daily_checkins (id, day, training_place)
  values ('80000000-0000-4000-8000-000000000004', '2026-12-04', 'home');
select tests.assert_equals((select count(*) from public.daily_checkins where training_place = 'home'), 1,
  'a future day can be planned at home');
select tests.assert_fails($$insert into public.daily_checkins (id, day, training_place)
  values ('80000000-0000-4000-8000-000000000005', '2026-12-05', 'moon')$$, 'place is home or gym');

select tests.assert_fails($$insert into public.training_profiles (id, goal, birth_year, height_cm, experience,
  training_place, training_days, session_minutes, plan_started_on, onboarded_at)
  values ('00000000-0000-4000-8000-00000000000b', 'getFit', 2000, 170, 'new', 'home', '{0}', 30, '2026-11-30', now())$$,
  'cannot create a profile for another user');
select tests.assert_fails($$update public.training_profiles set training_days = '{}'$$, 'a plan needs at least one day');
select tests.assert_fails($$update public.training_profiles set training_days = '{7}'$$, 'weekdays run 0 to 6');
select tests.assert_fails($$update public.training_profiles set equipment = '{rocket}'$$, 'unknown equipment is rejected');
update public.training_profiles set gym_kit = '{dumbbell,cable,elliptical}';
select tests.assert_equals((select cardinality(gym_kit) from public.training_profiles), 3, 'A saves their gym kit');
select tests.assert_fails($$update public.training_profiles set gym_kit = '{jetpack}'$$, 'unknown gym kit is rejected');
select tests.assert_fails($$insert into public.daily_checkins (id, day, mood)
  values ('80000000-0000-4000-8000-000000000002', '2026-12-03', 2)$$, 'one check-in per day');
select tests.assert_fails($$insert into public.daily_checkins (id, day, mood)
  values ('80000000-0000-4000-8000-000000000003', '2026-12-04', 9)$$, 'mood runs 0 to 4');
select tests.assert_fails($$select public.admin_analytics(now(), 6)$$, 'a normal user cannot read analytics');

-- User B sees and changes nothing of A's
select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select count(*) from public.training_profiles), 0, 'B cannot read A''s profile');
select tests.assert_equals((select count(*) from public.daily_checkins), 0, 'B cannot read A''s check-ins');
update public.training_profiles set goal = 'loseFat', gym_kit = '{}';
delete from public.daily_checkins;
select tests.assert_fails($$insert into public.daily_checkins (id, day, mood)
  values ('80000000-0000-4000-8000-000000000001', '2026-12-03', 0)
  on conflict (id) do update set mood = excluded.mood$$, 'B cannot overwrite A''s check-in by upserting its id');

-- A suspended user cannot change their profile or check in
reset role;
insert into public.user_suspensions (user_id, reason) values ('00000000-0000-4000-8000-00000000000b', 'test');
select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_fails($$insert into public.daily_checkins (id, day, mood)
  values ('80000000-0000-4000-8000-0000000000b1', '2026-12-03', 2)$$, 'a suspended user cannot check in');

-- The admin reads analytics
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select tests.assert_equals((select (public.admin_analytics(now(), 6) -> 'funnel' ->> 'onboarded')::int), 1,
  'admin sees onboarded people in the funnel');
select tests.assert_equals((select (public.admin_analytics('2030-01-01', 6) -> 'features_7d' ->> 'check_ins')::int), 0,
  'check-ins outside the last 7 days are not counted');
select tests.assert_fails($$select public.admin_analytics(now(), 99)$$, 'analytics window is bounded');

-- Anyone signed out cannot delete accounts; A deletes their own, and their data goes with it
select tests.as_anon();
select tests.assert_fails($$select public.delete_my_account()$$, 'anon cannot call delete_my_account');
reset role;
select tests.assert_equals((select count(*) from public.training_profiles), 1, 'A''s profile is untouched by B');
select tests.assert_equals((select cardinality(gym_kit) from public.training_profiles), 3, 'B cannot change A''s gym kit');
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select public.delete_my_account();
reset role;
select tests.assert_equals((select count(*) from auth.users where id = '00000000-0000-4000-8000-00000000000a'), 0,
  'delete_my_account removes the caller');
select tests.assert_equals((select count(*) from public.training_profiles), 0, 'their profile goes with them');
select tests.assert_equals((select count(*) from public.daily_checkins), 0, 'their check-ins go with them');
select tests.assert_equals((select count(*) from auth.users), 2, 'nobody else is deleted');

rollback;
