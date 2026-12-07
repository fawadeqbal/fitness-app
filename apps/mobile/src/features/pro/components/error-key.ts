import { isAppError } from '@fitness/core';

/** The words for a failed payment step: the AppError's own message, or a general one. */
export const errorKey = (error: unknown) =>
  (isAppError(error) ? error.messageKey : 'errors.unknown') as 'errors.unknown';
