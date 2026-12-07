import {
  PLAN_STATES,
  PRO_PLANS,
  type BillingEventRecord,
  type BillingUpdate,
  type PlanState,
  type ProPlanId,
  type SubscriptionSnapshot,
} from '@fitness/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

/** What record_billing_event() did: see the migration. */
export type RecordOutcome = 'saved' | 'stale' | 'logged' | 'duplicate';

export interface SubscriptionSummary {
  readonly provider: string;
  readonly providerSubscriptionId: string;
  /** What it means now (subscription_state()). */
  readonly state: PlanState;
  /** Will charge again unless cancelled. */
  readonly isRenewing: boolean;
}

/** What a provider may look up while reading a webhook. */
export interface BillingLookups {
  /** The plan a provider price is for, on sale or not (old subscribers keep old prices). */
  planForPrice(provider: string, providerPriceId: string): Promise<ProPlanId | null>;
  userForCustomer(provider: string, customerId: string): Promise<string | null>;
}

export interface BillingStore extends BillingLookups {
  /** A person's subscriptions, the one that matters most first. */
  subscriptions(userId: string): Promise<SubscriptionSummary[]>;
  /** The provider price on sale for a plan; null when staff have not set one. */
  activePriceId(provider: string, planId: ProPlanId): Promise<string | null>;
  customerFor(userId: string, provider: string): Promise<string | null>;
  /** Keeps the first customer id stored for a person, if two requests race. */
  saveCustomer(userId: string, provider: string, customerId: string): Promise<void>;
  /** Trial days for people who never subscribed (plan_settings). */
  trialDays(): Promise<number>;
  record(update: BillingUpdate): Promise<RecordOutcome>;
}

const iso = (ms: number) => new Date(ms).toISOString();
const isoOrNull = (ms: number | null) => (ms === null ? null : iso(ms));

/** record_billing_event()'s p_event (snake_case, ISO times). */
export const toEventJson = (event: BillingEventRecord) => ({
  id: event.id,
  provider: event.provider,
  type: event.type,
  kind: event.kind,
  user_id: event.userId,
  provider_subscription_id: event.providerSubscriptionId,
  plan_id: event.planId,
  amount: event.amount,
  currency: event.currency,
  country_code: event.countryCode,
  is_test: event.isTest,
  occurred_at: iso(event.occurredAt),
});

/** record_billing_event()'s p_subscription. */
export const toSubscriptionJson = (snapshot: SubscriptionSnapshot) => ({
  provider: snapshot.provider,
  provider_subscription_id: snapshot.providerSubscriptionId,
  plan_id: snapshot.planId,
  status: snapshot.status,
  will_renew: snapshot.willRenew,
  started_at: iso(snapshot.startedAt),
  period_ends_at: iso(snapshot.periodEndsAt),
  grace_ends_at: isoOrNull(snapshot.graceEndsAt),
  next_plan_id: snapshot.nextPlanId,
  next_change_at: isoOrNull(snapshot.nextChangeAt),
  is_test: snapshot.isTest,
  event_at: iso(snapshot.eventAt),
});

const summaryRowSchema = z.object({
  provider: z.string(),
  provider_subscription_id: z.string(),
  state: z.enum(PLAN_STATES),
  is_renewing: z.boolean(),
});
const outcomeSchema = z.enum(['saved', 'stale', 'logged', 'duplicate']);
const planRowSchema = z.object({ plan_id: z.enum(PRO_PLANS) });

const raise = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

/**
 * Supabase-backed store. Uses the service-role client: subscriptions, customers and events
 * have no policies at all, so only the billing functions read or write them.
 */
export function createSupabaseBillingStore(admin: SupabaseClient): BillingStore {
  return {
    async subscriptions(userId) {
      const { data, error } = await admin.rpc('billing_subscriptions', { target_user_id: userId });
      raise(error);
      return z
        .array(summaryRowSchema)
        .parse(data ?? [])
        .map((row) => ({
          provider: row.provider,
          providerSubscriptionId: row.provider_subscription_id,
          state: row.state,
          isRenewing: row.is_renewing,
        }));
    },
    async activePriceId(provider, planId) {
      const { data, error } = await admin
        .from('billing_prices')
        .select('provider_price_id')
        .eq('provider', provider)
        .eq('plan_id', planId)
        .eq('is_active', true)
        .maybeSingle();
      raise(error);
      return data
        ? z.object({ provider_price_id: z.string() }).parse(data).provider_price_id
        : null;
    },
    async planForPrice(provider, providerPriceId) {
      const { data, error } = await admin
        .from('billing_prices')
        .select('plan_id')
        .eq('provider', provider)
        .eq('provider_price_id', providerPriceId)
        .maybeSingle();
      raise(error);
      return data ? planRowSchema.parse(data).plan_id : null;
    },
    async customerFor(userId, provider) {
      const { data, error } = await admin
        .from('billing_customers')
        .select('customer_id')
        .eq('user_id', userId)
        .eq('provider', provider)
        .maybeSingle();
      raise(error);
      return data ? z.object({ customer_id: z.string() }).parse(data).customer_id : null;
    },
    async saveCustomer(userId, provider, customerId) {
      const { error } = await admin
        .from('billing_customers')
        .upsert(
          { user_id: userId, provider, customer_id: customerId },
          { onConflict: 'user_id,provider', ignoreDuplicates: true },
        );
      raise(error);
    },
    async userForCustomer(provider, customerId) {
      const { data, error } = await admin
        .from('billing_customers')
        .select('user_id')
        .eq('provider', provider)
        .eq('customer_id', customerId)
        .maybeSingle();
      raise(error);
      return data ? z.object({ user_id: z.uuid() }).parse(data).user_id : null;
    },
    async trialDays() {
      const { data, error } = await admin.from('plan_settings').select('trial_days').single();
      raise(error);
      return z.object({ trial_days: z.number().int().min(0) }).parse(data).trial_days;
    },
    async record(update) {
      const { data, error } = await admin.rpc('record_billing_event', {
        p_event: toEventJson(update.event),
        p_subscription: update.subscription ? toSubscriptionJson(update.subscription) : null,
      });
      raise(error);
      return outcomeSchema.parse(data);
    },
  };
}
