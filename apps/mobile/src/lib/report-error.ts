/**
 * Single sink for unexpected errors. Sentry plugs in here (with PII scrubbing) in a later PR.
 * Never pass health values, photos or tokens: only the error itself.
 */
export function reportError(error: unknown): void {
  if (__DEV__) {
    console.warn('[reportError]', error instanceof Error ? error.message : error);
  }
}
