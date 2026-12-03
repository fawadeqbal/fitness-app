import type { User } from '@supabase/supabase-js';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

export interface AuthUser {
  readonly id: string;
  readonly email: string | null;
}

/** Staff sign-in. Implementations throw an AppError on failure. */
export interface AuthRepository {
  getUser(): Promise<AuthUser | null>;
  /** Calls back on sign-in, sign-out and token refresh. Returns an unsubscribe function. */
  onChange(listener: (user: AuthUser | null) => void): () => void;
  sendCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  /** Asks Postgres (staff_members), the only source of truth for admin rights. */
  isAdmin(): Promise<boolean>;
}

const toAuthUser = (user: User): AuthUser => ({ id: user.id, email: user.email ?? null });

export function createSupabaseAuthRepository(client: AdminSupabaseClient): AuthRepository {
  return {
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
      // Staff accounts already exist (they signed up in the app); never create one here.
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false },
      });
      if (error) throw toAppError(error);
    },
    async verifyCode(email, code) {
      const { data, error } = await client.auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw toAppError(error);
      if (!data.user) throw toAppError({ message: 'No user after verification', status: 401 });
      return toAuthUser(data.user);
    },
    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) throw toAppError(error);
    },
    async isAdmin() {
      const { data, error } = await client.rpc('is_admin');
      if (error) throw toAppError(error);
      return data === true;
    },
  };
}
