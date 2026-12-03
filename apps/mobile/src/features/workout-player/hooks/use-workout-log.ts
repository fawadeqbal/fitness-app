import type { LoggedSet } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import type { SessionWithSets, WorkoutSession } from '../api/workout-log-repository';
import { useSyncNow } from './use-sync';
import { workoutLogKeys } from './workout-log-keys';

export function useSession(sessionId: string) {
  const { workoutLog } = useRepositories();
  return useQuery({
    queryKey: workoutLogKeys.session(sessionId),
    queryFn: () => workoutLog.getSession(sessionId),
    networkMode: 'always',
  });
}

export function useSessionsSince(since: number) {
  const { workoutLog } = useRepositories();
  return useQuery({
    queryKey: workoutLogKeys.sessionsSince(since),
    queryFn: () => workoutLog.listSessionsSince(since),
    networkMode: 'always',
  });
}

export function useSetsSince(since: number) {
  const { workoutLog } = useRepositories();
  return useQuery({
    queryKey: workoutLogKeys.setsSince(since),
    queryFn: () => workoutLog.listSetsSince(since),
    networkMode: 'always',
  });
}

/** Optimistic: the cache updates before storage does, so a tap feels instant, with rollback on error. */
function useOptimisticSetMutation(
  apply: (sets: readonly LoggedSet[], set: LoggedSet) => readonly LoggedSet[],
  write: (set: LoggedSet) => Promise<void>,
) {
  const queryClient = useQueryClient();
  const syncNow = useSyncNow();
  return useMutation({
    mutationFn: write,
    onMutate: async (set: LoggedSet) => {
      const key = workoutLogKeys.session(set.sessionId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<SessionWithSets | null>(key);
      if (previous) queryClient.setQueryData(key, { ...previous, sets: apply(previous.sets, set) });
      return { previous };
    },
    onError: (_error, set, context) => {
      if (context?.previous)
        queryClient.setQueryData(workoutLogKeys.session(set.sessionId), context.previous);
    },
    onSettled: (_data, _error, set) => {
      queryClient
        .invalidateQueries({ queryKey: workoutLogKeys.session(set.sessionId) })
        .catch(reportError);
      syncNow();
    },
  });
}

export function useSaveSet() {
  const { workoutLog } = useRepositories();
  return useOptimisticSetMutation(
    (sets, set) => [...sets.filter((s) => s.id !== set.id), set],
    (set) => workoutLog.saveSet(set),
  );
}

export function useRemoveSet() {
  const { workoutLog } = useRepositories();
  return useOptimisticSetMutation(
    (sets, set) => sets.filter((s) => s.id !== set.id),
    (set) => workoutLog.removeSet(set),
  );
}

export function useSaveSession() {
  const { workoutLog } = useRepositories();
  const queryClient = useQueryClient();
  const syncNow = useSyncNow();
  return useMutation({
    mutationFn: (session: WorkoutSession) => workoutLog.saveSession(session),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: workoutLogKeys.all }).catch(reportError);
      syncNow();
    },
  });
}
