export interface AuthUser {
  readonly id: string;
  readonly email: string | null;
  /** Started without an email: the account lives on this phone until an email is added. */
  readonly isGuest?: boolean;
}

/**
 * Sign-in for the app. Implementations throw an AppError on failure.
 * Start as a guest, or with an email one-time code; Apple and Google arrive as extra methods here.
 */
export interface AuthRepository {
  /** False in prototype mode, where everyone is a local device-only user. */
  readonly requiresSignIn: boolean;
  getUser(): Promise<AuthUser | null>;
  /** Calls back on sign-in, sign-out and token refresh. Returns an unsubscribe function. */
  onChange(listener: (user: AuthUser | null) => void): () => void;
  sendCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<AuthUser>;
  /** Starts straight away, with no email: a guest account that still syncs. */
  startAsGuest(): Promise<AuthUser>;
  signOut(): Promise<void>;
}
