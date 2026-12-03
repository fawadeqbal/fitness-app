import { create } from 'zustand';

import type { AuthUser } from '../api/auth-repository';

/** Who is signed in. Client state set only by the auth listener; screens read it. */
export type SessionState =
  { status: 'loading' } | { status: 'signed_out' } | { status: 'signed_in'; user: AuthUser };

interface SessionStore {
  session: SessionState;
  setUser: (user: AuthUser | null) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  session: { status: 'loading' },
  setUser: (user) =>
    set({ session: user ? { status: 'signed_in', user } : { status: 'signed_out' } }),
}));
