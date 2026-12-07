import { appError, type AppError } from '@fitness/core';

/** Shape shared by PostgrestError and AuthError: enough to classify a failure. */
export interface BackendErrorLike {
  message: string;
  code?: string | undefined;
  status?: number | undefined;
}

const HTTP_UNAUTHORIZED = 401;
const HTTP_FORBIDDEN = 403;
const HTTP_TOO_MANY = 429;
const NETWORK_MESSAGE = /failed to fetch|fetch failed|network ?error|load failed|timed? ?out/i;

const SQLSTATE = {
  insufficientPrivilege: '42501',
  uniqueViolation: '23505',
  noRows: 'PGRST116',
  noDataFound: 'P0002',
  // Raised only when deleting an account whose Pro plan still renews (cancel it first).
  renewingPlan: '55000',
  jwtExpired: 'PGRST301',
} as const;

const VALIDATION_SQLSTATES = new Set(['22P02', '22023', '23502', '23514']);

/** Maps a Supabase error to an AppError with an admin i18n key; screens never see raw errors. */
export function toAppError(error: BackendErrorLike): AppError {
  if (NETWORK_MESSAGE.test(error.message)) return appError('network', error, 'errors.network');
  if (error.status === HTTP_UNAUTHORIZED || error.code === SQLSTATE.jwtExpired)
    return appError('auth', error, 'errors.auth');
  if (error.code === SQLSTATE.insufficientPrivilege || error.status === HTTP_FORBIDDEN)
    return appError('auth', error, 'errors.forbidden');
  if (error.status === HTTP_TOO_MANY) return appError('quota', error, 'errors.unknown');
  if (error.code === SQLSTATE.uniqueViolation)
    return appError('validation', error, 'errors.conflict');
  if (error.code === SQLSTATE.noRows || error.code === SQLSTATE.noDataFound)
    return appError('not_found', error, 'errors.notFound');
  if (error.code === SQLSTATE.renewingPlan) return appError('validation', error, 'errors.renewing');
  if (error.code && VALIDATION_SQLSTATES.has(error.code))
    return appError('validation', error, 'errors.validation');
  return appError('unknown', error, 'errors.unknown');
}
