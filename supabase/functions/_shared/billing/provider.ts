// The payment provider seam (ADR-008). Stripe is the first provider; Google Play, Safepay,
// JazzCash or a merchant of record plug in by implementing PaymentProvider and adding one line
// to providers.ts. Providers return core billing types only, so the database, the admin and
// the app never change when a provider is added.
import type { BillingUpdate, ProPlanId, SubscriptionSnapshot } from '@fitness/core';

/** The app's languages; each provider maps them to what its hosted pages support. */
export type BillingLocale = 'en' | 'ur';

export interface CheckoutInput {
  readonly userId: string;
  /** The person's customer id with this provider (created once, then stored). */
  readonly customerId: string;
  readonly planId: ProPlanId;
  /** The provider's price for the plan (billing_prices). */
  readonly providerPriceId: string;
  /** Free days before the first payment; 0 = no trial. */
  readonly trialDays: number;
  readonly locale: BillingLocale;
  /** Where the provider sends the person after paying, or after giving up. */
  readonly successUrl: string;
  readonly cancelUrl: string;
}

export interface ManageInput {
  readonly customerId: string;
  readonly returnUrl: string;
  readonly locale: BillingLocale;
}

export interface WebhookInput {
  readonly headers: Headers;
  /** The body exactly as received: signatures are over these bytes. */
  readonly rawBody: string;
}

export interface PaymentProvider {
  /** Matches billing_prices.provider and subscriptions.provider, e.g. 'stripe'. */
  readonly id: string;
  /** The person's customer record with the provider. Called once; the id is stored. */
  createCustomer(userId: string): Promise<string>;
  /** A hosted page where the person pays for a new plan. */
  createCheckout(input: CheckoutInput): Promise<string>;
  /** A hosted page where the person changes plan or card, or cancels. */
  createManageLink(input: ManageInput): Promise<string>;
  /**
   * Stops a subscription now (account deletion) and returns its new state. Left out by
   * providers where only the store can cancel (app stores): the app sends people there.
   */
  readonly cancelNow?: (providerSubscriptionId: string) => Promise<SubscriptionSnapshot>;
  /**
   * Checks the webhook came from the provider and says what it means; null for events that
   * change nothing here. Throws WebhookSignatureError when the signature is missing or wrong.
   */
  parseWebhook(input: WebhookInput): Promise<BillingUpdate | null>;
}

export class WebhookSignatureError extends Error {
  constructor() {
    super('invalid webhook signature');
    this.name = 'WebhookSignatureError';
  }
}
