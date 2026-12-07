-- Pro plans and payments: nobody but the server writes plans, people read only their own plan,
-- staff manage settings, prices and gifts through admin functions, and every rule that decides
-- Pro (trial, cancelled, grace, hold, gifts, the paywall switch) holds.
begin;

truncate public.admin_audit_log;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000ad', 'admin@example.test'),
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test')
on conflict do nothing;
insert into public.staff_members (user_id) values ('00000000-0000-4000-8000-0000000000ad')
on conflict do nothing;

-- Helpers (rolled back with the test): a Stripe-shaped state and event for record_billing_event.
create function tests.billing_sub(
  user_id uuid, sub_id text, status text, will_renew boolean, period_ends_at timestamptz,
  event_at timestamptz, grace_ends_at timestamptz default null
) returns jsonb language sql as $$
  select jsonb_build_object(
    'provider', 'stripe', 'provider_subscription_id', sub_id, 'plan_id', 'pro_monthly',
    'status', status, 'will_renew', will_renew, 'started_at', now() - interval '1 day',
    'period_ends_at', period_ends_at, 'grace_ends_at', grace_ends_at, 'next_plan_id', null,
    'next_change_at', null, 'is_test', false, 'event_at', event_at, 'user_id', user_id
  );
$$;
create function tests.billing_event(id text, user_id uuid, kind text default 'status', amount numeric default null)
returns jsonb language sql as $$
  select jsonb_build_object(
    'id', id, 'provider', 'stripe', 'type', 'customer.subscription.updated', 'kind', kind,
    'user_id', user_id, 'provider_subscription_id', 'sub_a', 'plan_id', 'pro_monthly',
    'amount', amount, 'currency', case when amount is null then null else 'PKR' end,
    'country_code', 'PK', 'is_test', false, 'occurred_at', now()
  );
$$;
grant execute on function tests.billing_sub(uuid, text, text, boolean, timestamptz, timestamptz, timestamptz),
  tests.billing_event(text, uuid, text, numeric) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Visitors (anon)
-- ---------------------------------------------------------------------------
select tests.as_anon();
select tests.assert_fails($$select count(*) from public.plan_settings$$, 'anon cannot read plan settings');
select tests.assert_fails($$select count(*) from public.billing_prices$$, 'anon cannot read prices');
select tests.assert_fails($$select count(*) from public.subscriptions$$, 'anon cannot read subscriptions');
select tests.assert_fails($$select public.my_plan()$$, 'anon has no plan');
select tests.assert_fails($$select public.record_billing_event('{}'::jsonb, null)$$,
  'anon cannot record billing events');

-- ---------------------------------------------------------------------------
-- A signed-in person (A), before any payment
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals((select count(*) from public.plan_settings
  where not paywall_enabled and free_coach_replies_per_day = 5 and pro_coach_replies_per_day = 50
    and free_history_days = 90 and trial_days = 7), 1, 'A reads the default settings: paywall off');
update public.plan_settings set paywall_enabled = true;
select tests.assert_fails($$insert into public.plan_settings (id) values (true)$$, 'A cannot add settings');
select tests.assert_fails($$select count(*) from public.subscriptions$$, 'A cannot read subscriptions');
select tests.assert_fails($$select count(*) from public.billing_events$$, 'A cannot read billing events');
select tests.assert_fails($$select count(*) from public.pro_grants$$, 'A cannot read gifts');
select tests.assert_fails($$select count(*) from public.billing_customers$$, 'A cannot read customer ids');
select tests.assert_fails($$select public.has_pro('00000000-0000-4000-8000-00000000000b')$$,
  'A cannot ask whether B has Pro');
select tests.assert_fails($$select public.plan_entitlements('00000000-0000-4000-8000-00000000000b')$$,
  'A cannot read B''s entitlements');
