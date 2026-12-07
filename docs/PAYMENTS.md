# Payments and Pro plans: setup

Everything for Pro is built and deployed with the database, but it stays off until the steps below are done. Until then the app works as today: the paywall is off, everyone gets the Pro limits and nothing is for sale. Design: [ADR-008](adr/008-pro-plans-and-payments.md).

## What stays off until you act

| Piece | Off until |
| --- | --- |
| Taking payments | A Stripe account exists and `STRIPE_SECRET_KEY` is set |
| Plan changes reaching the app | The webhook endpoint exists and `STRIPE_WEBHOOK_SECRET` is set |
| Checkout and "Manage plan" | `BILLING_RETURN_URL` is set and a price is added in the admin |
| Free limits and the Pro screens | Staff turn on the paywall in the admin (Plans and pricing) |
| Coach limits by plan | The `coach` function is redeployed (it is deployed by hand) |

## 1. A Stripe account (the Pakistan question)

Stripe does not accept businesses registered in Pakistan. The options, roughly cheapest first:

- **A merchant of record** that pays out to Pakistan (for example Polar or Paddle). They are the seller, handle tax and send payouts. This needs a new provider adapter next to `supabase/functions/_shared/billing/stripe/` (the rest of the system does not change).
- **A company in a Stripe country** (for example a US LLC through Stripe Atlas, or a UAE or UK company) with a bank account there. Some US banks do not open accounts for Pakistan residents, so check the bank before forming the company. US companies owned by non-US people have yearly filings (Form 5472).
- **A local gateway** (Safepay, JazzCash, Easypaisa) for Pakistani cards and wallets, again as its own adapter.

Use test mode (`sk_test_...`) for everything below until the account is approved.

## 2. Products and prices in Stripe

1. In the Stripe dashboard, create one product, "Pro", with two recurring prices: monthly and yearly, in the currency you sell in.
2. Copy each price id (`price_...`). You add them in the admin in step 6.

## 3. Customer portal (Settings → Billing → Customer portal)

- Payment methods: customers can update them.
- Subscriptions: customers can switch plans between the two Pro prices. Upgrades: prorate and invoice immediately, so the difference is charged now. Downgrades: wait until the end of the billing period, so nothing paid is lost.
- Cancellations: at the end of the billing period (Pro stays on until then).

## 4. The webhook endpoint

Create it with the [Stripe CLI](https://docs.stripe.com/stripe-cli) (after `stripe login`) so it uses the same API version as the code (`STRIPE_API_VERSION` in `supabase/functions/_shared/billing/stripe/client.ts`); the dashboard only offers the newest version. Replace the project ref, and add `--live` for live mode:

```sh
stripe webhook_endpoints create \
  --url="https://<project-ref>.supabase.co/functions/v1/billing-webhook/stripe" \
  -d api_version=2025-08-27.basil \
  -d "enabled_events[0]"=checkout.session.completed \
  -d "enabled_events[1]"=customer.subscription.created \
  -d "enabled_events[2]"=customer.subscription.updated \
  -d "enabled_events[3]"=customer.subscription.deleted \
  -d "enabled_events[4]"=customer.subscription.paused \
  -d "enabled_events[5]"=customer.subscription.resumed \
  -d "enabled_events[6]"=invoice.paid \
  -d "enabled_events[7]"=invoice.payment_failed \
  -d "enabled_events[8]"=refund.created \
  -d "enabled_events[9]"=refund.failed
```

The answer includes `"secret": "whsec_..."`, shown only once: that is `STRIPE_WEBHOOK_SECRET`. To move to a newer Stripe API version later, read its changelog, change `STRIPE_API_VERSION`, and follow Stripe's [webhook versioning guide](https://docs.stripe.com/webhooks/versioning).

## 5. Secrets

The functions `billing` and `billing-webhook` are deployed by the Deploy database workflow. Set their secrets once (never in the app or in repository secrets):

```sh
supabase secrets set STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_... \
  BILLING_RETURN_URL=https://<your-site>/pro/done/
```

`BILLING_RETURN_URL` is the page people land on after paying or managing their plan; it sends them back to the app. The site serves it at `/pro/done/` and moves people who paid in Urdu to `/ur/pro/done/`. Redeploy the coach once so its daily replies follow the plan: `supabase functions deploy coach`.

## 6. In the admin

1. Plans and pricing: add the two prices (plan, provider `stripe`, the `price_...` id, amount and currency exactly as in Stripe). Adding a new price for a plan takes the old one off sale; people already on the old price keep it.
2. Check the limits (Free and Pro coach replies a day, Free chart history, trial days).
3. Turn on the paywall when you are ready to sell. Turning it off again gives everyone the Pro limits at once; paying people keep their plans.

## Testing

- Stripe test cards (for example `4242 4242 4242 4242`) give real Pro in the app but are marked as test and never counted as revenue.
- `stripe trigger invoice.payment_failed` and the dashboard's "Send test webhook" exercise the webhook; a repeated event is answered `duplicate` and changes nothing.
- Function logs show only codes (for example `billing_checkout_failed:StripeApiError`), never ids, names or amounts.

## Adding another payment provider

1. Add a folder next to `supabase/functions/_shared/billing/stripe/` that implements `PaymentProvider` (`provider.ts`) and returns core types only.
2. Register it in `supabase/functions/_shared/billing/providers.ts` behind its own secrets.
3. Point its webhooks at `/functions/v1/billing-webhook/<provider id>` and add its prices in the admin with that provider id.
