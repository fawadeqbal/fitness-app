import { appError } from '@fitness/core';

import type { AuthRepository, AuthUser } from './auth-repository';

/** Prototype mode (no backend configured): one device-only user, no sign-in screen. */
export const LOCAL_USER: AuthUser = { id: 'local', email: null };

export function createLocalAuthRepository(): AuthRepository {
  return {
    requiresSignIn: false,
    getUser: async () => LOCAL_USER,
    onChange: () => () => undefined,
    sendCode: async () => {
      throw appError('auth');
    },
    verifyCode: async () => LOCAL_USER,
    startAsGuest: async () => LOCAL_USER,
    signOut: async () => undefined,
  };
}
