import { captureError } from './crash-reporting';

/**
 * Single sink for unexpected errors: Sentry in release builds (scrubbed, see
 * crash-event-scrubber), the console in development.
 * Never pass health values, photos or tokens: only the error itself.
 */
export function reportError(error: unknown): void {
  if (__DEV__) {
    console.warn('[reportError]', error instanceof Error ? error.message : error);
  }
  captureError(error);
}
