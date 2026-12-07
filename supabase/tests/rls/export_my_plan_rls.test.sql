-- export_my_plan(), also inside export_my_account(): the caller's own subscriptions and gifts,
-- never another person's, and never the staff-only parts of a gift.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test'),
  ('00000000-0000-4000-8000-0000000000ad', 'admin@example.test');

insert into public.subscriptions (user_id, provider, provider_subscription_id, plan_id, status,
  will_renew, started_at, period_ends_at, event_at) values
  ('00000000-0000-4000-8000-00000000000a', 'stripe', 'sub_a', 'pro_monthly', 'active',
    true, now() - interval '10 days', now() + interval '20 days', now()),
  ('00000000-0000-4000-8000-00000000000b', 'stripe', 'sub_b', 'pro_yearly', 'active',
    false, now() - interval '10 days', now() + interval '355 days', now());

insert into public.pro_grants (user_id, starts_at, ends_at, reason, granted_by) values
  ('00000000-0000-4000-8000-00000000000a', now() - interval '40 days', now() - interval '10 days',
    'staff-only note', '00000000-0000-4000-8000-0000000000ad');

select tests.as_anon();
select tests.assert_fails($$select public.export_my_plan()$$, 'anon cannot export a plan');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals(
  (select jsonb_array_length(public.export_my_account() -> 'plan' -> 'subscriptions')), 1,
  'A''s export has their one subscription');
select tests.assert_equals(
  (select count(*) from jsonb_array_elements(public.export_my_plan() -> 'subscriptions') s
   where s ->> 'planId' = 'pro_monthly' and s ->> 'state' = 'active'
     and (s ->> 'willRenew')::boolean),
  1, 'it says which plan and what it means now');
select tests.assert_equals(
  (select jsonb_array_length(public.export_my_plan() -> 'gifts')), 1,
  'A''s export has the gift they were given');
select tests.assert_equals(
  (select count(*) from jsonb_array_elements(public.export_my_plan() -> 'gifts') g
   where g ? 'reason' or g ? 'grantedBy' or g::text like '%staff-only note%'
     or g::text like '%0000000000ad%'),
  0, 'a gift leaves out the admins-only reason and who gave it');
select tests.assert_equals(
  (select count(*) from jsonb_array_elements(public.export_my_plan() -> 'subscriptions') s
   where s::text like '%sub_b%' or s ->> 'planId' = 'pro_yearly'),
  0, 'A never exports B''s subscription');
select tests.assert_fails($$select count(*) from public.subscriptions$$,
  'the tables stay closed: A still cannot read subscriptions directly');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals(
  (select count(*) from jsonb_array_elements(public.export_my_plan() -> 'subscriptions') s
   where s ->> 'state' = 'cancelled'),
  1, 'B exports their own plan, cancelled because it will not renew');
select tests.assert_equals(
  (select jsonb_array_length(public.export_my_plan() -> 'gifts')), 0,
  'B was given no gifts, so exports none');

rollback;
