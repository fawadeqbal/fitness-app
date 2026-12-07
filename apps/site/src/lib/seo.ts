import { siteCopy, type Locale } from '@fitness/i18n';
import { darkTheme, lightTheme } from '@fitness/ui/src/tokens';
import type { Metadata, Viewport } from 'next';

import { siteConfig } from './config';
import { pageUrl, type SitePage } from './routes';

/** The social card in public/ (1200 × 630), rendered from the design's share card. */
export const OG_IMAGE = { path: '/og.png', width: 1200, height: 630 } as const;
const OG_LOCALE: Record<Locale, string> = { en: 'en_GB', ur: 'ur_PK' };

/** Title, description, canonical, hreflang and social cards for one page in one language. */
export function pageMetadata(
  locale: Locale,
  page: SitePage,
  siteUrl = siteConfig.siteUrl,
): Metadata {
  const copy = siteCopy[locale].meta;
  const isHome = page === 'home';
  const { title, description } = {
    home: { title: copy.title, description: copy.description },
    download: { title: copy.downloadTitle, description: copy.downloadDescription },
    proReturn: { title: copy.proReturnTitle, description: copy.proReturnDescription },
  }[page];
  const url = pageUrl(siteUrl, locale, page);
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    applicationName: copy.appName,
    alternates: {
      canonical: url,
      languages: {
        en: pageUrl(siteUrl, 'en', page),
        ur: pageUrl(siteUrl, 'ur', page),
        'x-default': pageUrl(siteUrl, 'en', page),
      },
    },
    // The download and payment return pages only send people on: keep them out of search.
    robots: isHome ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: 'website',
      siteName: copy.appName,
      title,
      description,
      url,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[locale === 'en' ? 'ur' : 'en'],
      images: [
        {
          url: `${siteUrl}${OG_IMAGE.path}`,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: copy.ogAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: `${siteUrl}${OG_IMAGE.path}`, alt: copy.ogAlt }],
    },
    formatDetection: { telephone: false },
  };
}

/** Browser chrome follows the page background in each theme. */
export const siteViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: lightTheme.color.bg.canvas },
    { media: '(prefers-color-scheme: dark)', color: darkTheme.color.bg.canvas },
  ],
};

type JsonLd = Record<string, unknown>;

/** Organization, WebSite, MobileApplication and FAQPage, as one schema.org graph. */
export function structuredData(locale: Locale, siteUrl = siteConfig.siteUrl): JsonLd {
  const copy = siteCopy[locale];
  const home = pageUrl(siteUrl, locale, 'home');
  const orgId = `${siteUrl}/#organization`;
  const faq = copy.faq;
  const questions: ReadonlyArray<readonly [string, string]> = [
    [faq.freeQ, faq.freeA],
    [faq.installQ, faq.installA],
    [faq.safeQ, faq.safeA],
    [faq.gymQ, faq.gymA],
    [faq.urduQ, faq.urduA],
    [faq.dataQ, faq.dataA],
    [faq.iphoneQ, faq.iphoneA],
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: copy.meta.appName,
        url: `${siteUrl}/`,
        logo: `${siteUrl}/icon.png`,
        description: copy.meta.orgDescription,
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: copy.meta.appName,
        inLanguage: ['en', 'ur'],
        publisher: { '@id': orgId },
      },
      {
        '@type': 'MobileApplication',
        name: copy.meta.appName,
        description: copy.meta.description,
        operatingSystem: 'Android',
        applicationCategory: 'HealthApplication',
        inLanguage: ['en', 'ur'],
        url: home,
        downloadUrl: pageUrl(siteUrl, locale, 'download'),
        installUrl: pageUrl(siteUrl, locale, 'download'),
        image: `${siteUrl}${OG_IMAGE.path}`,
        screenshot: `${siteUrl}/media/screens/today-${locale}.webp`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': orgId },
      },
      {
        '@type': 'FAQPage',
        url: home,
        inLanguage: locale,
        mainEntity: questions.map(([name, text]) => ({
          '@type': 'Question',
          name,
          acceptedAnswer: { '@type': 'Answer', text },
        })),
      },
    ],
  };
}

/** JSON for a `<script type="application/ld+json">`, safe to inline (no `</script>` breakout). */
export const toJsonLdScript = (data: JsonLd): string =>
  JSON.stringify(data).replace(/</g, '\\u003c');
