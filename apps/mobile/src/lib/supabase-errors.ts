import { appError, type AppError } from '@fitness/core';

/** Shape shared by PostgrestError and AuthError: enough to classify a failure. */
export interface BackendErrorLike {
  message: string;
  code?: string | undefined;
  status?: number | undefined;
}

const HTTP_UNAUTHORIZED = 401;
const HTTP_TOO_MANY = 429;
const NETWORK_MESSAGE =
  /network request failed|failed to fetch|fetch failed|network error|timed? ?out/i;

/** Postgres SQLSTATEs for rows the server will never accept, however often they are sent. */
const PERMANENT_SQLSTATES = new Set([
  '22P02', // invalid text representation
  '23502', // not null violation
  '23514', // check violation
  '42501', // RLS / privilege: the row is not this user's
]);

/** Maps a Supabase error to an AppError; the UI and the sync queue never see raw errors. */
export function toAppError(error: BackendErrorLike): AppError {
  if (NETWORK_MESSAGE.test(error.message)) return appError('network', error);
  if (error.status === HTTP_UNAUTHORIZED || error.code === 'PGRST301')
    return appError('auth', error);
  if (error.status === HTTP_TOO_MANY) return appError('quota', error);
  if (error.code && PERMANENT_SQLSTATES.has(error.code)) return appError('validation', error);
  return appError('unknown', error);
}
