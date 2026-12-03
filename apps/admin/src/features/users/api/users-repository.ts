import { parseAdminUserPage, type AdminUserPage } from '@fitness/api';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

export interface UserPageQuery {
  search: string;
  page: number;
  pageSize: number;
}

/** Every call goes through an admin_* function: Postgres refuses non-admins. */
export interface UsersRepository {
  list(query: UserPageQuery): Promise<AdminUserPage>;
  setSuspended(userId: string, isSuspended: boolean, reason: string): Promise<void>;
  setAdmin(userId: string, isAdmin: boolean): Promise<void>;
  remove(userId: string): Promise<void>;
}

export function createSupabaseUsersRepository(client: AdminSupabaseClient): UsersRepository {
  return {
    async list({ search, page, pageSize }) {
      const { data, error } = await client.rpc('admin_list_users', {
        search,
        page_size: pageSize,
        page_offset: page * pageSize,
      });
      if (error) throw toAppError(error);
      return parseAdminUserPage(data);
    },
    async setSuspended(userId, isSuspended, reason) {
      const { error } = await client.rpc('admin_set_suspended', {
        target_user_id: userId,
        suspended: isSuspended,
        reason,
      });
      if (error) throw toAppError(error);
    },
    async setAdmin(userId, isAdmin) {
      const { error } = await client.rpc('admin_set_staff', {
        target_user_id: userId,
        make_admin: isAdmin,
      });
      if (error) throw toAppError(error);
    },
    async remove(userId) {
      const { error } = await client.rpc('admin_delete_user', { target_user_id: userId });
      if (error) throw toAppError(error);
    },
  };
}
