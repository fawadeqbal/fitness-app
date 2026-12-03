import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';

import { now } from '@/lib/clock';
import { subscribeToConnectivity } from '@/lib/network';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import { useConnectivityStore } from './connectivity-store';
import { workoutLogKeys } from './workout-log-keys';

/** Pushes every offline queue (workouts, meals, water, weight...) and refreshes the count. */
export function useSyncNow() {
  const { syncTargets } = useRepositories();
  const queryClient = useQueryClient();
  return useCallback(() => {
    const refreshCount = () =>
      queryClient.invalidateQueries({ queryKey: workoutLogKeys.pending() }).catch(reportError);
    if (!useConnectivityStore.getState().isOnline) {
      refreshCount();
      return;
    }
    const at = now();
    Promise.all(syncTargets.map((target) => target.sync(at)))
      .then(refreshCount)
      .catch(reportError);
  }, [syncTargets, queryClient]);
}

/**
 * Mounted once at the root: downloads rows a new device has not seen, then syncs whenever the
 * device comes back online.
 */
export function useSyncEngine() {
  const { syncTargets } = useRepositories();
  const queryClient = useQueryClient();
  const syncNow = useSyncNow();
  const setOnline = useConnectivityStore((state) => state.setOnline);
  // Subscribing to an external system is what effects are for (not derived data or fetching).
  useEffect(
    () =>
      subscribeToConnectivity((isOnline) => {
        setOnline(isOnline);
        if (!isOnline) return;
        syncNow();
        Promise.all(syncTargets.map((target) => target.pull?.()))
          .then(() => queryClient.invalidateQueries())
          .catch(reportError);
      }),
    [setOnline, syncNow, syncTargets, queryClient],
  );
}

export type SyncStatus =
  { kind: 'synced' } | { kind: 'pending'; count: number } | { kind: 'offline'; count: number };

/** Quiet sync indicator state (rulebook: never a blocking error). */
export function useSyncStatus(): SyncStatus {
  const { syncTargets } = useRepositories();
  const isOnline = useConnectivityStore((state) => state.isOnline);
  const { data: count = 0 } = useQuery({
    queryKey: workoutLogKeys.pending(),
    queryFn: () => syncTargets.reduce((sum, target) => sum + target.pendingCount(), 0),
    networkMode: 'always',
  });
  if (!isOnline) return { kind: 'offline', count };
  return count > 0 ? { kind: 'pending', count } : { kind: 'synced' };
}
