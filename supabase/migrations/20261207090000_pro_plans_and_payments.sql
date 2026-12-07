-- Pro plans and payments (ADR-008).
--
-- The server decides who has Pro. Nothing here is written by the app: payment providers reach
-- the database only through the billing Edge Functions (service role) and record_billing_event();
-- staff change plans only through admin_* functions and the plan_settings / billing_prices
-- policies. Payment code is provider-agnostic: Stripe first, any other provider later, all
-- stored in the same shape (`provider` + the provider's own ids).
--
-- Nothing is deleted when Pro ends: subscriptions keep their last state, gifts keep their dates,
-- and billing_events keep the money history even after the account is deleted (user_id is
-- cleared, nothing else about the person is stored).

-- ---------------------------------------------------------------------------
-- plan_settings: one row. What Free and Pro get, and the paywall switch.
-- ---------------------------------------------------------------------------
create table public.plan_settings (
  -- Always true: a singleton row.
  id boolean primary key default true check (id),
  -- Off: nobody sees prices or Pro screens, and everyone gets the Pro limits (today's app).
  paywall_enabled boolean not null default false,
  free_coach_replies_per_day integer not null default 5
    check (free_coach_replies_per_day between 0 and 100),
  pro_coach_replies_per_day integer not null default 50
    check (pro_coach_replies_per_day between 1 and 200),
  -- How far back Free can look in progress charts; Pro sees all of it.
  free_history_days integer not null default 90 check (free_history_days between 7 and 3650),
  -- Free trial for people who never subscribed before (0 = no trial).
  trial_days integer not null default 7 check (trial_days between 0 and 30),
  updated_at timestamptz not null default now(),
  check (pro_coach_replies_per_day >= free_coach_replies_per_day)
);

insert into public.plan_settings (id) values (true);

alter table public.plan_settings enable row level security;

create policy "plan_settings: signed-in people can read"
  on public.plan_settings for select to authenticated
  using (true);
create policy "plan_settings: admins can update"
  on public.plan_settings for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create trigger plan_settings_set_updated_at
  before update on public.plan_settings
  for each row execute function public.set_updated_at();

-- One audit row per changed setting, "setting:old:new", so the admin can show the history.
create or replace function public.audit_plan_settings_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.paywall_enabled is distinct from old.paywall_enabled then
    perform public.write_admin_audit(
      case when new.paywall_enabled then 'paywall_on' else 'paywall_off' end, 'plan_settings', 'paywall');
  end if;
  if new.free_coach_replies_per_day is distinct from old.free_coach_replies_per_day then
    perform public.write_admin_audit('update', 'plan_settings', format('free_coach_replies_per_day:%s:%s',
      old.free_coach_replies_per_day, new.free_coach_replies_per_day));
  end if;
  if new.pro_coach_replies_per_day is distinct from old.pro_coach_replies_per_day then
    perform public.write_admin_audit('update', 'plan_settings', format('pro_coach_replies_per_day:%s:%s',
      old.pro_coach_replies_per_day, new.pro_coach_replies_per_day));
  end if;
  if new.free_history_days is distinct from old.free_history_days then
    perform public.write_admin_audit('update', 'plan_settings', format('free_history_days:%s:%s',
      old.free_history_days, new.free_history_days));
  end if;
  if new.trial_days is distinct from old.trial_days then
    perform public.write_admin_audit('update', 'plan_settings', format('trial_days:%s:%s',
      old.trial_days, new.trial_days));
  end if;
  return null;
end;
$$;

create trigger plan_settings_audit
  after update on public.plan_settings
  for each row execute function public.audit_plan_settings_change();

-- ---------------------------------------------------------------------------
-- billing_prices: what each Pro plan costs with each provider (e.g. a Stripe price id).
-- Prices are created in the provider's dashboard; staff copy the id and amount here so the app
-- can show it and webhooks can tell which plan a payment was for. Deactivate, never delete.
-- ---------------------------------------------------------------------------
create table public.billing_prices (
  id uuid primary key default gen_random_uuid(),
  plan_id text not null check (plan_id in ('pro_monthly', 'pro_yearly')),
  provider text not null check (provider ~ '^[a-z][a-z0-9_]{1,29}$'),
  provider_price_id text not null check (char_length(provider_price_id) between 1 and 200),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_price_id)
);

-- One price on sale per plan and provider.
create unique index billing_prices_one_active_idx
  on public.billing_prices (plan_id, provider) where is_active;

alter table public.billing_prices enable row level security;

create policy "billing_prices: prices on sale for all, every price for admins"
  on public.billing_prices for select to authenticated
  using (is_active or (select public.is_admin()));
create policy "billing_prices: admins can add"
  on public.billing_prices for insert to authenticated
  with check ((select public.is_admin()));
create policy "billing_prices: admins can update"
  on public.billing_prices for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create trigger billing_prices_set_updated_at
  before update on public.billing_prices
  for each row execute function public.set_updated_at();
create trigger billing_prices_audit
  after insert or update on public.billing_prices
  for each row execute function public.audit_content_change();

-- Putting a price on sale takes the plan's previous price with that provider off sale, so staff
-- change a price in one step and there is never a moment with two prices (or none) on sale.
create or replace function public.billing_prices_single_active()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_active then
    update public.billing_prices p set is_active = false
    where p.plan_id = new.plan_id and p.provider = new.provider and p.is_active and p.id <> new.id;
  end if;
  return new;
end;
$$;

create trigger billing_prices_single_active
  before insert or update of is_active on public.billing_prices
  for each row execute function public.billing_prices_single_active();

-- ---------------------------------------------------------------------------
-- billing_customers: a person's customer id at a provider (Stripe needs one for its portal).
-- ---------------------------------------------------------------------------
create table public.billing_customers (
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider ~ '^[a-z][a-z0-9_]{1,29}$'),
  customer_id text not null check (char_length(customer_id) between 1 and 200),
  created_at timestamptz not null default now(),
  primary key (user_id, provider),
  unique (provider, customer_id)
);

