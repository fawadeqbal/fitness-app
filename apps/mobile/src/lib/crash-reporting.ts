import * as Sentry from '@sentry/react-native';
import type { ComponentType } from 'react';
import { z } from 'zod';

import { scrubBreadcrumb, scrubCrashEvent } from './crash-event-scrubber';

/**
 * Adapter for Sentry. Off unless EXPO_PUBLIC_SENTRY_DSN is set at build time (the DSN is public
 * by design: it can only send events). Every event is scrubbed of personal data first.
 */
const dsnSchema = z.url();

export function readSentryDsn(
  env: Record<string, string | undefined> = {
    EXPO_PUBLIC_SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN,
  },
): string | null {
  const parsed = dsnSchema.safeParse(env.EXPO_PUBLIC_SENTRY_DSN);
  return parsed.success ? parsed.data : null;
}

let isEnabled = false;

export function initCrashReporting(dsn: string | null = readSentryDsn()): void {
  if (!dsn || isEnabled) return;
  Sentry.init({
    dsn,
    enabled: !__DEV__,
    environment: __DEV__ ? 'development' : 'production',
    sendDefaultPii: false,
    // Screenshots and the view tree would show weights, meals and names on screen.
    attachScreenshot: false,
    attachViewHierarchy: false,
    tracesSampleRate: 0,
    beforeSend: scrubCrashEvent,
    beforeBreadcrumb: scrubBreadcrumb,
  });
  isEnabled = true;
}

export function captureError(error: unknown): void {
  if (isEnabled) Sentry.captureException(error);
}

/** Wraps the root component so native crashes and touch context reach Sentry when it is on. */
type RootComponent = ComponentType<Record<string, never>>;

export function withCrashReporting(Root: RootComponent): RootComponent {
  return readSentryDsn() ? Sentry.wrap(Root) : Root;
}
