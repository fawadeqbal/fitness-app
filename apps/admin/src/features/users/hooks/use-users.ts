import type { AdminUserPage } from '@fitness/api';
import type { AppError } from '@fitness/core';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

import type { UserPageQuery } from '../api/users-repository';

export const USERS_PAGE_SIZE = 25;

export const usersKeys = {
  all: ['users'] as const,
  page: (query: UserPageQuery) => [...usersKeys.all, 'page', query] as const,
};

export function useUserPage(query: UserPageQuery) {
  const { users } = useServices();
  return useQuery<AdminUserPage, AppError>({
    queryKey: usersKeys.page(query),
    queryFn: () => attempt(() => users.list(query)),
    placeholderData: keepPreviousData,
  });
}

/** After any change to a user: refresh the list and the overview counts. */
function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      predicate: (q) => ['users', 'overview'].includes(String(q.queryKey[0])),
    });
}

export function useSetSuspended() {
  const { users } = useServices();
  const invalidate = useInvalidateUsers();
  return useMutation<undefined, AppError, { userId: string; isSuspended: boolean; reason: string }>(
    {
      mutationFn: ({ userId, isSuspended, reason }) =>
        attempt(async () => {
          await users.setSuspended(userId, isSuspended, reason);
          return undefined;
        }),
      onSettled: invalidate,
    },
  );
}

export function useSetAdmin() {
  const { users } = useServices();
  const invalidate = useInvalidateUsers();
  return useMutation<undefined, AppError, { userId: string; isAdmin: boolean }>({
    mutationFn: ({ userId, isAdmin }) =>
      attempt(async () => {
        await users.setAdmin(userId, isAdmin);
        return undefined;
      }),
    onSettled: invalidate,
  });
}

export function useDeleteUser() {
  const { users } = useServices();
  const invalidate = useInvalidateUsers();
  return useMutation<undefined, AppError, { userId: string }>({
    mutationFn: ({ userId }) =>
      attempt(async () => {
        await users.remove(userId);
        return undefined;
      }),
    onSettled: invalidate,
  });
}
