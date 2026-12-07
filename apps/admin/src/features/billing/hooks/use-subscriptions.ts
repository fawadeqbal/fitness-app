import type { AdminUserPlan, SubscriberPage, SubscriptionStats } from '@fitness/api';
import type { AppError } from '@fitness/core';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

import type { SubscriberQuery } from '../api/subscriptions-repository';

export const SUBSCRIBERS_PAGE_SIZE = 25;

export const subscriptionsKeys = {
  all: ['subscriptions'] as const,
  stats: () => [...subscriptionsKeys.all, 'stats'] as const,
  page: (query: SubscriberQuery) => [...subscriptionsKeys.all, 'page', query] as const,
  person: (userId: string) => [...subscriptionsKeys.all, 'person', userId] as const,
};

export function useSubscriptionStats() {
  const { subscriptions, clock } = useServices();
  return useQuery<SubscriptionStats, AppError>({
    queryKey: subscriptionsKeys.stats(),
    queryFn: () => attempt(() => subscriptions.stats(clock())),
  });
}

export function useSubscriberPage(query: SubscriberQuery) {
  const { subscriptions } = useServices();
  return useQuery<SubscriberPage, AppError>({
    queryKey: subscriptionsKeys.page(query),
    queryFn: () => attempt(() => subscriptions.list(query)),
    placeholderData: keepPreviousData,
  });
}

export function usePersonPlan(userId: string) {
  const { subscriptions } = useServices();
  return useQuery<AdminUserPlan, AppError>({
    queryKey: subscriptionsKeys.person(userId),
    queryFn: () => attempt(() => subscriptions.personPlan(userId)),
  });
}

/** After a gift changes: the person's plan, the lists and counts, and the overview's activity. */
function useInvalidateSubscriptions() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      predicate: (q) => ['subscriptions', 'overview'].includes(String(q.queryKey[0])),
    });
}

export function useGiftPro() {
  const { subscriptions } = useServices();
  const invalidate = useInvalidateSubscriptions();
  return useMutation<string, AppError, { userId: string; days: number; reason: string }>({
    mutationFn: ({ userId, days, reason }) =>
      attempt(() => subscriptions.giftPro(userId, days, reason)),
    onSettled: invalidate,
  });
}

export function useSetGiftEnded() {
  const { subscriptions } = useServices();
  const invalidate = useInvalidateSubscriptions();
  return useMutation<undefined, AppError, { giftId: string; isEnded: boolean }>({
    mutationFn: ({ giftId, isEnded }) =>
      attempt(async () => {
        await subscriptions.setGiftEnded(giftId, isEnded);
        return undefined;
      }),
    onSettled: invalidate,
  });
}
