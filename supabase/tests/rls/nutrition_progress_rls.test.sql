-- Owner-only access on meal_logs, water_logs, weight_logs, nutrition_goals and challenge_joins.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test');

-- User A logs one of everything, as the offline sync would (upserts by client id)
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
insert into public.meal_logs (id, logged_at, meal_type, food_id, name, grams, kcal, protein_g, carbs_g, fat_g)
  values ('30000000-0000-4000-8000-000000000001', now(), 'lunch', 'biryani', 'Chicken biryani', 280, 462, 25.2, 56, 15.4);
insert into public.meal_logs (id, logged_at, meal_type, food_id, name, grams, kcal, protein_g, carbs_g, fat_g)
  values ('30000000-0000-4000-8000-000000000001', now(), 'lunch', 'biryani', 'Chicken biryani', 300, 495, 27, 60, 16.5)
  on conflict (id) do update set kcal = excluded.kcal;
select tests.assert_equals((select kcal from public.meal_logs), 495, 'meal upsert is idempotent and last write wins');
insert into public.water_logs (id, logged_at, amount_ml) values ('40000000-0000-4000-8000-000000000001', now(), 250);
insert into public.weight_logs (id, measured_at, weight_kg) values ('50000000-0000-4000-8000-000000000001', now(), 80.4);
insert into public.nutrition_goals (kcal, protein_g, carbs_g, fat_g, water_ml) values (2200, 128, 258, 74, 2750);
insert into public.challenge_joins (id, challenge_id, joined_at)
  values ('60000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000001', now());
select tests.assert_equals((select count(*) from public.meal_logs), 1, 'owner reads own meals');
select tests.assert_equals((select count(*) from public.nutrition_goals), 1, 'owner reads own goals');

select tests.assert_fails($$insert into public.nutrition_goals (id, kcal, protein_g, carbs_g, fat_g, water_ml)
  values ('00000000-0000-4000-8000-00000000000b', 2000, 100, 200, 60, 2000)$$, 'cannot create goals for another user');
select tests.assert_fails($$update public.nutrition_goals set kcal = 800$$, 'calorie target below the hard floor is rejected');
select tests.assert_fails($$insert into public.water_logs (id, logged_at, amount_ml)
  values ('40000000-0000-4000-8000-000000000002', now(), 0)$$, 'empty drink is rejected');
select tests.assert_fails($$insert into public.weight_logs (id, measured_at, weight_kg)
  values ('50000000-0000-4000-8000-000000000002', now(), 5)$$, 'impossible weight is rejected');
select tests.assert_fails($$insert into public.meal_logs (id, user_id, logged_at, meal_type, name, grams, kcal, protein_g, carbs_g, fat_g)
  values ('30000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000b', now(), 'snack', 'x', 1, 1, 0, 0, 0)$$,
  'cannot log a meal for another user');
select tests.assert_fails($$update public.weight_logs set user_id = '00000000-0000-4000-8000-00000000000b'$$,
  'owner cannot hand a row to another user');
select tests.assert_fails($$insert into public.challenge_joins (id, challenge_id, joined_at)
  values ('60000000-0000-4000-8000-000000000002', '70000000-0000-4000-8000-000000000001', now())$$,
  'joining the same challenge twice is rejected');

-- User B: sees nothing of A's, cannot change or delete it
select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select count(*) from public.meal_logs), 0, 'B cannot read A''s meals');
select tests.assert_equals((select count(*) from public.water_logs), 0, 'B cannot read A''s water');
select tests.assert_equals((select count(*) from public.weight_logs), 0, 'B cannot read A''s weight');
select tests.assert_equals((select count(*) from public.nutrition_goals), 0, 'B cannot read A''s goals');
select tests.assert_equals((select count(*) from public.challenge_joins), 0, 'B cannot read A''s challenge joins');
update public.meal_logs set kcal = 1;
update public.nutrition_goals set kcal = 5000;
delete from public.weight_logs;
delete from public.water_logs;
select tests.assert_fails($$insert into public.weight_logs (id, measured_at, weight_kg)
  values ('50000000-0000-4000-8000-000000000001', now(), 99) on conflict (id) do update set weight_kg = excluded.weight_kg$$,
  'B cannot overwrite A''s weigh-in by upserting its id');

-- Suspended user B can still read their own rows but cannot add or change them
reset role;
insert into public.user_suspensions (user_id, reason) values ('00000000-0000-4000-8000-00000000000b', 'test');
select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_fails($$insert into public.meal_logs (id, logged_at, meal_type, name, grams, kcal, protein_g, carbs_g, fat_g)
  values ('30000000-0000-4000-8000-0000000000b1', now(), 'snack', 'x', 1, 1, 0, 0, 0)$$, 'a suspended user cannot log meals');
select tests.assert_fails($$insert into public.water_logs (id, logged_at, amount_ml)
  values ('40000000-0000-4000-8000-0000000000b1', now(), 250)$$, 'a suspended user cannot log water');
select tests.assert_fails($$insert into public.weight_logs (id, measured_at, weight_kg)
  values ('50000000-0000-4000-8000-0000000000b1', now(), 70)$$, 'a suspended user cannot log weight');
select tests.assert_fails($$insert into public.nutrition_goals (kcal, protein_g, carbs_g, fat_g, water_ml)
  values (2000, 100, 200, 60, 2000)$$, 'a suspended user cannot set goals');
select tests.assert_fails($$insert into public.challenge_joins (id, challenge_id, joined_at)
  values ('60000000-0000-4000-8000-0000000000b1', '70000000-0000-4000-8000-000000000001', now())$$,
  'a suspended user cannot join challenges');

-- Anonymous: nothing
select tests.as_anon();
select tests.assert_fails('select count(*) from public.meal_logs', 'anon cannot read meals');
select tests.assert_fails('select count(*) from public.nutrition_goals', 'anon cannot read goals');

reset role;
select tests.assert_equals((select kcal from public.meal_logs), 495, 'A''s meal unchanged by B');
select tests.assert_equals((select kcal from public.nutrition_goals), 2200, 'A''s goals unchanged by B');
select tests.assert_equals((select count(*) from public.weight_logs), 1, 'A''s weigh-in not deleted by B');
select tests.assert_equals((select count(*) from public.water_logs), 1, 'A''s water not deleted by B');

delete from auth.users where id = '00000000-0000-4000-8000-00000000000a';
select tests.assert_equals(
  (select count(*) from public.meal_logs) + (select count(*) from public.water_logs) + (select count(*) from public.weight_logs)
  + (select count(*) from public.nutrition_goals) + (select count(*) from public.challenge_joins),
  0, 'account deletion removes all nutrition and progress data');

rollback;
