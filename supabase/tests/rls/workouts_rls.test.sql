-- Every RLS policy on profiles, workout_sessions and workout_sets, including cross-user access.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test');

-- Sign-up trigger
select tests.assert_equals((select count(*) from public.profiles), 2, 'sign-up creates a profile per user');

-- User A logs a session and a set (as the app's offline sync would, via upsert)
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
insert into public.workout_sessions (id, plan_id, started_at)
  values ('10000000-0000-4000-8000-000000000001', 'beginner-full-body-w2d3', now());
insert into public.workout_sets (id, session_id, exercise_id, set_number, kind, value, weight_kg, completed_at)
  values ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'goblet-squat', 1, 'reps', 10, 12.5, now());
insert into public.workout_sets (id, session_id, exercise_id, set_number, kind, value, weight_kg, completed_at)
  values ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'goblet-squat', 1, 'reps', 12, 12.5, now())
  on conflict (id) do update set value = excluded.value;
select tests.assert_equals((select value from public.workout_sets where id = '20000000-0000-4000-8000-000000000001'), 12,
  'owner upsert is idempotent and last write wins');
select tests.assert_equals((select count(*) from public.workout_sessions), 1, 'owner reads own session');
select tests.assert_equals((select count(*) from public.profiles), 1, 'owner reads only own profile');
update public.profiles set weight_unit = 'lb' where id = '00000000-0000-4000-8000-00000000000a';
select tests.assert_equals((select count(*) from public.profiles where weight_unit = 'lb'), 1, 'owner updates own profile');
select tests.assert_fails($$insert into public.workout_sessions (id, user_id, plan_id, started_at)
  values ('10000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-00000000000b', 'p', now())$$,
  'cannot create a session for another user');
select tests.assert_fails($$update public.workout_sets set user_id = '00000000-0000-4000-8000-00000000000b'$$,
  'owner cannot hand a row to another user');
select tests.assert_fails($$insert into public.workout_sets (id, session_id, exercise_id, set_number, kind, value, completed_at)
  values ('20000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000001', 'x', 1, 'reps', -1, now())$$,
  'negative reps are rejected');

-- User B: cannot see, change, steal or attach to A's rows
select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select count(*) from public.workout_sessions), 0, 'B cannot read A''s sessions');
select tests.assert_equals((select count(*) from public.workout_sets), 0, 'B cannot read A''s sets');
select tests.assert_equals((select count(*) from public.profiles), 1, 'B reads only B''s profile');
update public.workout_sets set value = 99 where id = '20000000-0000-4000-8000-000000000001';
delete from public.workout_sessions where id = '10000000-0000-4000-8000-000000000001';
update public.profiles set display_name = 'hacked' where id = '00000000-0000-4000-8000-00000000000a';
select tests.assert_fails($$insert into public.workout_sets (id, session_id, exercise_id, set_number, kind, value, completed_at)
  values ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'push-up', 1, 'reps', 8, now())$$,
  'B cannot add a set to A''s session');
select tests.assert_fails($$insert into public.workout_sets (id, session_id, exercise_id, set_number, kind, value, completed_at)
  values ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'push-up', 1, 'reps', 8, now())
  on conflict (id) do update set value = excluded.value$$,
  'B cannot overwrite A''s set by upserting its id');
update public.workout_sets set user_id = '00000000-0000-4000-8000-00000000000b';

-- Anonymous: no access at all
select tests.as_anon();
select tests.assert_fails('select count(*) from public.workout_sessions', 'anon cannot read sessions');
select tests.assert_fails('select count(*) from public.profiles', 'anon cannot read profiles');

-- Back as the database owner: A's data is untouched
reset role;
select tests.assert_equals((select value from public.workout_sets where id = '20000000-0000-4000-8000-000000000001'), 12,
  'A''s set unchanged by B');
select tests.assert_equals((select count(*) from public.workout_sessions), 1, 'A''s session not deleted by B');
select tests.assert_equals((select count(*) from public.workout_sets where user_id = '00000000-0000-4000-8000-00000000000a'), 1,
  'B could not take over A''s set by changing user_id');
select tests.assert_equals((select count(*) from public.profiles where display_name = 'hacked'), 0, 'A''s profile unchanged by B');

-- Deleting an account removes all of its data (rulebook: account deletion)
delete from auth.users where id = '00000000-0000-4000-8000-00000000000a';
select tests.assert_equals((select count(*) from public.workout_sets), 0, 'account deletion cascades to sets');
select tests.assert_equals((select count(*) from public.profiles), 1, 'account deletion removes the profile');

rollback;
