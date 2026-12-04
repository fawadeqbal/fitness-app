import { isAppError, appError, type AppError } from '@fitness/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { reportError } from '@/lib/report-error';

import { useSessionStore } from '../store/session-store';
import { useAuthRepository } from './auth-context';

const asAppError = (error: unknown): AppError =>
  isAppError(error) ? error : appError('unknown', error);

/** Mounted once at the root: loads the stored session, then follows sign-in and sign-out. */
export function useAuthListener() {
  const auth = useAuthRepository();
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

export function useSendCode() {
  const auth = useAuthRepository();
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
  const auth = useAuthRepository();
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

/** Starts without an email; the person can add one later to keep their account. */
export function useStartAsGuest() {
  const auth = useAuthRepository();
  const setUser = useSessionStore((state) => state.setUser);
  const queryClient = useQueryClient();
  return useMutation<undefined, AppError, undefined>({
    mutationFn: async () => {
      try {
        const user = await auth.startAsGuest();
        queryClient.clear();
        setUser(user);
      } catch (error) {
        throw asAppError(error);
      }
    },
  });
}

export function useSignOut() {
  const auth = useAuthRepository();
  const setUser = useSessionStore((state) => state.setUser);
  const queryClient = useQueryClient();
  return useMutation<undefined, AppError, undefined>({
    mutationFn: async () => {
      try {
        await auth.signOut();
        queryClient.clear();
        setUser(null);
      } catch (error) {
        throw asAppError(error);
      }
    },
  });
}
