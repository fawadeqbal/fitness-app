import type { Locale } from '@fitness/i18n';

import { structuredData, toJsonLdScript } from '@/lib/seo';

import { FaqSection } from '../components/faq-section';
import { FeaturesGrid } from '../components/features-grid';
import { GetAppSection } from '../components/get-app-section';
import { HeroSection } from '../components/hero-section';
import { HowSection } from '../components/how-section';
import { KindSection } from '../components/kind-section';
import { LanguageSection } from '../components/language-section';
import { LifeSection } from '../components/life-section';
import { MovesSection } from '../components/moves-section';

/** The whole landing page in one language, plus its schema.org data for search engines. */
export function LandingScreen({ locale }: { locale: Locale }) {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(structuredData(locale)) }}
      />
      <HeroSection locale={locale} />
      <MovesSection locale={locale} />
      <LifeSection locale={locale} />
      <LanguageSection locale={locale} />
      <HowSection locale={locale} />
      <KindSection locale={locale} />
      <FeaturesGrid locale={locale} />
      <FaqSection locale={locale} />
      <GetAppSection locale={locale} />
    </main>
  );
}
