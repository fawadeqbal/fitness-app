import { OPEN_PLAN, type MyPlan, type ProPlanId } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { onAppForeground } from '@/lib/app-foreground';
import { openInBrowser } from '@/lib/browser';
import { useRepositories } from '@/providers/repositories';

import { PAYMENT_PROVIDER } from '../api/pro-repository';
import { proKeys } from './pro-keys';

const MS_PER_MINUTE = 60_000;
/** A plan read this recently is reused by the next screen that needs it. */
const PLAN_FRESH_MS = 5 * MS_PER_MINUTE;

/** What the server decided this person may use, and their subscription or gift. */
export function useMyPlan() {
  const { pro } = useRepositories();
  return useQuery({
    queryKey: proKeys.plan(),
    queryFn: () => pro.myPlan(),
    staleTime: PLAN_FRESH_MS,
  });
}

/**
 * The plan for screens that only need its limits. Until the server answers, or when it can't,
 * nothing is locked: the server still enforces the limit that costs money (coach replies).
 */
export function useEntitlements(): MyPlan {
  return useMyPlan().data ?? OPEN_PLAN;
}

/** Prices on sale and what Free and Pro get; only fetched where Pro is offered. */
export function useProOffer(isEnabled: boolean) {
  const { pro } = useRepositories();
  return useQuery({ queryKey: proKeys.offer(), queryFn: () => pro.offer(), enabled: isEnabled });
}

/** Opens the provider's payment page for a plan in the browser. */
export function useCheckout() {
  const { pro } = useRepositories();
  const { i18n } = useTranslation();
  return useMutation({
    mutationFn: async (planId: ProPlanId) => {
      const locale = i18n.language as Locale;
      await openInBrowser(await pro.checkoutUrl({ planId, provider: PAYMENT_PROVIDER, locale }));
    },
  });
}

/** Opens the provider's page to change plan, update the card or cancel. */
export function useManagePlan() {
  const { pro } = useRepositories();
  const { i18n } = useTranslation();
  return useMutation({
    mutationFn: async () => openInBrowser(await pro.manageUrl(i18n.language as Locale)),
  });
}

/** Reads the plan again whenever the app comes back to the front, e.g. from a payment page. */
export function usePlanRefreshOnReturn() {
  const queryClient = useQueryClient();
  useEffect(
    () => onAppForeground(() => void queryClient.invalidateQueries({ queryKey: proKeys.all })),
    [queryClient],
  );
}
