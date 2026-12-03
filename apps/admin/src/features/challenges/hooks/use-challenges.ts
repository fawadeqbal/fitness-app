import type { AppError, ChallengeEntry } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

export const challengesKeys = {
  all: ['challenges'] as const,
  list: () => [...challengesKeys.all, 'list'] as const,
};

export function useChallenges() {
  const { challenges } = useServices();
  return useQuery<readonly ChallengeEntry[], AppError>({
    queryKey: challengesKeys.list(),
    queryFn: () => attempt(() => challenges.list()),
  });
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      predicate: (q) => ['challenges', 'overview'].includes(String(q.queryKey[0])),
    });
}

export function useSaveChallenge() {
  const { challenges } = useServices();
  const invalidate = useInvalidate();
  return useMutation<ChallengeEntry, AppError, { challenge: ChallengeEntry; isNew: boolean }>({
    mutationFn: ({ challenge, isNew }) =>
      attempt(() => (isNew ? challenges.create(challenge) : challenges.update(challenge))),
    onSettled: invalidate,
  });
}

/** Optimistic delete; undo re-creates the row with the same id. */
export function useDeleteChallenge() {
  const { challenges } = useServices();
  const queryClient = useQueryClient();
  const invalidate = useInvalidate();
  return useMutation<
    undefined,
    AppError,
    ChallengeEntry,
    { previous: readonly ChallengeEntry[] | undefined }
  >({
    mutationFn: (challenge) =>
      attempt(async () => {
        await challenges.remove(challenge.id);
        return undefined;
      }),
    onMutate: async (challenge) => {
      await queryClient.cancelQueries({ queryKey: challengesKeys.list() });
      const previous = queryClient.getQueryData<readonly ChallengeEntry[]>(challengesKeys.list());
      queryClient.setQueryData<readonly ChallengeEntry[]>(challengesKeys.list(), (rows) =>
        rows?.filter((row) => row.id !== challenge.id),
      );
      return { previous };
    },
    onError: (_error, _challenge, context) =>
      queryClient.setQueryData(challengesKeys.list(), context?.previous),
    onSettled: invalidate,
  });
}
