import type { AnalyticsEvent } from '@fitness/core';
import { z } from 'zod';

import { reportError } from './report-error';

/**
 * Adapter over PostHog (rulebook: every SDK is wrapped in lib/). It sends events from the typed
 * catalogue only, so no health values or names can reach analytics. Uses PostHog's public
 * capture endpoint directly: one small request, no native module.
 */
export interface Analytics {
  capture(event: AnalyticsEvent): Promise<void>;
}

export interface AnalyticsConfig {
  readonly apiKey: string;
  readonly host: string;
}

export const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com';
const CAPTURE_PATH = '/i/v0/e/';

const analyticsConfigSchema = z.object({
  apiKey: z.string().min(1),
  host: z.url(),
});

/** Public project key and host; without a key analytics stay off. */
export function readAnalyticsConfig(
  env: Record<string, string | undefined> = {
    EXPO_PUBLIC_POSTHOG_KEY: process.env.EXPO_PUBLIC_POSTHOG_KEY,
    EXPO_PUBLIC_POSTHOG_HOST: process.env.EXPO_PUBLIC_POSTHOG_HOST,
  },
): AnalyticsConfig | null {
  const parsed = analyticsConfigSchema.safeParse({
    apiKey: env.EXPO_PUBLIC_POSTHOG_KEY,
    host: env.EXPO_PUBLIC_POSTHOG_HOST || DEFAULT_POSTHOG_HOST,
  });
  return parsed.success ? parsed.data : null;
}

type Fetch = (
  url: string,
  init: { method: 'POST'; headers: Record<string, string>; body: string },
) => Promise<{ ok: boolean; status: number }>;

interface PostHogDependencies {
  readonly config: AnalyticsConfig;
  /** The account id: pseudonymous, never an email or name. */
  readonly distinctId: string;
  readonly clock: () => number;
  readonly fetch: Fetch;
}

export function createPostHogAnalytics({
  config,
  distinctId,
  clock,
  fetch,
}: PostHogDependencies): Analytics {
  const url = `${config.host.replace(/\/+$/, '')}${CAPTURE_PATH}`;
  return {
    async capture(event) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: config.apiKey,
            event: event.name,
            distinct_id: distinctId,
            properties: { ...event.properties, $lib: 'fitness-app' },
            timestamp: new Date(clock()).toISOString(),
          }),
        });
        if (!response.ok) reportError(new Error(`analytics ${response.status}`));
      } catch (error) {
        // Analytics never get in the way: a failed send is dropped.
        reportError(error);
      }
    },
  };
}

/** Prototype mode and builds without a key: nothing leaves the phone. */
export const createNoopAnalytics = (): Analytics => ({ capture: async () => undefined });

/** Tests: remembers what would be sent. */
export function createMemoryAnalytics(): Analytics & { events: AnalyticsEvent[] } {
  const events: AnalyticsEvent[] = [];
  return {
    events,
    capture: async (event) => {
      events.push(event);
    },
  };
}
