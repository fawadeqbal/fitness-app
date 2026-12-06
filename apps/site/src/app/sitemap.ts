import type { MetadataRoute } from 'next';

import { siteConfig } from '@/lib/config';
import { pageUrl } from '@/lib/routes';

export const dynamic = 'force-static';

/** Both language versions of the home page, each listing the other (hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    en: pageUrl(siteConfig.siteUrl, 'en', 'home'),
    ur: pageUrl(siteConfig.siteUrl, 'ur', 'home'),
  };
  return (['en', 'ur'] as const).map((locale) => ({
    url: languages[locale],
    changeFrequency: 'weekly',
    priority: locale === 'en' ? 1 : 0.9,
    alternates: { languages },
  }));
}
