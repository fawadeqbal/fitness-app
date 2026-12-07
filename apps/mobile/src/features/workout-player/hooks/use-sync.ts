import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';

import { now } from '@/lib/clock';
import { isOnline, useIsOnline } from '@/lib/query-network';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import { workoutLogKeys } from './workout-log-keys';

/** Pushes every offline queue (workouts, meals, water, weight...) and refreshes the count. */
export function useSyncNow() {
  const { syncTargets } = useRepositories();
  const queryClient = useQueryClient();
  return useCallback(() => {
    const refreshCount = () =>
      queryClient.invalidateQueries({ queryKey: workoutLogKeys.pending() }).catch(reportError);
    if (!isOnline()) {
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
  const isDeviceOnline = useIsOnline();
  // Each time the signal returns (and once at start), push queues and pull rows: syncing with a
  // server is an external system, which is what effects are for.
  useEffect(() => {
    if (!isDeviceOnline) return;
    syncNow();
    Promise.all(syncTargets.map((target) => target.pull?.()))
      // Screens showing data refresh with the pulled rows; a failed one keeps its retry.
      .then(() =>
        queryClient.invalidateQueries({ predicate: (query) => query.state.status === 'success' }),
      )
      .catch(reportError);
  }, [isDeviceOnline, syncNow, syncTargets, queryClient]);
}

export type SyncStatus =
  { kind: 'synced' } | { kind: 'pending'; count: number } | { kind: 'offline'; count: number };

/** Quiet sync indicator state (rulebook: never a blocking error). */
export function useSyncStatus(): SyncStatus {
  const { syncTargets } = useRepositories();
  const isDeviceOnline = useIsOnline();
  const { data: count = 0 } = useQuery({
    queryKey: workoutLogKeys.pending(),
    queryFn: () => syncTargets.reduce((sum, target) => sum + target.pendingCount(), 0),
    networkMode: 'always',
  });
  if (!isDeviceOnline) return { kind: 'offline', count };
  return count > 0 ? { kind: 'pending', count } : { kind: 'synced' };
}
