import type { PlanSettingsPatch } from '@fitness/api';
import type { AppError, PlanPrice, PlanSettings } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

export const plansKeys = {
  all: ['plans'] as const,
  settings: () => [...plansKeys.all, 'settings'] as const,
  prices: () => [...plansKeys.all, 'prices'] as const,
};

export function usePlanSettings() {
  const { plans } = useServices();
  return useQuery<PlanSettings, AppError>({
    queryKey: plansKeys.settings(),
    queryFn: () => attempt(() => plans.settings()),
  });
}

export function usePrices() {
  const { plans } = useServices();
  return useQuery<readonly PlanPrice[], AppError>({
    queryKey: plansKeys.prices(),
    queryFn: () => attempt(() => plans.prices()),
  });
}

/** After any change: refetch plans and prices, and the overview's activity list. */
function useInvalidatePlans() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      predicate: (q) => ['plans', 'overview'].includes(String(q.queryKey[0])),
    });
}

export function useSavePlanSettings() {
  const { plans } = useServices();
  const queryClient = useQueryClient();
  const invalidate = useInvalidatePlans();
  return useMutation<PlanSettings, AppError, PlanSettingsPatch>({
    mutationFn: (patch) => attempt(() => plans.saveSettings(patch)),
    onSuccess: (saved) => queryClient.setQueryData(plansKeys.settings(), saved),
    onSettled: invalidate,
  });
}

export function useAddPrice() {
  const { plans } = useServices();
  const invalidate = useInvalidatePlans();
  return useMutation<PlanPrice, AppError, Omit<PlanPrice, 'id'>>({
    mutationFn: (price) => attempt(() => plans.addPrice(price)),
    onSettled: invalidate,
  });
}

export function useSetPriceOnSale() {
  const { plans } = useServices();
  const invalidate = useInvalidatePlans();
  return useMutation<undefined, AppError, { priceId: string; isOnSale: boolean }>({
    mutationFn: ({ priceId, isOnSale }) =>
      attempt(async () => {
        await plans.setPriceOnSale(priceId, isOnSale);
        return undefined;
      }),
    onSettled: invalidate,
  });
}
