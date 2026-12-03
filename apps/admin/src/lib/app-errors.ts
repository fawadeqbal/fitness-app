import { appError, isAppError, type AppError } from '@fitness/core';

/** Repositories already throw AppErrors; anything else becomes a kind "unknown". */
export const asAppError = (error: unknown): AppError =>
  isAppError(error) ? error : appError('unknown', error, 'errors.unknown');

/** Wraps a repository call so TanStack Query only ever sees AppErrors. */
export async function attempt<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    throw asAppError(error);
  }
}
