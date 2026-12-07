import type { Locale } from '@fitness/i18n';

import { siteConfig } from './config';

/** proReturn: where payment pages send people back (BILLING_RETURN_URL). */
export type SitePage = 'home' | 'download' | 'proReturn';

const PATHS: Record<Locale, Record<SitePage, string>> = {
  en: { home: '/', download: '/download/', proReturn: '/pro/done/' },
  ur: { home: '/ur/', download: '/ur/download/', proReturn: '/ur/pro/done/' },
};

/** A file in public/ or a page path, under the base path the site is served from. */
export const withBase = (path: string, basePath = siteConfig.basePath): string =>
  `${basePath}${path}`;

/** Link to a page in a language (trailing slash, as the static export serves it). */
export const pagePath = (locale: Locale, page: SitePage, basePath = siteConfig.basePath): string =>
  withBase(PATHS[locale][page], basePath);

/** Absolute URL, for canonical links, the sitemap, social cards and the QR code. */
export const pageUrl = (siteUrl: string, locale: Locale, page: SitePage): string =>
  `${siteUrl}${PATHS[locale][page]}`;

export const otherLocale = (locale: Locale): Locale => (locale === 'en' ? 'ur' : 'en');
