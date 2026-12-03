import type { Database } from '@fitness/api';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { BackendConfig } from './config';

export type AdminSupabaseClient = SupabaseClient<Database>;

/** The one Supabase client. Only repositories (features/<x>/api) receive it. */
export function createSupabaseClient(config: BackendConfig): AdminSupabaseClient {
  return createClient<Database>(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      // A separate key from any consumer web app on the same origin.
      storageKey: 'pulse-admin-auth',
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}