alter table public.billing_customers enable row level security;

-- ---------------------------------------------------------------------------
-- subscriptions: each provider subscription's latest state, newest provider event wins.
-- status is what the provider said; subscription_state() turns it into what it means now.
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider ~ '^[a-z][a-z0-9_]{1,29}$'),
  provider_subscription_id text not null check (char_length(provider_subscription_id) between 1 and 200),
  -- null when the provider charged a price that is not in billing_prices.
  plan_id text check (plan_id in ('pro_monthly', 'pro_yearly')),
  status text not null
    check (status in ('pending', 'trial', 'active', 'grace', 'on_hold', 'paused', 'expired')),
  will_renew boolean not null,
  started_at timestamptz not null,
  -- End of the paid (or trial) period; for a failed renewal, of the unpaid one.
  period_ends_at timestamptz not null,
  -- While a renewal payment is retried, Pro stays on until this time.
  grace_ends_at timestamptz,
  -- A change the person scheduled for the next renewal (a downgrade).
  next_plan_id text check (next_plan_id in ('pro_monthly', 'pro_yearly')),
  next_change_at timestamptz,
  -- Paid with test cards or a sandbox: gives Pro, never counted as revenue.
  is_test boolean not null default false,
  -- When this state was read from the provider; an older read never overwrites a newer one.
  event_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_subscription_id),
  check (status <> 'grace' or grace_ends_at is not null)
);

create index subscriptions_user_idx on public.subscriptions (user_id);

alter table public.subscriptions enable row level security;

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- billing_events: every provider webhook we acted on, once (id = "<provider>:<event id>").
-- The money history for the finance pages. No names or emails, only ids and amounts.
-- ---------------------------------------------------------------------------
create table public.billing_events (
  id text primary key check (char_length(id) between 3 and 255),
  provider text not null check (provider ~ '^[a-z][a-z0-9_]{1,29}$'),
  type text not null check (char_length(type) between 1 and 80),
  kind text not null check (kind in (
    'first_payment', 'renewal', 'plan_change', 'refund', 'payment_failed', 'status'
  )),
  user_id uuid references auth.users (id) on delete set null,
  provider_subscription_id text check (char_length(provider_subscription_id) <= 200),
  plan_id text check (plan_id in ('pro_monthly', 'pro_yearly')),
  -- In currency units (Rs 499.00 is 499.00); negative for refunds.
  amount numeric(14, 2),
  currency text check (currency ~ '^[A-Z]{3}$'),
  country_code text check (country_code ~ '^[A-Z]{2}$'),
  is_test boolean not null default false,
  -- true when the event changed a subscription.
  is_applied boolean not null default false,
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  check ((amount is null) = (currency is null))
);

