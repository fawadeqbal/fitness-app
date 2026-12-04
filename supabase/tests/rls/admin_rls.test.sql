-- Admin roles, content tables, suspensions, audit log and admin_* functions, including
-- the cross-user cases: a normal user can never act as an admin or promote themselves.
begin;

-- Start from an empty library and audit log: the seeded catalogue is covered by exercise_library_rls.
truncate public.exercises, public.admin_audit_log;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000ad', 'admin@example.test'),
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test');
-- Bootstrap: the first admin is added by the database owner (README).
insert into public.staff_members (user_id) values ('00000000-0000-4000-8000-0000000000ad');

-- User A trains once (for stats and the users list)
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
insert into public.workout_sessions (id, plan_id, started_at, finished_at)
  values ('10000000-0000-4000-8000-0000000000a1', 'p', '2026-12-02T08:00:00Z', '2026-12-02T08:30:00Z');
insert into public.workout_sets (id, session_id, exercise_id, set_number, kind, value, completed_at)
  values ('20000000-0000-4000-8000-0000000000a1', '10000000-0000-4000-8000-0000000000a1', 'push-up', 1, 'reps', 10, '2026-12-02T08:05:00Z');

-- ---------------------------------------------------------------------------
-- A normal user
-- ---------------------------------------------------------------------------
select tests.assert_equals((select public.is_admin())::int, 0, 'A is not an admin');
select tests.assert_equals((select count(*) from public.staff_members), 0, 'A cannot read the staff list');
select tests.assert_fails($$insert into public.staff_members (user_id) values ('00000000-0000-4000-8000-00000000000a')$$,
  'A cannot make themselves an admin');
select tests.assert_fails($$select public.admin_set_staff('00000000-0000-4000-8000-00000000000a', true)$$,
  'A cannot call admin_set_staff');
select tests.assert_fails($$select public.admin_list_users('', 25, 0)$$, 'A cannot list users');
select tests.assert_fails($$select public.admin_dashboard_stats(now(), 14)$$, 'A cannot read admin stats');
select tests.assert_fails($$select public.admin_set_suspended('00000000-0000-4000-8000-00000000000b', true, 'x')$$,
  'A cannot suspend B');
select tests.assert_fails($$select public.admin_delete_user('00000000-0000-4000-8000-00000000000b')$$,
  'A cannot delete B');
select tests.assert_fails($$insert into public.exercises (id, name_en, primary_muscles) values ('fake', 'Fake', '{chest}')$$,
  'A cannot add an exercise');
select tests.assert_fails($$insert into public.challenges (title_en, metric, target, starts_on, ends_on)
  values ('Fake', 'workouts', 3, '2026-12-01', '2026-12-31')$$, 'A cannot add a challenge');
select tests.assert_fails($$insert into public.user_suspensions (user_id) values ('00000000-0000-4000-8000-00000000000b')$$,
  'A cannot write suspensions directly');
select tests.assert_fails($$insert into public.admin_audit_log (action, target_type, target_id) values ('x', 'y', 'z')$$,
  'A cannot forge the audit log');
select tests.assert_fails($$select public.write_admin_audit('x', 'y', 'z')$$, 'A cannot call the audit writer');

-- ---------------------------------------------------------------------------
-- The admin
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select tests.assert_equals((select public.is_admin())::int, 1, 'admin is an admin');
insert into public.exercises (id, name_en, name_ur, primary_muscles, equipment, is_published)
  values ('push-up', 'Push-up', 'پُش اپ', '{chest}', 'none', true);
insert into public.exercises (id, name_en, primary_muscles, set_kind) values ('draft-plank', 'Plank', '{abs}', 'timed');
update public.exercises set tip_en = 'Keep a straight line.' where id = 'push-up';
select tests.assert_equals((select count(*) from public.exercises), 2, 'admin reads drafts and published exercises');
select tests.assert_fails($$insert into public.exercises (id, name_en, primary_muscles) values ('Bad Slug', 'x', '{chest}')$$,
  'exercise ids must be slugs');
select tests.assert_fails($$insert into public.exercises (id, name_en, primary_muscles) values ('x', 'x', '{tail}')$$,
  'unknown muscles are rejected');
insert into public.challenges (id, title_en, metric, target, starts_on, ends_on, is_published)
  values ('30000000-0000-4000-8000-000000000001', 'December 12', 'workouts', 12, '2026-12-01', '2026-12-31', true),
         ('30000000-0000-4000-8000-000000000002', 'Draft', 'sets', 100, '2027-01-01', '2027-01-31', false);
