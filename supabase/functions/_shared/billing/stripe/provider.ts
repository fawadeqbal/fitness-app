// Stripe as a PaymentProvider: Checkout for new plans, the customer portal for changes and
// cancelling (set up in the Stripe dashboard, docs/PAYMENTS.md), webhooks for everything else.
import type { BillingLookups } from '../store.ts';
import { WebhookSignatureError, type PaymentProvider } from '../provider.ts';
import { StripeApiError, stripePath, type StripeClient } from './client.ts';
import { nextPhase, priceOf, STRIPE, stripeLocale, toSnapshot } from './mapping.ts';
import {
  stripeChargeSchema,
  stripeCreatedSchema,
  stripeEventSchema,
  stripeSubscriptionSchema,
  stripeUrlSchema,
  type StripeSubscription,
} from './objects.ts';
import { verifyStripeSignature } from './signature.ts';
import { toBillingUpdate, type CurrentSubscription } from './webhook.ts';

export interface StripeProviderOptions {
  readonly client: StripeClient;
  /** The webhook endpoint's signing secret (whsec_...); empty refuses every webhook. */
  readonly webhookSecret: string;
  readonly lookups: BillingLookups;
  readonly now: () => number;
}

const NOT_FOUND = 404;
const ENDED: readonly StripeSubscription['status'][] = ['canceled', 'incomplete_expired'];

export function createStripeProvider(options: StripeProviderOptions): PaymentProvider {
  const { client, lookups, now } = options;
  const subscriptionPath = (id: string) => stripePath('/v1/subscriptions', id);

  async function current(sub: StripeSubscription): Promise<CurrentSubscription> {
    const at = now();
    const price = priceOf(sub);
    const planId = price ? await lookups.planForPrice(STRIPE, price) : null;
    const next = nextPhase(sub, at);
    const nextPlanId = next ? await lookups.planForPrice(STRIPE, next.priceId) : null;
    const isChange = nextPlanId !== null && nextPlanId !== planId;
    return {
      snapshot: toSnapshot(
        sub,
        {
          planId,
          nextPlanId: isChange ? nextPlanId : null,
          nextChangeAt: isChange && next ? next.startsAt : null,
        },
        at,
      ),
      customerId: sub.customer,
      metadataUserId: sub.metadata?.user_id ?? null,
    };
  }

  async function readSubscription(id: string): Promise<CurrentSubscription | null> {
    try {
      const raw = await client.get(subscriptionPath(id), { expand: ['schedule'] });
      return await current(stripeSubscriptionSchema.parse(raw));
    } catch (error) {
      if (error instanceof StripeApiError && error.status === NOT_FOUND) return null;
      throw error;
    }
  }

  return {
    id: STRIPE,

    async createCustomer(userId) {
      // Same key, same customer: two checkouts at once never make two customers.
      const raw = await client.post(
        '/v1/customers',
        { metadata: { user_id: userId } },
        `customer-${userId}`,
      );
      return stripeCreatedSchema.parse(raw).id;
    },

    async createCheckout(input) {
      const raw = await client.post('/v1/checkout/sessions', {
        mode: 'subscription',
        customer: input.customerId,
        client_reference_id: input.userId,
        line_items: [{ price: input.providerPriceId, quantity: 1 }],
        subscription_data: {
          metadata: { user_id: input.userId, plan_id: input.planId },
          trial_period_days: input.trialDays > 0 ? input.trialDays : undefined,
        },
        metadata: { user_id: input.userId },
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        locale: stripeLocale(input.locale),
        origin_context: 'mobile_app',
      });
      return stripeUrlSchema.parse(raw).url;
    },

    async createManageLink(input) {
      const raw = await client.post('/v1/billing_portal/sessions', {
        customer: input.customerId,
        return_url: input.returnUrl,
        locale: stripeLocale(input.locale),
      });
      return stripeUrlSchema.parse(raw).url;
    },

    async cancelNow(subscriptionId) {
      const existing = await readSubscription(subscriptionId);
      if (!existing) throw new Error('subscription not found at Stripe');
      // Asking twice (a retried account deletion) must not fail: it is already over.
      if (existing.snapshot.status === 'expired') return existing.snapshot;
      const raw = await client.del(subscriptionPath(subscriptionId));
      const parsed = stripeSubscriptionSchema.parse(raw);
      if (!ENDED.includes(parsed.status)) throw new Error('Stripe did not cancel the subscription');
      return (await current(parsed)).snapshot;
    },

    async parseWebhook({ headers, rawBody }) {
      const signature = headers.get('stripe-signature');
      if (!(await verifyStripeSignature(rawBody, signature, options.webhookSecret, now()))) {
        throw new WebhookSignatureError();
      }
      const event = stripeEventSchema.parse(JSON.parse(rawBody));
      return toBillingUpdate(event, {
        readSubscription,
        chargeCustomer: async (chargeId) =>
          stripeChargeSchema.parse(await client.get(stripePath('/v1/charges', chargeId))).customer,
        lookups,
      });
    },
  };
}