create index billing_events_user_idx on public.billing_events (user_id, occurred_at desc);
create index billing_events_occurred_idx on public.billing_events (occurred_at desc);

alter table public.billing_events enable row level security;

-- ---------------------------------------------------------------------------
-- pro_grants: Pro given by staff (a gift), for a fixed time, with a reason for the audit.
-- ---------------------------------------------------------------------------
create table public.pro_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  reason text not null check (char_length(reason) between 1 and 500),
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  -- Set when staff end a gift early; cleared again by undo.
  ended_early_at timestamptz,
  ended_by uuid references auth.users (id) on delete set null,
  check (ends_at > starts_at)
);

create index pro_grants_user_idx on public.pro_grants (user_id, ends_at desc);
create index pro_grants_granted_by_idx on public.pro_grants (granted_by);
create index pro_grants_ended_by_idx on public.pro_grants (ended_by);

alter table public.pro_grants enable row level security;

-- ---------------------------------------------------------------------------
-- What a subscription means at a moment: the one rule every reader uses.
-- cancelled = still Pro until the period ends, then it stops; grace = a renewal payment failed
-- and is being retried, Pro stays on; on_hold = grace is over and the payment is still due.
-- ---------------------------------------------------------------------------
create or replace function public.subscription_state(
  status text, will_renew boolean, period_ends_at timestamptz, grace_ends_at timestamptz, at timestamptz
)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when status in ('trial', 'active') and period_ends_at > at and not will_renew then 'cancelled'
    when status in ('trial', 'active') and period_ends_at > at then status
    when status = 'grace' and grace_ends_at > at then 'grace'
    when status in ('grace', 'on_hold') then 'on_hold'
    when status in ('pending', 'paused') then status
    else 'expired'
  end;
$$;

create or replace function public.has_pro(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = target_user_id
      and public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now())
        in ('trial', 'active', 'cancelled', 'grace')
  ) or exists (
    select 1 from public.pro_grants g
    where g.user_id = target_user_id and g.ended_early_at is null
      and g.starts_at <= now() and g.ends_at > now()
  );
$$;

-- What a person may use now. With the paywall off everyone gets the Pro limits.
create or replace function public.plan_entitlements(target_user_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'is_pro', p.is_pro,
    'paywall_enabled', s.paywall_enabled,
    'coach_replies_per_day', case when p.is_pro or not s.paywall_enabled
      then s.pro_coach_replies_per_day else s.free_coach_replies_per_day end,
    'history_days', case when p.is_pro or not s.paywall_enabled then null else s.free_history_days end
  )
  from public.plan_settings s
  cross join (select public.has_pro(target_user_id) as is_pro) p;
$$;

