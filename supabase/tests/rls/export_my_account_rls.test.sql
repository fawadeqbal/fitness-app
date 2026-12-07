-- export_my_account(): signed-in only, and it returns the caller's own rows, never another's.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test');

insert into public.coach_messages (id, user_id, role, source, content) values
  ('31000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'user', 'user', 'A asks'),
  ('31000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'coach', 'rules', 'A answer'),
  ('31000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-00000000000b', 'user', 'user', 'B asks');

select tests.as_anon();
select tests.assert_fails($$select public.export_my_account()$$, 'anon cannot export');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals(
  (select jsonb_array_length(public.export_my_account() -> 'coachMessages')), 2,
  'A exports both of their own coach messages');
select tests.assert_equals(
  (select count(*) from jsonb_array_elements(public.export_my_account() -> 'coachMessages') m
   where m ->> 'content' = 'B asks'), 0,
  'A never exports B''s messages');
select tests.assert_equals(
  (select count(*) from jsonb_array_elements(public.export_my_account() -> 'coachMessages') m
   where m ? 'user_id'), 0,
  'export leaves out internal user ids');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals(
  (select jsonb_array_length(public.export_my_account() -> 'coachMessages')), 1,
  'B exports only their own message');

rollback;
