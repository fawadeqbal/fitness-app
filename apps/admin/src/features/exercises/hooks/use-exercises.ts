import type { AppError, ExerciseEntry } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

export const exercisesKeys = {
  all: ['exercises'] as const,
  list: () => [...exercisesKeys.all, 'list'] as const,
};

export function useExercises() {
  const { exercises } = useServices();
  return useQuery<readonly ExerciseEntry[], AppError>({
    queryKey: exercisesKeys.list(),
    queryFn: () => attempt(() => exercises.list()),
  });
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      predicate: (q) => ['exercises', 'overview'].includes(String(q.queryKey[0])),
    });
}

export function useSaveExercise() {
  const { exercises } = useServices();
  const invalidate = useInvalidate();
  return useMutation<ExerciseEntry, AppError, { entry: ExerciseEntry; isNew: boolean }>({
    mutationFn: ({ entry, isNew }) =>
      attempt(() => (isNew ? exercises.create(entry) : exercises.update(entry))),
    onSettled: invalidate,
  });
}

/** Optimistic delete: the row leaves the list at once and comes back if the server says no. */
export function useDeleteExercise() {
  const { exercises } = useServices();
  const queryClient = useQueryClient();
  const invalidate = useInvalidate();
  return useMutation<
    undefined,
    AppError,
    ExerciseEntry,
    { previous: readonly ExerciseEntry[] | undefined }
  >({
    mutationFn: (entry) =>
      attempt(async () => {
        await exercises.remove(entry.id);
        return undefined;
      }),
    onMutate: async (entry) => {
      await queryClient.cancelQueries({ queryKey: exercisesKeys.list() });
      const previous = queryClient.getQueryData<readonly ExerciseEntry[]>(exercisesKeys.list());
      queryClient.setQueryData<readonly ExerciseEntry[]>(exercisesKeys.list(), (rows) =>
        rows?.filter((row) => row.id !== entry.id),
      );
      return { previous };
    },
    onError: (_error, _entry, context) =>
      queryClient.setQueryData(exercisesKeys.list(), context?.previous),
    onSettled: invalidate,
  });
}