-- The signed-in person's plan, for the app: entitlements, the subscription that matters most
-- (one giving Pro first, then the latest), a running gift, and whether a trial is on offer.
create or replace function public.my_plan()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  return public.plan_entitlements(caller) || jsonb_build_object(
    'trial_days', (select s.trial_days from public.plan_settings s),
    'is_trial_eligible', not exists (select 1 from public.subscriptions s where s.user_id = caller),
    'subscription', (
      select jsonb_build_object(
        'provider', s.provider,
        'plan_id', s.plan_id,
        'state', public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now()),
        'will_renew', s.will_renew,
        'started_at', s.started_at,
        'period_ends_at', s.period_ends_at,
        'grace_ends_at', s.grace_ends_at,
        'next_plan_id', s.next_plan_id,
        'next_change_at', s.next_change_at
      )
      from public.subscriptions s
      where s.user_id = caller
      order by public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now())
          in ('trial', 'active', 'cancelled', 'grace') desc,
        s.period_ends_at desc
      limit 1
    ),
    'gift_ends_at', (
      select max(g.ends_at) from public.pro_grants g
      where g.user_id = caller and g.ended_early_at is null and g.ends_at > now()
    )
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- record_billing_event: the billing Edge Functions store one provider event and, when it
-- carries one, the subscription's new state. Idempotent: a repeated event id changes nothing.
-- An older state never overwrites a newer one (providers may deliver events out of order).
-- Returns 'saved', 'stale' (state older than stored), 'logged' (no state) or 'duplicate'.
-- ---------------------------------------------------------------------------
create or replace function public.record_billing_event(p_event jsonb, p_subscription jsonb default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  event_user uuid := nullif(p_event ->> 'user_id', '')::uuid;
  outcome text := 'logged';
begin
  -- A deleted (or unknown) account: keep the money record without a person.
  if event_user is not null and not exists (select 1 from auth.users u where u.id = event_user) then
    event_user := null;
  end if;
  begin
    if p_subscription is not null and event_user is not null then
      insert into public.subscriptions as s (
        user_id, provider, provider_subscription_id, plan_id, status, will_renew, started_at,
        period_ends_at, grace_ends_at, next_plan_id, next_change_at, is_test, event_at
      ) values (
        event_user,
        p_subscription ->> 'provider',
        p_subscription ->> 'provider_subscription_id',
        p_subscription ->> 'plan_id',
        p_subscription ->> 'status',
        (p_subscription ->> 'will_renew')::boolean,
        (p_subscription ->> 'started_at')::timestamptz,
        (p_subscription ->> 'period_ends_at')::timestamptz,
        (p_subscription ->> 'grace_ends_at')::timestamptz,
        p_subscription ->> 'next_plan_id',
        (p_subscription ->> 'next_change_at')::timestamptz,
        coalesce((p_subscription ->> 'is_test')::boolean, false),
        (p_subscription ->> 'event_at')::timestamptz
      )
      on conflict (provider, provider_subscription_id) do update set
        user_id = excluded.user_id,
        plan_id = excluded.plan_id,
        status = excluded.status,
        will_renew = excluded.will_renew,
        started_at = excluded.started_at,
        period_ends_at = excluded.period_ends_at,
        grace_ends_at = excluded.grace_ends_at,
        next_plan_id = excluded.next_plan_id,
        next_change_at = excluded.next_change_at,
        is_test = excluded.is_test,
        event_at = excluded.event_at
      where s.event_at <= excluded.event_at;
      outcome := case when found then 'saved' else 'stale' end;
    end if;
    insert into public.billing_events (
      id, provider, type, kind, user_id, provider_subscription_id, plan_id, amount, currency,
      country_code, is_test, is_applied, occurred_at
    ) values (
      p_event ->> 'id',
      p_event ->> 'provider',
      p_event ->> 'type',
      p_event ->> 'kind',
      event_user,
      p_event ->> 'provider_subscription_id',
      p_event ->> 'plan_id',
      (p_event ->> 'amount')::numeric,
      p_event ->> 'currency',
      p_event ->> 'country_code',
      coalesce((p_event ->> 'is_test')::boolean, false),
      outcome = 'saved',
      (p_event ->> 'occurred_at')::timestamptz
    );
  exception when unique_violation then
    -- Seen before (a provider retry): the block's changes are rolled back.
    return 'duplicate';
  end;
  return outcome;
end;
$$;

-- ---------------------------------------------------------------------------
-- Account deletion with a plan that still renews would leave the provider charging someone
-- who no longer exists: the app cancels it first (billing function), staff in the provider.
-- ---------------------------------------------------------------------------
create or replace function public.has_renewing_subscription(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = target_user_id and s.will_renew and s.status <> 'expired'
  );
$$;

-- A person's subscriptions and what each means now, the one that matters most first. For the
-- billing function: whether a new checkout would double up, which provider manages the plan,
-- and what to cancel before the account is deleted.
create or replace function public.billing_subscriptions(target_user_id uuid)
returns table (provider text, provider_subscription_id text, state text, is_renewing boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select s.provider, s.provider_subscription_id, st.state, s.will_renew and s.status <> 'expired'
  from public.subscriptions s
  cross join lateral (
    select public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now()) as state
  ) st
  where s.user_id = target_user_id
  order by st.state in ('trial', 'active', 'cancelled', 'grace') desc, s.period_ends_at desc;
$$;

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if public.has_renewing_subscription(caller) then
    raise exception 'cancel the renewing subscription first' using errcode = '55000';
  end if;
  delete from auth.users where id = caller;
end;
$$;

create or replace function public.admin_delete_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  if target_user_id = (select auth.uid()) then
    raise exception 'you cannot delete yourself' using errcode = '22023';
  end if;
  if public.has_renewing_subscription(target_user_id) then
    raise exception 'cancel the renewing subscription first' using errcode = '55000';
  end if;
  delete from auth.users where id = target_user_id;
  perform public.write_admin_audit('delete', 'user', target_user_id::text);
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin: subscriptions overview, people with a plan, one person's plan, gifts.
-- ---------------------------------------------------------------------------
create or replace function public.admin_subscription_stats(as_of timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  perform public.assert_admin();
  with states as (
    select s.plan_id, s.is_test,
      public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, as_of) as state
    from public.subscriptions s
  )
  select jsonb_build_object(
    'paying', (select count(*) from states where not is_test and state in ('active', 'cancelled')),
    'paying_monthly', (select count(*) from states
      where not is_test and state in ('active', 'cancelled') and plan_id = 'pro_monthly'),
    'paying_yearly', (select count(*) from states
      where not is_test and state in ('active', 'cancelled') and plan_id = 'pro_yearly'),
    'trials', (select count(*) from states where not is_test and state = 'trial'),
    'grace', (select count(*) from states where not is_test and state = 'grace'),
    'on_hold', (select count(*) from states where not is_test and state = 'on_hold'),
    'gifts', (select count(distinct g.user_id) from public.pro_grants g
      where g.ended_early_at is null and g.starts_at <= as_of and g.ends_at > as_of),
    'gifts_ending_7d', (select count(distinct g.user_id) from public.pro_grants g
      where g.ended_early_at is null and g.starts_at <= as_of and g.ends_at > as_of
        and g.ends_at <= as_of + interval '7 days'),
    -- Paid in the last 30 days, by currency, refunds taken off. Test payments never count.
    'revenue_30d', (
      select coalesce(jsonb_agg(jsonb_build_object('currency', r.currency, 'amount', r.amount)
        order by r.currency), '[]'::jsonb)
      from (
        select e.currency, sum(e.amount) as amount
        from public.billing_events e
        where not e.is_test and e.amount is not null
          and e.kind in ('first_payment', 'renewal', 'plan_change', 'refund')
          and e.occurred_at > as_of - interval '30 days' and e.occurred_at <= as_of
        group by e.currency
      ) r
    )
  ) into result;
  return result;
end;
$$;

-- Everyone who has, or had, a subscription or a gift, with what their plan means right now.
-- status_filter: all | trial | active | cancelled | problems | expired | gifts.
create or replace function public.admin_list_subscribers(
  status_filter text default 'all', search text default '', page_size integer default 25, page_offset integer default 0
)
returns table (
  user_id uuid,
  email text,
  display_name text,
  provider text,
  plan_id text,
  state text,
  period_ends_at timestamptz,
  grace_ends_at timestamptz,
  gift_ends_at timestamptz,
  is_pro boolean,
  is_test boolean,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  pattern text := '%' || replace(replace(replace(coalesce(trim(search), ''), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  perform public.assert_admin();
  if status_filter not in ('all', 'trial', 'active', 'cancelled', 'problems', 'expired', 'gifts') then
    raise exception 'unknown filter' using errcode = '22023';
  end if;
  if page_size not between 1 and 100 or page_offset < 0 then
    raise exception 'invalid page' using errcode = '22023';
  end if;
  return query
  with best as (
    select distinct on (s.user_id) s.user_id, s.provider, s.plan_id, s.period_ends_at,
      s.grace_ends_at, s.is_test,
      public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now()) as state
    from public.subscriptions s
    order by s.user_id,
      public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now())
        in ('trial', 'active', 'cancelled', 'grace') desc,
      s.period_ends_at desc
  ),
  gifts as (
    select g.user_id,
      max(g.ends_at) filter (where g.ended_early_at is null and g.ends_at > now()) as ends_at
    from public.pro_grants g
    group by g.user_id
  ),
  people as (
    select coalesce(b.user_id, gf.user_id) as user_id, b.provider, b.plan_id, b.state,
      b.period_ends_at, b.grace_ends_at, gf.ends_at as gift_ends_at, coalesce(b.is_test, false) as is_test
    from best b
    full join gifts gf on gf.user_id = b.user_id
  ),
  matching as (
    select p.*, u.email::text as email, pr.display_name
    from people p
    join auth.users u on u.id = p.user_id
    left join public.profiles pr on pr.id = p.user_id
    where (u.email ilike pattern or coalesce(pr.display_name, '') ilike pattern)
      and case status_filter
        when 'trial' then p.state = 'trial'
        when 'active' then p.state = 'active'
        when 'cancelled' then p.state = 'cancelled'
        when 'problems' then p.state in ('grace', 'on_hold')
        when 'expired' then p.state in ('expired', 'paused', 'pending') and p.gift_ends_at is null
        when 'gifts' then p.gift_ends_at is not null
        else true
      end
  )
  select m.user_id, m.email, m.display_name, m.provider, m.plan_id, m.state, m.period_ends_at,
    m.grace_ends_at, m.gift_ends_at, public.has_pro(m.user_id), m.is_test, count(*) over ()
  from matching m
  order by coalesce(m.period_ends_at, m.gift_ends_at) desc nulls last, m.user_id
  limit page_size offset page_offset;
end;
$$;

-- One person's plan for the admin: Pro now, every subscription, every gift, recent payments.
create or replace function public.admin_user_plan(target_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  perform public.assert_admin();
  select jsonb_build_object(
    'is_pro', public.has_pro(target_user_id),
    'subscriptions', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', s.id, 'provider', s.provider, 'provider_subscription_id', s.provider_subscription_id,
        'plan_id', s.plan_id,
        'state', public.subscription_state(s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now()),
        'will_renew', s.will_renew, 'started_at', s.started_at, 'period_ends_at', s.period_ends_at,
        'grace_ends_at', s.grace_ends_at, 'next_plan_id', s.next_plan_id,
        'next_change_at', s.next_change_at, 'is_test', s.is_test
      ) order by s.period_ends_at desc), '[]'::jsonb)
      from public.subscriptions s where s.user_id = target_user_id
    ),
    'gifts', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', g.id, 'starts_at', g.starts_at, 'ends_at', g.ends_at, 'reason', g.reason,
        'granted_by_email', gu.email, 'ended_early_at', g.ended_early_at
      ) order by g.ends_at desc), '[]'::jsonb)
      from public.pro_grants g
      left join auth.users gu on gu.id = g.granted_by
      where g.user_id = target_user_id
    ),
    'events', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', e.id, 'provider', e.provider, 'type', e.type, 'kind', e.kind, 'plan_id', e.plan_id,
        'amount', e.amount, 'currency', e.currency, 'is_test', e.is_test, 'occurred_at', e.occurred_at
      ) order by e.occurred_at desc), '[]'::jsonb)
      from (
        select * from public.billing_events be
        where be.user_id = target_user_id
        order by be.occurred_at desc
        limit 100
      ) e
    )
  ) into result;
  return result;
