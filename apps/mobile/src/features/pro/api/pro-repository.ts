import type { MyPlan, PlanPrice, PlanSettings, ProPlanId } from '@fitness/core';
import type { Locale } from '@fitness/i18n';

/**
 * The provider this build sells through. Stripe takes payment on its own page in the browser;
 * a store build would sell through the store's provider instead (ADR-008).
 */
export const PAYMENT_PROVIDER = 'stripe';

/** What Pro costs and gives: the prices on sale and the Free and Pro limits. */
export interface ProOffer {
  readonly prices: readonly PlanPrice[];
  readonly settings: PlanSettings;
}

export interface CheckoutRequest {
  readonly planId: ProPlanId;
  readonly provider: string;
  readonly locale: Locale;
}

/** Every paid plan stopped, or one was bought in an app store and can only be cancelled there. */
export type CancelForDeletionResult = 'cancelled' | 'cancel_in_store';

/**
 * The person's plan and payments. The server decides what the plan gives (my_plan); payments
 * happen on the provider's own pages, so the app only asks the billing function for links.
 * Every method throws an AppError.
 */
export interface ProRepository {
  myPlan(): Promise<MyPlan>;
  offer(): Promise<ProOffer>;
  /** A payment page for a new plan. */
  checkoutUrl(request: CheckoutRequest): Promise<string>;
  /** The provider's page to change plan, update the card or cancel. */
  manageUrl(locale: Locale): Promise<string>;
  /** Stops every plan that would charge again, so the account can be deleted. */
  cancelForDeletion(): Promise<CancelForDeletionResult>;
}
