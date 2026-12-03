import type { Database } from '@fitness/api';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { BackendConfig } from './config';
import { createChunkedSecureStorage, type AsyncKeyStore } from './secure-session-storage';

export type AppSupabaseClient = SupabaseClient<Database>;

export interface SupabaseClientOptions {
  /** Session storage; defaults to the chunked keychain store. */
  storage?: AsyncKeyStore;
  /** HTTP layer; injected by tests. */
  fetch?: typeof fetch;
}

/** The one Supabase client. Only repositories (features/<x>/api) receive it. */
export function createSupabaseClient(
  config: BackendConfig,
  options: SupabaseClientOptions = {},
): AppSupabaseClient {
  return createClient<Database>(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      storage: options.storage ?? createChunkedSecureStorage(),
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    ...(options.fetch ? { global: { fetch: options.fetch } } : {}),
  });
}
