import type { AppSupabaseClient } from './supabase';
import { toAppError } from './supabase-errors';

/** SQLSTATE delete_my_account raises while a paid plan would still charge the account. */
const PLAN_STILL_RENEWS = '55000';

/** Deleted, or refused because a paid plan still renews (stop it first, then try again). */
export type DeleteAccountResult = 'deleted' | 'plan_renews';

/** Account-level actions that only the server can do. */
export interface AccountRepository {
  /** Deletes the signed-in account; every table cascades from it. Throws an AppError. */
  deleteAccount(): Promise<DeleteAccountResult>;
}

export function createSupabaseAccountRepository(client: AppSupabaseClient): AccountRepository {
  return {
    async deleteAccount() {
      const { error } = await client.rpc('delete_my_account');
      if (!error) return 'deleted';
      if (error.code === PLAN_STILL_RENEWS) return 'plan_renews';
      throw toAppError(error);
    },
  };
}

/** Device-only mode: nothing lives on a server, so there is nothing to delete there. */
export function createLocalAccountRepository(): AccountRepository {
  return { deleteAccount: async () => 'deleted' };
}
