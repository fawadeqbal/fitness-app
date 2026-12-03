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

/** Offline and server hiccups are worth retrying; bad input and auth problems are not. */
export const isRetryable = (error: AppError): boolean =>
  error.code === 'network' || error.code === 'unknown';
