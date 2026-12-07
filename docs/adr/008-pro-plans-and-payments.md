# ADR-008: Pro plans and payments

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-07
- **Related:** [Payments setup](../PAYMENTS.md) · [ADR-003](003-auth-and-server-sync.md) · [ADR-004 (admin)](004-admin-panel.md) · [ADR-004 (coach)](004-ai-coach.md)

## Context

The app needs a paid plan (Pro, monthly or yearly) with upgrades, downgrades, cancelling, failed-payment grace, trials, staff gifts and finance pages in the admin. It is not on the Play Store yet, so Google Play Billing cannot be used now, and the team wants Stripe first without being tied to it: Google Play, Safepay, JazzCash or a merchant of record must be able to plug in later. Stripe does not onboard businesses registered in Pakistan, so the account itself needs a non-Pakistan entity or a merchant of record (see the setup doc).

## Decision

1. **The server decides who has Pro.** Postgres holds the plan state and one rule for what it means now, `subscription_state()`: trial and active are Pro; cancelled stays Pro until the period ends; grace (a failed renewal being retried) stays Pro for `GRACE_DAYS`; on hold, paused, pending and expired are not. `has_pro()` adds running gifts. The app reads `my_plan()`, the coach reads `plan_entitlements()`, and nothing on the phone can grant Pro.
2. **Provider-neutral storage.** `subscriptions` keeps each provider subscription's latest state keyed by `(provider, provider_subscription_id)`; `billing_events` keeps every provider event once (id `"<provider>:<event id>"`) with amounts in currency units; `billing_prices` maps each provider's price ids to our plans (`pro_monthly`, `pro_yearly`); `billing_customers` maps people to provider customers. None of these have policies for people; only the billing functions (service role) and `security definer` functions touch them.
3. **A payment provider is a strategy.** `supabase/functions/_shared/billing/provider.ts` defines `PaymentProvider` (create a customer, hosted checkout, a manage link, cancel now, read a webhook). Each provider is an adapter in its own folder that returns core types only (`SubscriptionSnapshot`, `BillingUpdate` in `packages/core/src/billing/plans.ts`), and `providers.ts` turns on the ones whose keys are set. Adding a provider is a new folder and one line there; the database, admin and app do not change. Providers that only a store can cancel (app stores) leave out `cancelNow`, and the app sends people to the store.
4. **Stripe first, without the SDK.** A small fetch client pins the API version (`2025-08-27.basil`), sends idempotency keys and keeps error messages out of logs. Checkout (`origin_context=mobile_app`) sells new plans; the customer portal handles changing plan, card and cancelling, with upgrades charged at once and downgrades scheduled for the renewal; webhook signatures are checked with a 5-minute window.
5. **Webhooks are idempotent and order-proof.** Providers retry and reorder events, so the Stripe adapter reads the subscription fresh from Stripe for every event and the database keeps the newest read (`event_at`); a repeated event id is a no-op (`record_billing_event()` returns `duplicate`), and the webhook answers 2xx only once the event is stored.
6. **Staff controls are data, audited.** `plan_settings` (one row) holds the paywall switch and the Free and Pro limits; staff change it and `billing_prices` through RLS with column grants, and gifts through `admin_gift_pro` / `admin_set_gift_ended`. Every change lands in `admin_audit_log`. Adding a new price takes the old one off sale in the same statement.
7. **The paywall ships off.** With `paywall_enabled = false` everyone gets the Pro limits (today's app) and nothing is for sale. The billing functions answer `unavailable` until a provider's keys, a price and `BILLING_RETURN_URL` are set.
8. **Account deletion cancels first.** `delete_my_account()` and `admin_delete_user()` refuse (SQLSTATE 55000) while a subscription still renews; the app calls `billing` with `cancel_for_deletion` first, which cancels at the provider and records the new state at once.

## Why

- Entitlements in SQL mean a modified app or a leaked anon key gains nothing, and the cross-user SQL tests cover every rule.
- Reading the subscription fresh on each webhook removes the classic failure where a late `created` event overwrites a newer `updated` one.
- Keeping provider types out of the database and the app is what makes "any payment provider" a local change.
- No SDK keeps cold starts small and puts the Stripe API version in one constant.

## Consequences

- One Stripe account per app: refunds are counted from every refund on the account.
- `billing_events` keep amounts but no names or emails, and stay after account deletion with the person cleared, for the finance history.
- Revenue figures are by currency; there is no currency conversion.
- Taxes are not handled by this layer. A merchant of record (Stripe Managed Payments, Polar, Paddle) handles them for you; direct Stripe needs Stripe Tax or your own filing.
- Google Play Billing needs its own adapter (RevenueCat or the Play Developer API) once the app is on the Play Store, and Play's rules decide whether Stripe may still be offered inside the Android app.
