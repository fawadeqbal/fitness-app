import type { Locale } from '@fitness/i18n';

export type SitePage = 'home' | 'download';

const PATHS: Record<Locale, Record<SitePage, string>> = {
  en: { home: '/', download: '/download/' },
  ur: { home: '/ur/', download: '/ur/download/' },
};

/** Site-relative path of a page in a language (trailing slash, as the static export serves it). */
export const pagePath = (locale: Locale, page: SitePage): string => PATHS[locale][page];

/** Absolute URL, for canonical links, the sitemap, social cards and the QR code. */
export const pageUrl = (siteUrl: string, locale: Locale, page: SitePage): string =>
  `${siteUrl}${pagePath(locale, page)}`;

export const otherLocale = (locale: Locale): Locale => (locale === 'en' ? 'ur' : 'en');
