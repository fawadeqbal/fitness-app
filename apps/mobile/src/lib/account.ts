import type { AppSupabaseClient } from './supabase';
import { toAppError } from './supabase-errors';

/** Account-level actions that only the server can do. */
export interface AccountRepository {
  /** Deletes the signed-in account; every table cascades from it. Throws an AppError. */
  deleteAccount(): Promise<void>;
}

export function createSupabaseAccountRepository(client: AppSupabaseClient): AccountRepository {
  return {
    async deleteAccount() {
      const { error } = await client.rpc('delete_my_account');
      if (error) throw toAppError(error);
    },
  };
}

/** Device-only mode: nothing lives on a server, so there is nothing to delete there. */
export function createLocalAccountRepository(): AccountRepository {
  return { deleteAccount: async () => undefined };
}
