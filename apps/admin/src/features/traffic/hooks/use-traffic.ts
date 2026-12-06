import type { AdminTraffic } from '@fitness/api';
import type { AppError } from '@fitness/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

export const TRAFFIC_RANGES = [7, 30, 90] as const;
export type TrafficRange = (typeof TRAFFIC_RANGES)[number];
export const DEFAULT_TRAFFIC_RANGE: TrafficRange = 30;

export const trafficKeys = {
  all: ['traffic'] as const,
  summary: (days: number) => [...trafficKeys.all, 'summary', days] as const,
};

export function useTraffic(days: TrafficRange) {
  const { traffic, clock } = useServices();
  return useQuery<AdminTraffic, AppError>({
    queryKey: trafficKeys.summary(days),
    queryFn: () => attempt(() => traffic.load(clock(), days)),
    // Switching the period keeps the last numbers on screen until the new ones arrive.
    placeholderData: keepPreviousData,
  });
}
