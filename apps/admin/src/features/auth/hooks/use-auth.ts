import type { AppError } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useServices } from '@/providers/services';
import { asAppError } from '@/lib/app-errors';
import { reportError } from '@/lib/report-error';

import { useSessionStore } from '../store/session-store';

export const authKeys = {
  all: ['auth'] as const,
  isAdmin: (userId: string) => [...authKeys.all, 'is-admin', userId] as const,
};

/** Mounted once at the root: loads the stored session, then follows sign-in and sign-out. */
export function useAuthListener() {
  const { auth } = useServices();
  const setUser = useSessionStore((state) => state.setUser);
  // Subscribing to the auth client is an external subscription, so it belongs in an effect.
  useEffect(() => {
    let isActive = true;
    auth
      .getUser()
      .then((user) => isActive && setUser(user))
      .catch((error: unknown) => {
        reportError(error);
        if (isActive) setUser(null);
      });
    const unsubscribe = auth.onChange(setUser);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [auth, setUser]);
}

export const useSession = () => useSessionStore((state) => state.session);

export function useIsAdmin(userId: string | null) {
  const { auth } = useServices();
  return useQuery<boolean, AppError>({
    queryKey: authKeys.isAdmin(userId ?? 'none'),
    queryFn: async () => {
      try {
        return await auth.isAdmin();
      } catch (error) {
        throw asAppError(error);
      }
    },
    enabled: userId !== null,
  });
}

export function useSendCode() {
  const { auth } = useServices();
  return useMutation<undefined, AppError, string>({
    mutationFn: async (email) => {
      try {
        await auth.sendCode(email);
      } catch (error) {
        throw asAppError(error);
      }
    },
  });
}

export function useVerifyCode() {
  const { auth } = useServices();
  const setUser = useSessionStore((state) => state.setUser);
  const queryClient = useQueryClient();
  return useMutation<undefined, AppError, { email: string; code: string }>({
    mutationFn: async ({ email, code }) => {
      try {
        const user = await auth.verifyCode(email, code);
        queryClient.clear();
        setUser(user);
      } catch (error) {
        throw asAppError(error);
      }
    },
  });
}

export function useSignOut() {
  const { auth } = useServices();
  const setUser = useSessionStore((state) => state.setUser);
  const queryClient = useQueryClient();
  return useMutation<undefined, AppError, undefined>({
    mutationFn: async () => {
      try {
        await auth.signOut();
      } catch (error) {
        throw asAppError(error);
      } finally {
        queryClient.clear();
        setUser(null);
      }
    },
  });
}
