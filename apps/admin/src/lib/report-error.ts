/**
 * Single sink for unexpected errors. Sentry plugs in here (with PII scrubbing) later.
 * Never pass user data or tokens: only the error itself.
 */
export function reportError(error: unknown): void {
  if (process.env.NODE_ENV !== 'production') {
    console.warn('[reportError]', error instanceof Error ? error.message : error);
  }
}
