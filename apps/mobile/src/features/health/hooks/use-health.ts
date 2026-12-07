import {
  HEALTH_METRICS,
  MS_PER_DAY,
  historyDaysToRead,
  healthWindows,
  toHealthDay,
  toHealthHistory,
  type HealthMetric,
  type HistoryRange,
} from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

import { now } from '@/lib/clock';
import { lastDayStarts, startOfLocalDay } from '@/lib/day';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

export const healthKeys = {
  all: ['health'] as const,
  access: () => [...healthKeys.all, 'access'] as const,
  day: (dayStart: number, metrics: readonly HealthMetric[]) =>
    [...healthKeys.all, 'day', dayStart, metrics.join(',')] as const,
  history: (range: HistoryRange, dayStart: number, metrics: readonly HealthMetric[]) =>
    [...healthKeys.all, 'history', range, dayStart, metrics.join(',')] as const,
};

/** History changes slowly; re-read at most every few minutes (Health Connect has read quotas). */
const MS_PER_HOUR = 3_600_000;
const HISTORY_STALE_MS = 5 * 60_000;
/**
 * Today's numbers move while the person walks: re-read every minute while a screen shows them,
 * and on return to the app once older than half a minute (the app-wide focus refetch).
 */
const DAY_REFRESH_MS = 60_000;
const DAY_STALE_MS = 30_000;

/** Is Health Connect on this phone, and what has the person shared? Asks nothing. */
export function useHealthAccess() {
  const { health } = useRepositories();
  return useQuery({
    queryKey: healthKeys.access(),
    queryFn: async () => {
      const availability = await health.availability();
      const granted = availability === 'available' ? await health.grantedMetrics() : [];
      return { availability, granted };
    },
    // On-device only: no network needed.
    networkMode: 'always',
  });
}

/** Today's steps, last night's sleep and the latest weigh-in, for the metrics shared. */
export function useHealthDay(granted: readonly HealthMetric[]) {
  const { health } = useRepositories();
  const dayStart = startOfLocalDay(now());
  return useQuery({
    queryKey: healthKeys.day(dayStart, granted),
    queryFn: async () => toHealthDay(await health.readDay(healthWindows(dayStart, now()), granted)),
    enabled: granted.length > 0,
    staleTime: DAY_STALE_MS,
    refetchInterval: DAY_REFRESH_MS,
    networkMode: 'always',
  });
}

/**
 * Day-by-day history of every shared metric for the range, with the range before it for
 * comparison. Read on the phone only.
 */
export function useHealthHistory(range: HistoryRange, granted: readonly HealthMetric[]) {
  const { health } = useRepositories();
  const at = now();
  const dayStart = startOfLocalDay(at);
  return useQuery({
    queryKey: healthKeys.history(range, dayStart, granted),
    queryFn: async () => {
      const readAt = now();
      const dayStarts = lastDayStarts(historyDaysToRead(range), readAt);
      const window = { startMs: dayStarts[0] ?? dayStart, endMs: readAt };
      // Today's daily reading sits at midday, which may still be ahead: close the range at midnight.
      const endOfToday = startOfLocalDay(startOfLocalDay(readAt) + MS_PER_DAY + MS_PER_HOUR);
      const raw = await health.readHistory(window, granted);
      return toHealthHistory(raw, dayStarts, endOfToday, range);
    },
    enabled: granted.length > 0,
    staleTime: HISTORY_STALE_MS,
    refetchInterval: HISTORY_STALE_MS,
    networkMode: 'always',
  });
}

/**
 * Shows Health Connect's permission screen. Called only from the Connect button, after the card
 * has said what is read and why (consent before health data).
 */
export function useConnectHealth() {
  const { health } = useRepositories();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => health.requestAccess(HEALTH_METRICS),
    onSuccess: (granted) =>
      queryClient.setQueryData(healthKeys.access(), { availability: 'available', granted }),
    onError: reportError,
  });
}

/** Health Connect's own screen, to change or remove access. Re-reads when the app is back. */
export function useManageHealth() {
  const { health } = useRepositories();
  const queryClient = useQueryClient();
  return () => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status !== 'active') return;
      subscription.remove();
      queryClient.invalidateQueries({ queryKey: healthKeys.all }).catch(reportError);
    });
    health.openSettings();
  };
}
