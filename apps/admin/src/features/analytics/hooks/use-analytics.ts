import type { AdminAnalytics } from '@fitness/api';
import type { AppError } from '@fitness/core';
import { useQuery } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

export const COHORT_WEEKS = 6;

export const analyticsKeys = {
  all: ['analytics'] as const,
  summary: (weeks: number) => [...analyticsKeys.all, 'summary', weeks] as const,
};

export function useAnalytics() {
  const { analytics, clock } = useServices();
  return useQuery<AdminAnalytics, AppError>({
    queryKey: analyticsKeys.summary(COHORT_WEEKS),
    queryFn: () => attempt(() => analytics.load(clock(), COHORT_WEEKS)),
  });
}
