import {
  parseAdminUserPlan,
  parseGiftId,
  parseSubscriberPage,
  parseSubscriptionStats,
  type AdminUserPlan,
  type SubscriberFilter,
  type SubscriberPage,
  type SubscriptionStats,
} from '@fitness/api';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

export interface SubscriberQuery {
  filter: SubscriberFilter;
  search: string;
  page: number;
  pageSize: number;
}

/** Who has Pro and why. Every call is an admin_* function: Postgres refuses non-admins. */
export interface SubscriptionsRepository {
  /** Counts and the last 30 days of revenue, as of `asOfMs`. */
  stats(asOfMs: number): Promise<SubscriptionStats>;
  list(query: SubscriberQuery): Promise<SubscriberPage>;
  /** One person's subscriptions, gifts and billing history. */
  personPlan(userId: string): Promise<AdminUserPlan>;
  /** Gives Pro for `days` days (after any running gift); returns the new gift's id. */
  giftPro(userId: string, days: number, reason: string): Promise<string>;
  /** Ends a gift now, or undoes that. */
  setGiftEnded(giftId: string, isEnded: boolean): Promise<void>;
}

export function createSupabaseSubscriptionsRepository(
  client: AdminSupabaseClient,
): SubscriptionsRepository {
  return {
    async stats(asOfMs) {
      const { data, error } = await client.rpc('admin_subscription_stats', {
        as_of: new Date(asOfMs).toISOString(),
      });
      if (error) throw toAppError(error);
      return parseSubscriptionStats(data);
    },
    async list({ filter, search, page, pageSize }) {
      const { data, error } = await client.rpc('admin_list_subscribers', {
        status_filter: filter,
        search,
        page_size: pageSize,
        page_offset: page * pageSize,
      });
      if (error) throw toAppError(error);
      return parseSubscriberPage(data);
    },
    async personPlan(userId) {
      const { data, error } = await client.rpc('admin_user_plan', { target_user_id: userId });
      if (error) throw toAppError(error);
      return parseAdminUserPlan(data);
    },
    async giftPro(userId, days, reason) {
      const { data, error } = await client.rpc('admin_gift_pro', {
        target_user_id: userId,
        days,
        reason,
      });
      if (error) throw toAppError(error);
      return parseGiftId(data);
    },
    async setGiftEnded(giftId, isEnded) {
      const { error } = await client.rpc('admin_set_gift_ended', {
        grant_id: giftId,
        is_ended: isEnded,
      });
      if (error) throw toAppError(error);
    },
  };
}
