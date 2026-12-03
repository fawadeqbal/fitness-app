import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';

import { now } from '@/lib/clock';
import { subscribeToConnectivity } from '@/lib/network';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import { useConnectivityStore } from './connectivity-store';
import { workoutLogKeys } from './workout-log-keys';

/** Pushes the offline queue now and refreshes the pending count. Safe to call any time. */
export function useSyncNow() {
  const { workoutLog } = useRepositories();
  const queryClient = useQueryClient();
  return useCallback(() => {
    if (!useConnectivityStore.getState().isOnline) {
      queryClient.invalidateQueries({ queryKey: workoutLogKeys.pending() }).catch(reportError);
      return;
    }
    workoutLog
      .sync(now())
      .then(() => queryClient.invalidateQueries({ queryKey: workoutLogKeys.pending() }))
      .catch(reportError);
  }, [workoutLog, queryClient]);
}

/** Mounted once at the root: syncs whenever the device comes back online. */
export function useSyncEngine() {
  const syncNow = useSyncNow();
  const setOnline = useConnectivityStore((state) => state.setOnline);
  // Subscribing to an external system is what effects are for (not derived data or fetching).
  useEffect(
    () =>
      subscribeToConnectivity((isOnline) => {
        setOnline(isOnline);
        if (isOnline) syncNow();
      }),
    [setOnline, syncNow],
  );
}

export type SyncStatus =
  { kind: 'synced' } | { kind: 'pending'; count: number } | { kind: 'offline'; count: number };

/** Quiet sync indicator state (rulebook: never a blocking error). */
export function useSyncStatus(): SyncStatus {
  const { workoutLog } = useRepositories();
  const isOnline = useConnectivityStore((state) => state.isOnline);
  const { data: count = 0 } = useQuery({
    queryKey: workoutLogKeys.pending(),
    queryFn: () => workoutLog.pendingCount(),
    networkMode: 'always',
  });
  if (!isOnline) return { kind: 'offline', count };
  return count > 0 ? { kind: 'pending', count } : { kind: 'synced' };
}
