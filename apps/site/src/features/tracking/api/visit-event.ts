import type { Locale } from '@fitness/i18n';

/** view: a page was shown; download: /download/ sent the visitor to the APK. */
export type VisitKind = 'view' | 'download';

/** The body the `track` Edge Function accepts. No ids, cookies or device details. */
export interface VisitEvent {
  kind: VisitKind;
  path: string;
  locale: Locale;
  /** The referring site's origin only (never its path), '' for none or our own site. */
  referrer: string;
  utm: { source: string | null; medium: string | null; campaign: string | null };
}

/** The parts of the browser location the event is built from (passed in: pure, testable). */
export interface PageContext {
  pathname: string;
  search: string;
  host: string;
  referrer: string;
}

const MAX_PATH = 200;
const MAX_UTM = 100;

/** Lower case, only the characters the server accepts, `index.html` dropped. */
function cleanPath(pathname: string): string {
  const path = pathname
    .toLowerCase()
    .replace(/index\.html$/, '')
    .replace(/[^a-z0-9/_-]/g, '')
    .slice(0, MAX_PATH);
  return path.startsWith('/') ? path : `/${path}`;
}

/** The page path without the base path the site is served under (GitHub Pages: /<repo>). */
export function withoutBase(pathname: string, basePath: string): string {
  if (!basePath || !pathname.startsWith(basePath)) return pathname;
  return pathname.slice(basePath.length) || '/';
}

function referrerOrigin(referrer: string, ownHost: string): string {
  if (!referrer) return '';
  try {
    const url = new URL(referrer);
    return url.host === ownHost ? '' : url.origin;
  } catch {
    return '';
  }
}

function utm(params: URLSearchParams, name: string): string | null {
  return params.get(`utm_${name}`)?.trim().slice(0, MAX_UTM) || null;
}

export function buildVisitEvent(kind: VisitKind, locale: Locale, page: PageContext): VisitEvent {
  const params = new URLSearchParams(page.search);
  return {
    kind,
    path: cleanPath(page.pathname),
    locale,
    referrer: referrerOrigin(page.referrer, page.host),
    utm: {
      source: utm(params, 'source'),
      medium: utm(params, 'medium'),
      campaign: utm(params, 'campaign'),
    },
  };
}
