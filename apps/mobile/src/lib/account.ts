import type { AppSupabaseClient } from './supabase';
import { toAppError } from './supabase-errors';

/** What only the server holds for an account: the profile row and the whole coach chat. */
export interface ServerAccountCopy {
  profile: unknown;
  coachMessages: readonly unknown[];
}

/** Account-level actions that only the server can do. */
export interface AccountRepository {
  /** Deletes the signed-in account; every table cascades from it. Throws an AppError. */
  deleteAccount(): Promise<void>;
  /** The server-only part of "Export my data"; null when nothing lives on a server. */
  exportServerCopy(): Promise<ServerAccountCopy | null>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function createSupabaseAccountRepository(client: AppSupabaseClient): AccountRepository {
  return {
    async deleteAccount() {
      const { error } = await client.rpc('delete_my_account');
      if (error) throw toAppError(error);
    },
    async exportServerCopy() {
      const { data, error } = await client.rpc('export_my_account');
      if (error) throw toAppError(error);
      const copy = isRecord(data) ? data : {};
      return {
        profile: copy.profile ?? null,
        coachMessages: Array.isArray(copy.coachMessages) ? copy.coachMessages : [],
      };
    },
  };
}

/** Device-only mode: nothing lives on a server, so there is nothing to delete or fetch there. */
export function createLocalAccountRepository(): AccountRepository {
  return { deleteAccount: async () => undefined, exportServerCopy: async () => null };
}
