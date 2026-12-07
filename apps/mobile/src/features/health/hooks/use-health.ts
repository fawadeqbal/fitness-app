import { HEALTH_METRICS, healthWindows, toHealthDay, type HealthMetric } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

export const healthKeys = {
  all: ['health'] as const,
  access: () => [...healthKeys.all, 'access'] as const,
  day: (dayStart: number, metrics: readonly HealthMetric[]) =>
    [...healthKeys.all, 'day', dayStart, metrics.join(',')] as const,
};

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
