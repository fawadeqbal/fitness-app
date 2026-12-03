import type { AuditEntry, DashboardStats } from '@fitness/api';
import type { AppError } from '@fitness/core';
import { useQuery } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

export const CHART_DAYS = 14;
const ACTIVITY_LIMIT = 8;

export const overviewKeys = {
  all: ['overview'] as const,
  stats: (days: number) => [...overviewKeys.all, 'stats', days] as const,
  activity: () => [...overviewKeys.all, 'activity'] as const,
};

export function useDashboardStats() {
  const { stats, clock } = useServices();
  return useQuery<DashboardStats, AppError>({
    queryKey: overviewKeys.stats(CHART_DAYS),
    queryFn: () => attempt(() => stats.dashboard(clock(), CHART_DAYS)),
  });
}

export function useRecentActivity() {
  const { stats } = useServices();
  return useQuery<readonly AuditEntry[], AppError>({
    queryKey: overviewKeys.activity(),
    queryFn: () => attempt(() => stats.recentActivity(ACTIVITY_LIMIT)),
  });
}
