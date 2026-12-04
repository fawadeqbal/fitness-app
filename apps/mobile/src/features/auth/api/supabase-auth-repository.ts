import type { User } from '@supabase/supabase-js';

import type { AppSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

import type { AuthRepository, AuthUser } from './auth-repository';

const toAuthUser = (user: User): AuthUser => ({
  id: user.id,
  email: user.email ?? null,
  isGuest: user.is_anonymous ?? false,
});

export function createSupabaseAuthRepository(client: AppSupabaseClient): AuthRepository {
  return {
    requiresSignIn: true,
    async getUser() {
      const { data, error } = await client.auth.getSession();
      if (error) throw toAppError(error);
      return data.session ? toAuthUser(data.session.user) : null;
    },
    onChange(listener) {
      const { data } = client.auth.onAuthStateChange((_event, session) =>
        listener(session ? toAuthUser(session.user) : null),
      );
      return () => data.subscription.unsubscribe();
    },
    async sendCode(email) {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (error) throw toAppError(error);
    },
    async verifyCode(email, code) {
      const { data, error } = await client.auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw toAppError(error);
      if (!data.user) throw toAppError({ message: 'No user after verification', status: 401 });
      return toAuthUser(data.user);
    },
    async startAsGuest() {
      const { data, error } = await client.auth.signInAnonymously();
      if (error) throw toAppError(error);
      if (!data.user) throw toAppError({ message: 'No user after starting', status: 401 });
      return toAuthUser(data.user);
    },
    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) throw toAppError(error);
    },
  };
}
