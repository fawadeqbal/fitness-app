import { QueryClient } from '@tanstack/react-query';

const QUERY_RETRIES = 2;

/** Rulebook: queries retry twice with backoff; mutations go through the offline queue instead. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: QUERY_RETRIES, networkMode: 'offlineFirst' },
      mutations: { retry: false, networkMode: 'always' },
    },
  });
}