select tests.assert_fails($$insert into public.challenges (title_en, metric, target, starts_on, ends_on)
  values ('Backwards', 'workouts', 3, '2026-12-31', '2026-12-01')$$, 'a challenge cannot end before it starts');
select tests.assert_equals((select count(*) from public.admin_audit_log where target_type in ('exercises', 'challenges')), 5,
  'content writes are audited');

select tests.assert_equals((select count(*) from public.admin_list_users('', 25, 0)), 3, 'admin lists every user');
select tests.assert_equals((select count(*) from public.admin_list_users('a@example', 25, 0)), 1, 'admin searches by email');
select tests.assert_equals((select count(*) from public.admin_list_users('%', 25, 0)), 0, 'search wildcards are literal');
select tests.assert_equals((select workout_count from public.admin_list_users('a@example', 25, 0)), 1, 'users list counts workouts');
select tests.assert_equals((select total_count from public.admin_list_users('', 1, 0)), 3, 'users list reports the total');
select tests.assert_fails($$select public.admin_list_users('', 1000, 0)$$, 'page size is capped');

select tests.assert_equals(((public.admin_dashboard_stats('2026-12-03T12:00:00Z', 14)) ->> 'workouts_7d')::bigint, 1,
  'stats count finished workouts this week');
select tests.assert_equals(((public.admin_dashboard_stats('2026-12-03T12:00:00Z', 14)) ->> 'live_challenges')::bigint, 1,
  'stats count live published challenges');
select tests.assert_equals(jsonb_array_length(public.admin_dashboard_stats('2026-12-03T12:00:00Z', 14) -> 'daily'), 14,
  'stats return one point per day');

select public.admin_set_suspended('00000000-0000-4000-8000-00000000000b', true, 'spam');
select public.admin_set_staff('00000000-0000-4000-8000-00000000000a', true);
select tests.assert_equals((select count(*) from public.staff_members), 2, 'admin can grant admin');
select public.admin_set_staff('00000000-0000-4000-8000-00000000000a', false);
select tests.assert_equals((select count(*) from public.staff_members), 1, 'admin can revoke admin');
select tests.assert_fails($$select public.admin_set_staff('00000000-0000-4000-8000-0000000000ad', false)$$,
  'admin cannot remove their own role (no lockout)');
select tests.assert_fails($$select public.admin_delete_user('00000000-0000-4000-8000-0000000000ad')$$,
  'admin cannot delete themselves');
select tests.assert_equals((select count(*) from public.admin_audit_log where target_type = 'user'), 3,
  'user actions are audited');
select tests.assert_equals((select count(*) from public.workout_sessions), 0,
  'admins get no blanket read on other users'' workouts');

-- ---------------------------------------------------------------------------
-- Users see published content only; suspended users cannot write
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals((select count(*) from public.exercises), 1, 'users read only published exercises');
select tests.assert_equals((select count(*) from public.challenges), 1, 'users read only published challenges');
update public.exercises set name_en = 'hacked';
delete from public.challenges;
select tests.assert_equals((select count(*) from public.admin_audit_log), 0, 'users cannot read the audit log');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select count(*) from public.user_suspensions), 1, 'B can see their own suspension');
select tests.assert_fails($$insert into public.workout_sessions (id, plan_id, started_at)
  values ('10000000-0000-4000-8000-0000000000b1', 'p', now())$$, 'a suspended user cannot log workouts');
select tests.assert_fails($$delete from public.user_suspensions$$, 'B cannot lift their own suspension');

select tests.as_anon();
select tests.assert_fails('select count(*) from public.exercises', 'anon cannot read exercises');
select tests.assert_fails('select public.is_admin()', 'anon cannot probe admin status');

reset role;
select tests.assert_equals((select count(*) from public.exercises where name_en = 'hacked'), 0, 'A could not edit exercises');
select tests.assert_equals((select count(*) from public.challenges), 2, 'A could not delete challenges');
select tests.assert_equals((select count(*) from public.user_suspensions), 1, 'B is still suspended');

-- Deleting a user as admin cascades their data
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select public.admin_delete_user('00000000-0000-4000-8000-00000000000a');
reset role;
select tests.assert_equals((select count(*) from public.workout_sets), 0, 'admin delete cascades to the user''s data');
select tests.assert_equals((select count(*) from auth.users), 2, 'admin delete removes the auth user');

rollback;
