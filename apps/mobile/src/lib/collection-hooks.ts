import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';

import type { OfflineCollection } from './offline-collection';
import { reportError } from './report-error';

/**
 * Query and optimistic mutations for an offline collection (rulebook: server data lives in
 * TanStack Query; logs feel instant and roll back on error). Device reads work without signal.
 */
export function useCollectionQuery<T extends { id: string }, TSelected = readonly T[]>(
  queryKey: QueryKey,
  collection: OfflineCollection<T>,
  select?: (items: readonly T[]) => TSelected,
) {
  return useQuery({
    queryKey,
    queryFn: () => collection.list(),
    networkMode: 'always',
    ...(select ? { select } : {}),
  });
}

function useOptimisticMutation<T extends { id: string }, TVariables>(
  queryKey: QueryKey,
  write: (variables: TVariables) => Promise<void>,
  apply: (items: readonly T[], variables: TVariables) => readonly T[],
  onWritten: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: write,
    onMutate: async (variables: TVariables) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<readonly T[]>(queryKey);
      if (previous) queryClient.setQueryData(queryKey, apply(previous, variables));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey }).catch(reportError);
      onWritten();
    },
  });
}

export function useCollectionSave<T extends { id: string }>(
  queryKey: QueryKey,
  collection: OfflineCollection<T>,
  onWritten: () => void,
) {
  return useOptimisticMutation<T, T>(
    queryKey,
    (item) => collection.save(item),
    (items, item) => [...items.filter((existing) => existing.id !== item.id), item],
    onWritten,
  );
}

export function useCollectionRemove<T extends { id: string }>(
  queryKey: QueryKey,
  collection: OfflineCollection<T>,
  onWritten: () => void,
) {
  return useOptimisticMutation<T, string>(
    queryKey,
    (id) => collection.remove(id),
    (items, id) => items.filter((existing) => existing.id !== id),
    onWritten,
  );
}
