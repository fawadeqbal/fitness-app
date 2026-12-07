'use client';

import { siteCopy, type Locale } from '@fitness/i18n';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';

import { pagePath } from '@/lib/routes';
import { useSiteServices } from '@/providers/site-services';
import { ButtonLink, Icon } from '@/ui';

import styles from '../components/pro-return.module.css';

/** The app's own link to its plan screen (app.json scheme "fitness", route /pro). */
export const APP_PLAN_LINK = 'fitness://pro';

const RESULTS = ['success', 'cancelled', 'manage'] as const;
type ReturnResult = (typeof RESULTS)[number];

const toResult = (value: string | null): ReturnResult =>
  RESULTS.find((result) => result === value) ?? 'manage';
const toLocale = (value: string | null): Locale | null =>
  value === 'en' || value === 'ur' ? value : null;

/**
 * /pro/done/: where payment pages send people back (BILLING_RETURN_URL). Says what happened and
 * opens the app on the plan screen. The link carries the language they paid in, so someone who
 * paid in Urdu moves to the Urdu page. Without JavaScript the general version still works.
 */
export function ProReturnScreen({ locale }: { locale: Locale }) {
  return (
    <Suspense fallback={<ProReturnView locale={locale} result="manage" />}>
      <ProReturnFromLink locale={locale} />
    </Suspense>
  );
}

function ProReturnFromLink({ locale }: { locale: Locale }) {
  const params = useSearchParams();
  const { navigate } = useSiteServices();
  const language = toLocale(params.get('lang'));

  useEffect(() => {
    // Moving to the page in the person's language is a side effect of the link.
    if (language !== null && language !== locale) {
      navigate(`${pagePath(language, 'proReturn')}?${params.toString()}`);
    }
  }, [language, locale, navigate, params]);

  return <ProReturnView locale={locale} result={toResult(params.get('result'))} />;
}

function ProReturnView({ locale, result }: { locale: Locale; result: ReturnResult }) {
  const copy = siteCopy[locale].proReturn;
  return (
    <main id="main" className={styles.screen}>
      <div className={styles.panel}>
        <span className={styles.badge} aria-hidden="true">
          <Icon name="check" size="lg" />
        </span>
        <h1 className={styles.title}>{copy[`${result}Title`]}</h1>
        <p className={styles.body}>{copy[`${result}Body`]}</p>
        <ButtonLink href={APP_PLAN_LINK} tone="primary">
          {copy.open}
        </ButtonLink>
        <p className={styles.note}>{copy.note}</p>
      </div>
    </main>
  );
}
