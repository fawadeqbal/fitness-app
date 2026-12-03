/** Every failure the UI can see. Repositories convert raw errors into this shape. */
export type AppErrorCode = 'network' | 'auth' | 'validation' | 'not_found' | 'quota' | 'unknown';

export interface AppError {
  readonly kind: 'app_error';
  readonly code: AppErrorCode;
  /** i18n key for a kind, plain-language message. Never a raw error string. */
  readonly messageKey: string;
  readonly cause?: unknown;
}

const DEFAULT_MESSAGE_KEY: Readonly<Record<AppErrorCode, string>> = {
  network: 'errors.network',
  auth: 'errors.auth',
  validation: 'errors.validation',
  not_found: 'errors.notFound',
  quota: 'errors.quota',
  unknown: 'errors.unknown',
};

export const appError = (code: AppErrorCode, cause?: unknown, messageKey?: string): AppError => ({
  kind: 'app_error',
  code,
  messageKey: messageKey ?? DEFAULT_MESSAGE_KEY[code],
  ...(cause === undefined ? {} : { cause }),
});

export const isAppError = (value: unknown): value is AppError =>
  typeof value === 'object' && value !== null && (value as { kind?: unknown }).kind === 'app_error';

/**
 * Whether a failed write should stay queued. Anything that can succeed later stays: no signal,
 * a server hiccup, an expired sign-in (fixed by signing in again) or a quota that resets.
 * Only rows the server rejects as invalid or unknown are dropped, so a user's sets are never
 * thrown away just because a token expired.
 */
export const isRetryable = (error: AppError): boolean =>
  error.code !== 'validation' && error.code !== 'not_found';
