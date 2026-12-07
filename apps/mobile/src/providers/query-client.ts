import { QueryClient } from '@tanstack/react-query';

import { QUERY_CACHE_MAX_AGE_MS } from '@/lib/query-persistence';

const QUERY_RETRIES = 2;

/**
 * Rulebook: queries retry twice with backoff; mutations go through the offline queue instead.
 * Offline first: a query shows its cached (or saved, see lib/query-persistence) data at once and
 * never waits for signal; unused data is kept as long as the device cache keeps it.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: QUERY_RETRIES,
        networkMode: 'offlineFirst',
        gcTime: QUERY_CACHE_MAX_AGE_MS,
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
      },
      mutations: { retry: false, networkMode: 'always' },
    },
  });
}