end;
$$;

-- Gifts Pro for `days` days. A gift given while another runs starts when that one ends.
create or replace function public.admin_gift_pro(target_user_id uuid, days integer, reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  starts timestamptz;
  grant_id uuid;
begin
  perform public.assert_admin();
  if days is null or days not between 1 and 366 then
    raise exception 'days must be between 1 and 366' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(reason, ''))) not between 1 and 500 then
    raise exception 'a reason is required' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users u where u.id = target_user_id) then
    raise exception 'no such user' using errcode = 'P0002';
  end if;
  starts := greatest(now(), coalesce((
    select max(g.ends_at) from public.pro_grants g
    where g.user_id = target_user_id and g.ended_early_at is null and g.ends_at > now()
  ), now()));
  insert into public.pro_grants (user_id, starts_at, ends_at, reason, granted_by)
  values (target_user_id, starts, starts + make_interval(days => days), trim(reason), (select auth.uid()))
  returning id into grant_id;
  perform public.write_admin_audit('gift_pro', 'user', target_user_id::text);
  return grant_id;
end;
$$;

-- Ends a gift now, or (is_ended = false) undoes that.
create or replace function public.admin_set_gift_ended(grant_id uuid, is_ended boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  perform public.assert_admin();
  update public.pro_grants g
  set ended_early_at = case when is_ended then now() else null end,
      ended_by = case when is_ended then (select auth.uid()) else null end
  where g.id = grant_id
  returning g.user_id into target;
  if target is null then
    raise exception 'no such gift' using errcode = 'P0002';
  end if;
  perform public.write_admin_audit(case when is_ended then 'end_gift' else 'restore_gift' end,
    'user', target::text);
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants. Functions are executable by PUBLIC by default in Postgres: take that back.
-- ---------------------------------------------------------------------------
revoke all on public.plan_settings, public.billing_prices, public.billing_customers,
  public.subscriptions, public.billing_events, public.pro_grants from anon, authenticated;
grant select on public.plan_settings, public.billing_prices to authenticated;
grant update (paywall_enabled, free_coach_replies_per_day, pro_coach_replies_per_day,
  free_history_days, trial_days) on public.plan_settings to authenticated;
grant insert (plan_id, provider, provider_price_id, amount, currency, is_active)
  on public.billing_prices to authenticated;
grant update (amount, is_active) on public.billing_prices to authenticated;

revoke execute on function
  public.audit_plan_settings_change(),
  public.billing_prices_single_active(),
  public.subscription_state(text, boolean, timestamptz, timestamptz, timestamptz),
  public.has_pro(uuid),
  public.plan_entitlements(uuid),
  public.my_plan(),
  public.record_billing_event(jsonb, jsonb),
  public.has_renewing_subscription(uuid),
  public.billing_subscriptions(uuid),
  public.delete_my_account(),
  public.admin_delete_user(uuid),
  public.admin_subscription_stats(timestamptz),
  public.admin_list_subscribers(text, text, integer, integer),
  public.admin_user_plan(uuid),
  public.admin_gift_pro(uuid, integer, text),
  public.admin_set_gift_ended(uuid, boolean)
from public, anon;
revoke execute on function
  public.audit_plan_settings_change(),
  public.billing_prices_single_active(),
  public.subscription_state(text, boolean, timestamptz, timestamptz, timestamptz),
  public.has_pro(uuid),
  public.plan_entitlements(uuid),
  public.record_billing_event(jsonb, jsonb),
  public.has_renewing_subscription(uuid),
  public.billing_subscriptions(uuid)
from authenticated;
grant execute on function
  public.my_plan(),
  public.delete_my_account(),
  public.admin_delete_user(uuid),
  public.admin_subscription_stats(timestamptz),
  public.admin_list_subscribers(text, text, integer, integer),
  public.admin_user_plan(uuid),
  public.admin_gift_pro(uuid, integer, text),
  public.admin_set_gift_ended(uuid, boolean)
to authenticated;

do $$
begin
  -- Supabase's service role (used only by Edge Functions). Plain Postgres in CI has none.
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function
      public.plan_entitlements(uuid),
      public.has_pro(uuid),
      public.record_billing_event(jsonb, jsonb),
      public.billing_subscriptions(uuid)
    to service_role;
  end if;
end;
$$;
