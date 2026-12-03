import { isAppError } from '@fitness/core';
import { QueryClient } from '@tanstack/react-query';

const STALE_MS = 30_000;
const MAX_RETRIES = 2;

/** Server data lives only here. Permission and validation errors are not worth retrying. */
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_MS,
        refetchOnWindowFocus: true,
        retry: (failures, error) =>
          failures < MAX_RETRIES &&
          !(isAppError(error) && (error.code === 'auth' || error.code === 'validation')),
      },
    },
  });
