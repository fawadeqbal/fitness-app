import { siteCopy, type Locale } from '@fitness/i18n';

import { pagePath, type SitePage } from '@/lib/routes';

import styles from './shell.module.css';

const LOCALES: readonly Locale[] = ['en', 'ur'];

/** English | اردو as real links to each language's page (search engines follow them too). */
export function LanguageSwitch({ locale, page = 'home' }: { locale: Locale; page?: SitePage }) {
  const copy = siteCopy[locale].language;
  return (
    <nav aria-label={copy.label} className={styles.segment}>
      {LOCALES.map((option) => (
        <a
          key={option}
          href={pagePath(option, page)}
          hrefLang={option}
          lang={option}
          className={styles.segmentOption}
          aria-current={option === locale ? 'page' : undefined}
        >
          {copy[option]}
        </a>
      ))}
    </nav>
  );
}
