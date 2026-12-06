import type { Locale } from '@fitness/i18n';

import { siteConfig, type SiteConfig } from '@/lib/config';

import { buildVisitEvent, withoutBase, type PageContext, type VisitKind } from './visit-event';

/** Counts a page view or a download. Fire and forget: tracking never breaks the page. */
export interface VisitTracker {
  track(kind: VisitKind, locale: Locale): void;
}

/** Used when the backend is not configured (local development, previews). */
export const noopTracker: VisitTracker = { track: () => undefined };

interface TrackerDeps {
  fetch: typeof fetch;
  page: () => PageContext;
}

const browserPage = (): PageContext => ({
  pathname: withoutBase(window.location.pathname, siteConfig.basePath),
  search: window.location.search,
  host: window.location.host,
  referrer: document.referrer,
});

/**
 * Sends events to the `track` Edge Function (ADR-007). No cookies, no SDK: one small POST.
 * text/plain makes it a "simple" request (no CORS preflight); keepalive lets it finish when
 * the visitor leaves the page, as on /download/.
 */
export function createBeaconTracker(
  backend: NonNullable<SiteConfig['backend']>,
  deps: TrackerDeps = { fetch: (...args) => fetch(...args), page: browserPage },
): VisitTracker {
  const endpoint = `${backend.url}/functions/v1/track`;
  return {
    track(kind, locale) {
      const body = JSON.stringify(buildVisitEvent(kind, locale, deps.page()));
      deps
        .fetch(endpoint, {
          method: 'POST',
          body,
          keepalive: true,
          credentials: 'omit',
          headers: { 'content-type': 'text/plain;charset=UTF-8' },
        })
        .catch(() => undefined);
    },
  };
}
