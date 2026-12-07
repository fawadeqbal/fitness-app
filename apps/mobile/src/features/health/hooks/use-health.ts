import {
  HEALTH_METRICS,
  LIVE_TODAY_METRICS,
  MS_PER_DAY,
  historyDaysToRead,
  healthWindows,
  liveTotals,
  toHealthHistory,
  toHealthToday,
  withLiveToday,
  type HealthMetric,
  type HealthToday,
  type HistoryRange,
  type RawHealthHistory,
} from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { AppState } from 'react-native';

import { now } from '@/lib/clock';
import { lastDayStarts, startOfLocalDay } from '@/lib/day';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

export const healthKeys = {
  all: ['health'] as const,
  access: () => [...healthKeys.all, 'access'] as const,
  today: (dayStart: number, metrics: readonly HealthMetric[]) =>
    [...healthKeys.all, 'today', dayStart, metrics.join(',')] as const,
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
/**
 * Health Connect is read on the phone, not over the network: a failed read rarely succeeds on
 * the second backoff, so one quick retry, then the error with its Try again button.
 */
const LOCAL_READ_RETRIES = 1;
const LOCAL_RETRY_DELAY_MS = 300;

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

/** The metrics read by the day read (the rest of today comes from the shared live read). */
const DAY_READ_METRICS: readonly HealthMetric[] = ['sleep', 'weight'];

interface TodayRead {
  /** Today's live readings, in the same shape as history, to merge into it. */
  live: RawHealthHistory;
  today: HealthToday;
}

/**
 * The one source for today: steps, distance, calories and exercise minutes (one live read,
 * the same Health Connect aggregate the history uses), last night's sleep and the latest
 * weigh-in. Today's tiles, the rings and Progress all read this query, so they always agree.
 */
export function useHealthToday(granted: readonly HealthMetric[]) {
  const { health } = useRepositories();
  const dayStart = startOfLocalDay(now());
  return useQuery({
    queryKey: healthKeys.today(dayStart, granted),
    queryFn: async (): Promise<TodayRead> => {
      const at = now();
      const liveMetrics = LIVE_TODAY_METRICS.filter((metric) => granted.includes(metric));
      const dayMetrics = DAY_READ_METRICS.filter((metric) => granted.includes(metric));
      const [live, day] = await Promise.all([
        liveMetrics.length > 0
          ? health.readHistory({ startMs: dayStart, endMs: at }, liveMetrics)
          : ({} satisfies RawHealthHistory),
        health.readDay(healthWindows(dayStart, at), dayMetrics),
      ]);
      return { live, today: toHealthToday(liveTotals(live), day) };
    },
    enabled: granted.length > 0,
    staleTime: DAY_STALE_MS,
    retry: LOCAL_READ_RETRIES,
    retryDelay: LOCAL_RETRY_DELAY_MS,
    refetchInterval: DAY_REFRESH_MS,
    networkMode: 'always',
  });
}

const NO_TOTALS: HealthToday['totals'] = {};

/** Today's running totals from Health Connect for other features (the Move ring); {} if none. */
export function useHealthTotalsToday(): HealthToday['totals'] {
  const access = useHealthAccess();
  const granted = access.data?.availability === 'available' ? access.data.granted : [];
  return useHealthToday(granted).data?.today.totals ?? NO_TOTALS;
}

interface HistoryRead {
  raw: RawHealthHistory;
  dayStarts: number[];
  todayStart: number;
  endOfToday: number;
}

/**
 * Day-by-day history of every shared metric for the range, with the range before it for
 * comparison. Read on the phone only. Today's running totals come from useHealthToday, so a
 * history read a few minutes ago never shows a different number from the Today screen.
 */
export function useHealthHistory(range: HistoryRange, granted: readonly HealthMetric[]) {
  const { health } = useRepositories();
  const dayStart = startOfLocalDay(now());
  const live = useHealthToday(granted).data?.live;
  const select = useCallback(
    ({ raw, dayStarts, todayStart, endOfToday }: HistoryRead) =>
      toHealthHistory(
        live ? withLiveToday(raw, live, todayStart) : raw,
        dayStarts,
        endOfToday,
        range,
      ),
    [live, range],
  );
  return useQuery({
    queryKey: healthKeys.history(range, dayStart, granted),
    queryFn: async (): Promise<HistoryRead> => {
      const readAt = now();
      const todayStart = startOfLocalDay(readAt);
      const dayStarts = lastDayStarts(historyDaysToRead(range), readAt);
      const window = { startMs: dayStarts[0] ?? todayStart, endMs: readAt };
      // Today's daily reading sits at midday, which may still be ahead: close the range at midnight.
      const endOfToday = startOfLocalDay(todayStart + MS_PER_DAY + MS_PER_HOUR);
      const raw = await health.readHistory(window, granted);
      return { raw, dayStarts, todayStart, endOfToday };
    },
    select,
    enabled: granted.length > 0,
    staleTime: HISTORY_STALE_MS,
    retry: LOCAL_READ_RETRIES,
    retryDelay: LOCAL_RETRY_DELAY_MS,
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
