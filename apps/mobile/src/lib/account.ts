import type { AppSupabaseClient } from './supabase';
import { toAppError } from './supabase-errors';

/** SQLSTATE delete_my_account raises while a paid plan would still charge the account. */
const PLAN_STILL_RENEWS = '55000';

/** Deleted, or refused because a paid plan still renews (stop it first, then try again). */
export type DeleteAccountResult = 'deleted' | 'plan_renews';

/**
 * What only the server holds for an account: the profile row, the whole coach chat and the Pro
 * plan (every subscription and gift; null from a server that does not send it yet).
 */
export interface ServerAccountCopy {
  profile: unknown;
  coachMessages: readonly unknown[];
  plan: unknown;
}

/** Account-level actions that only the server can do. */
export interface AccountRepository {
  /**
   * Deletes the signed-in account; every table cascades from it. Refused with `plan_renews` while
   * a paid plan still renews; anything else unexpected throws an AppError.
   */
  deleteAccount(): Promise<DeleteAccountResult>;
  /** The server-only part of "Export my data"; null when nothing lives on a server. */
  exportServerCopy(): Promise<ServerAccountCopy | null>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function createSupabaseAccountRepository(client: AppSupabaseClient): AccountRepository {
  return {
    async deleteAccount() {
      const { error } = await client.rpc('delete_my_account');
      if (!error) return 'deleted';
      if (error.code === PLAN_STILL_RENEWS) return 'plan_renews';
      throw toAppError(error);
    },
    async exportServerCopy() {
      const { data, error } = await client.rpc('export_my_account');
      if (error) throw toAppError(error);
      const copy = isRecord(data) ? data : {};
      return {
        profile: copy.profile ?? null,
        coachMessages: Array.isArray(copy.coachMessages) ? copy.coachMessages : [],
        plan: copy.plan ?? null,
      };
    },
  };
}

/** Device-only mode: nothing lives on a server, so there is nothing to delete or fetch there. */
export function createLocalAccountRepository(): AccountRepository {
  return { deleteAccount: async () => 'deleted', exportServerCopy: async () => null };
}