select tests.assert_fails($$select public.record_billing_event(
  tests.billing_event('stripe:evt_forged', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_forged', 'active', true, now() + interval '1 year', now()))$$,
  'A cannot give themself Pro');
select tests.assert_fails($$insert into public.pro_grants (user_id, ends_at, reason)
  values ('00000000-0000-4000-8000-00000000000a', now() + interval '1 year', 'free')$$, 'A cannot gift themself Pro');
select tests.assert_fails($$select public.admin_gift_pro('00000000-0000-4000-8000-00000000000a', 30, 'me')$$,
  'A cannot call admin gifts');
select tests.assert_fails($$select public.admin_subscription_stats(now())$$, 'A cannot read subscription stats');
select tests.assert_fails($$select count(*) from public.admin_list_subscribers('all', '', 25, 0)$$,
  'A cannot list subscribers');
select tests.assert_fails($$select public.admin_user_plan('00000000-0000-4000-8000-00000000000b')$$,
  'A cannot read B''s plan');
select tests.assert_fails($$select count(*) from public.billing_subscriptions('00000000-0000-4000-8000-00000000000a')$$,
  'only the billing function reads subscriptions this way');
select tests.assert_equals((select ((p ->> 'is_pro')::boolean = false and (p ->> 'paywall_enabled')::boolean = false
    and (p ->> 'coach_replies_per_day')::int = 50 and p -> 'history_days' = 'null'::jsonb
    and (p ->> 'is_trial_eligible')::boolean and p -> 'subscription' = 'null'::jsonb
    and p -> 'gift_ends_at' = 'null'::jsonb)::int
  from public.my_plan() p), 1, 'with the paywall off A gets the Pro limits, a trial on offer, no plan');

-- ---------------------------------------------------------------------------
-- The billing functions (service role; the database owner stands in) record provider events
-- ---------------------------------------------------------------------------
reset role;
select tests.assert_equals((select (public.record_billing_event(
  tests.billing_event('stripe:evt_1', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_a', 'trial', true, now() + interval '7 days',
    now() - interval '1 minute')) = 'saved')::int), 1, 'a trial start is saved');
select tests.assert_equals((select (public.record_billing_event(
  tests.billing_event('stripe:evt_1', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_a', 'expired', false, now(), now())) = 'duplicate')::int),
  1, 'a repeated event id is ignored');
select tests.assert_equals((select (public.record_billing_event(
  tests.billing_event('stripe:evt_0', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_a', 'expired', false, now() - interval '1 day',
    now() - interval '1 hour')) = 'stale')::int), 1, 'an older event never overwrites a newer state');
select tests.assert_equals((select count(*) from public.subscriptions where status = 'trial'), 1,
  'the trial is still the stored state');
select tests.assert_equals((select count(*) from public.billing_events
  where id in ('stripe:evt_0', 'stripe:evt_1') and user_id = '00000000-0000-4000-8000-00000000000a'), 2,
  'each event is stored once, the stale one too');
select tests.assert_equals((select (public.record_billing_event(
  tests.billing_event('stripe:evt_pay', '00000000-0000-4000-8000-00000000000a', 'first_payment', 499)) = 'logged')::int),
  1, 'a payment without a state change is logged');
select tests.assert_equals((select (public.record_billing_event(
  tests.billing_event('stripe:evt_ghost', '00000000-0000-4000-8000-0000000000ff'),
  tests.billing_sub('00000000-0000-4000-8000-0000000000ff', 'sub_ghost', 'active', true, now() + interval '1 month',
    now())) = 'logged')::int), 1, 'an event for an unknown account keeps no state');
select tests.assert_equals((select count(*) from public.billing_events where id = 'stripe:evt_ghost' and user_id is null),
  1, 'and keeps no link to a person');
select tests.assert_fails($$select public.record_billing_event(
  tests.billing_event('stripe:evt_bad', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_bad', 'lifetime', true, now() + interval '1 year', now()))$$,
  'an unknown status is refused');
select tests.assert_fails($$select public.record_billing_event(
  tests.billing_event('stripe:evt_grace', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_bad', 'grace', true, now() + interval '1 month', now()))$$,
  'grace needs an end');
-- B paid once, long ago: the period is over, so B has no Pro even though the row says active.
select from public.record_billing_event(
  tests.billing_event('stripe:evt_b', '00000000-0000-4000-8000-00000000000b'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000b', 'sub_b', 'active', true, now() - interval '1 day',
    now() - interval '1 month'));

-- ---------------------------------------------------------------------------
-- What A and B see
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals((select ((p ->> 'is_pro')::boolean and p -> 'subscription' ->> 'state' = 'trial'
    and not (p ->> 'is_trial_eligible')::boolean)::int
  from public.my_plan() p), 1, 'A is on a Pro trial and no longer offered one');
select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select (not (p ->> 'is_pro')::boolean and p -> 'subscription' ->> 'state' = 'expired'
    and p -> 'subscription' ->> 'provider' = 'stripe')::int
  from public.my_plan() p), 1, 'B sees only B''s own plan: expired once the period ended');

-- ---------------------------------------------------------------------------
-- The admin: settings and the paywall switch
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
update public.plan_settings set paywall_enabled = true, free_coach_replies_per_day = 3;
select tests.assert_equals((select count(*) from public.plan_settings
  where paywall_enabled and free_coach_replies_per_day = 3), 1, 'admin turns the paywall on and sets the free limit');
select tests.assert_fails($$update public.plan_settings set pro_coach_replies_per_day = 2$$,
  'Pro never gets fewer coach replies than Free');
select tests.assert_fails($$update public.plan_settings set free_coach_replies_per_day = 101, pro_coach_replies_per_day = 200$$,
  'the free limit has a ceiling');
select tests.assert_fails($$update public.plan_settings set trial_days = 31$$, 'trials are at most 30 days');
select tests.assert_fails($$update public.plan_settings set updated_at = now() - interval '1 year'$$,
  'admin cannot write updated_at');
select tests.assert_fails($$delete from public.plan_settings$$, 'nobody deletes the settings row');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select ((p ->> 'coach_replies_per_day')::int = 3 and (p ->> 'history_days')::int = 90)::int
  from public.my_plan() p), 1, 'with the paywall on, Free (B) gets the free limits');
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals((select ((p ->> 'coach_replies_per_day')::int = 50 and p -> 'history_days' = 'null'::jsonb)::int
  from public.my_plan() p), 1, 'and Pro (A) keeps the Pro limits');

-- ---------------------------------------------------------------------------
-- Cancelled, grace and hold
-- ---------------------------------------------------------------------------
reset role;
select from public.record_billing_event(tests.billing_event('stripe:evt_2', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_a', 'active', false, now() + interval '20 days', now()));
select tests.assert_equals((select (public.has_pro('00000000-0000-4000-8000-00000000000a'))::int), 1,
  'a cancelled plan keeps Pro until the period ends');
select from public.record_billing_event(tests.billing_event('stripe:evt_3', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_a', 'grace', true, now() + interval '29 days',
    now() + interval '1 second', now() + interval '5 days'));
select tests.assert_equals((select (public.has_pro('00000000-0000-4000-8000-00000000000a'))::int), 1,
  'a failed renewal keeps Pro during the grace days');
select from public.record_billing_event(tests.billing_event('stripe:evt_4', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_a', 'grace', true, now() + interval '29 days',
    now() + interval '2 seconds', now() - interval '1 minute'));
select tests.assert_equals((select (public.has_pro('00000000-0000-4000-8000-00000000000a'))::int), 0,
  'after the grace days the plan is on hold and Pro is off');
select tests.assert_equals((select count(*) from public.subscriptions s
  where public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now()) = 'on_hold'), 1,
  'the plan reads as on hold');
select tests.assert_equals((select count(*) from public.billing_subscriptions('00000000-0000-4000-8000-00000000000a')
  where provider = 'stripe' and provider_subscription_id = 'sub_a' and state = 'on_hold' and is_renewing), 1,
  'the billing function sees the plan on hold and still renewing');

-- ---------------------------------------------------------------------------
-- Gifts
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select tests.assert_fails($$select public.admin_gift_pro('00000000-0000-4000-8000-00000000000b', 0, 'thanks')$$,
  'a gift lasts at least a day');
select tests.assert_fails($$select public.admin_gift_pro('00000000-0000-4000-8000-00000000000b', 400, 'thanks')$$,
  'a gift lasts at most a year');
select tests.assert_fails($$select public.admin_gift_pro('00000000-0000-4000-8000-00000000000b', 30, '  ')$$,
  'a gift needs a reason');
select tests.assert_fails($$select public.admin_gift_pro('00000000-0000-4000-8000-0000000000ff', 30, 'thanks')$$,
  'a gift needs an existing person');
select from public.admin_gift_pro('00000000-0000-4000-8000-00000000000b', 30, 'Beta tester');
select from public.admin_gift_pro('00000000-0000-4000-8000-00000000000b', 7, 'Bug report');
select tests.assert_equals((select count(*) from public.admin_list_subscribers('gifts', '', 25, 0)
  where user_id = '00000000-0000-4000-8000-00000000000b'
    and gift_ends_at between now() + interval '37 days' - interval '1 minute' and now() + interval '37 days'), 1,
  'a second gift starts when the first ends');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select ((p ->> 'is_pro')::boolean and p ->> 'gift_ends_at' is not null
    and (p ->> 'coach_replies_per_day')::int = 50)::int
  from public.my_plan() p), 1, 'the gift gives B Pro');

reset role;
create temporary table gift_ids on commit drop as
  select id from public.pro_grants where user_id = '00000000-0000-4000-8000-00000000000b';
grant select on gift_ids to authenticated;
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select from gift_ids, public.admin_set_gift_ended(gift_ids.id, true);
select tests.assert_equals((select (public.admin_user_plan('00000000-0000-4000-8000-00000000000b') ->> 'is_pro')::boolean::int),
  0, 'ending the gifts ends Pro');
select from gift_ids, public.admin_set_gift_ended(gift_ids.id, false);
select tests.assert_equals((select (public.admin_user_plan('00000000-0000-4000-8000-00000000000b') ->> 'is_pro')::boolean::int),
  1, 'undo brings the gifts back');
select tests.assert_fails($$select public.admin_set_gift_ended('00000000-0000-4000-8000-000000000999', true)$$,
  'ending an unknown gift fails');

-- ---------------------------------------------------------------------------
-- Admin reads
-- ---------------------------------------------------------------------------
select tests.assert_equals((select (s ->> 'on_hold')::int + (s ->> 'gifts')::int * 10
  from public.admin_subscription_stats(now()) s), 11, 'stats count A on hold and B''s gift');
select tests.assert_equals((select count(*) from public.admin_list_subscribers('all', '', 25, 0)), 2,
  'everyone with a plan or a gift is listed');
select tests.assert_equals((select count(*) from public.admin_list_subscribers('problems', '', 25, 0)
  where email = 'a@example.test'), 1, 'payment problems lists A');
select tests.assert_equals((select count(*) from public.admin_list_subscribers('all', 'b@example', 25, 0)), 1,
  'search finds by email');
select tests.assert_fails($$select count(*) from public.admin_list_subscribers('vip', '', 25, 0)$$,
  'unknown filters are refused');
select tests.assert_equals((select jsonb_array_length(p -> 'events') + jsonb_array_length(p -> 'subscriptions') * 100
  from public.admin_user_plan('00000000-0000-4000-8000-00000000000a') p), 106,
  'one person''s plan has their subscription and every event');

-- ---------------------------------------------------------------------------
-- Prices
-- ---------------------------------------------------------------------------
insert into public.billing_prices (plan_id, provider, provider_price_id, amount, currency)
values ('pro_monthly', 'stripe', 'price_m1', 499, 'PKR'), ('pro_yearly', 'stripe', 'price_y1', 3999, 'PKR');
insert into public.billing_prices (plan_id, provider, provider_price_id, amount, currency)
values ('pro_monthly', 'stripe', 'price_m2', 599, 'PKR');
select tests.assert_equals((select count(*) from public.billing_prices
  where plan_id = 'pro_monthly' and is_active and provider_price_id = 'price_m2'), 1,
  'a new price goes on sale and takes the old one off sale');
update public.billing_prices set is_active = true where provider_price_id = 'price_m1';
select tests.assert_equals((select count(*) from public.billing_prices
  where plan_id = 'pro_monthly' and is_active and provider_price_id = 'price_m1'), 1,
  'putting an old price back on sale takes the newer one off');
select tests.assert_fails($$update public.billing_prices set is_active = true$$,
  'two prices for one plan and provider are never on sale together');
select tests.assert_fails($$insert into public.billing_prices (plan_id, provider, provider_price_id, amount, currency, is_active)
  values ('pro_monthly', 'stripe', 'price_m3', 0, 'PKR', false)$$, 'a price is more than zero');
select tests.assert_fails($$insert into public.billing_prices (plan_id, provider, provider_price_id, amount, currency, is_active)
  values ('pro_monthly', 'stripe', 'price_m4', 499, 'pkr', false)$$, 'currency is an ISO code');
update public.billing_prices set is_active = true where provider_price_id = 'price_m2';
select tests.assert_fails($$delete from public.billing_prices$$, 'prices are deactivated, never deleted');
select tests.assert_equals((select count(*) from public.billing_prices), 3, 'admin sees every price');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals((select count(*) from public.billing_prices), 2, 'people see only prices on sale');
update public.billing_prices set amount = 1;
select tests.assert_fails($$insert into public.billing_prices (plan_id, provider, provider_price_id, amount, currency, is_active)
  values ('pro_yearly', 'stripe', 'price_cheap', 1, 'PKR', false)$$, 'A cannot add prices');

-- ---------------------------------------------------------------------------
-- Account deletion waits for a renewing plan to be cancelled
-- ---------------------------------------------------------------------------
select tests.assert_fails($$select public.delete_my_account()$$, 'A cannot delete the account while the plan renews');
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select tests.assert_fails($$select public.admin_delete_user('00000000-0000-4000-8000-00000000000a')$$,
  'staff cannot delete A while the plan renews either');
reset role;
select from public.record_billing_event(tests.billing_event('stripe:evt_5', '00000000-0000-4000-8000-00000000000a'),
  tests.billing_sub('00000000-0000-4000-8000-00000000000a', 'sub_a', 'expired', false, now(), now() + interval '3 seconds'));
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select public.delete_my_account();

reset role;
select tests.assert_equals((select count(*) from public.subscriptions
  where user_id = '00000000-0000-4000-8000-00000000000a'), 0, 'deleting the account removes the plan');
select tests.assert_equals((select count(*) from public.billing_events
  where id = 'stripe:evt_pay' and user_id is null and amount = 499), 1, 'the payment record stays, without the person');

-- ---------------------------------------------------------------------------
-- Audit
-- ---------------------------------------------------------------------------
select tests.assert_equals((select count(*) from public.admin_audit_log
  where actor_id = '00000000-0000-4000-8000-0000000000ad' and (
    (action = 'paywall_on' and target_type = 'plan_settings')
    or (action = 'update' and target_id = 'free_coach_replies_per_day:5:3')
    or (action = 'gift_pro' and target_id = '00000000-0000-4000-8000-00000000000b')
    or (action in ('end_gift', 'restore_gift'))
    or (target_type = 'billing_prices'))), 16,
  'settings, gifts and prices are audited (A''s ignored changes are not)');
select tests.assert_equals((select count(*) from public.admin_audit_log
  where actor_id in ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000b')), 0,
  'nothing A or B tried changed settings or prices');
select tests.assert_equals((select count(*) from public.billing_prices where amount = 1), 0,
  'A could not change a price');

rollback;
