'use client';

import { siteCopy, type Locale } from '@fitness/i18n';
import { useEffect, useRef } from 'react';

import { siteConfig } from '@/lib/config';
import { pagePath } from '@/lib/routes';
import { useSiteServices } from '@/providers/site-services';
import { ButtonLink, Icon } from '@/ui';

import { InstallSteps } from '../components/install-steps';
import styles from '../components/download.module.css';
import { useDownloadLink } from '../hooks/use-download-link';

/**
 * /download/: resolves the admin-set link in the browser and starts the download, so the
 * short link and every QR code keep working when the APK changes. Without JavaScript the
 * fallback link is still in the HTML.
 */
export function DownloadScreen({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].downloadPage;
  const link = useDownloadLink(locale);
  const { navigate, tracker } = useSiteServices();
  const started = useRef<string | null>(null);

  useEffect(() => {
    // Navigating away is a side effect of the resolved link, once per link.
    if (link.isResolving || !link.url || started.current === link.url) return;
    started.current = link.url;
    tracker.track('download', locale);
    navigate(link.url);
  }, [link.isResolving, link.url, navigate, tracker, locale]);

  const isUnavailable = !link.isResolving && !link.url;

  return (
    <main id="main" className={styles.screen}>
      <div className={styles.panel}>
        <span className={styles.badge} aria-hidden="true">
          <Icon name="download" size="lg" />
        </span>
        {link.isResolving ? (
          <p className={styles.status} role="status">
            {copy.checking}
          </p>
        ) : null}
        {isUnavailable ? (
          <>
            <p className={styles.status} role="alert">
              {copy.unavailable}
            </p>
            <button type="button" className={styles.retry} onClick={link.retry}>
              {copy.retry}
            </button>
          </>
        ) : null}
        {!link.isResolving && link.url ? (
          <>
            <h1 className={styles.title}>{copy.title}</h1>
            <p className={styles.body}>{copy.body}</p>
            <ButtonLink href={link.url} tone="primary">
              <Icon name="download" />
              {copy.manual}
            </ButtonLink>
            <p className={styles.note}>{link.note}</p>
          </>
        ) : null}
        {siteConfig.fallbackDownloadUrl ? (
          <noscript>
            <a href={siteConfig.fallbackDownloadUrl}>{copy.manual}</a>
          </noscript>
        ) : null}
        <h2 className={styles.stepsTitle}>{copy.stepsTitle}</h2>
        <InstallSteps locale={locale} />
        <a className={styles.back} href={pagePath(locale, 'home')}>
          {copy.back}
        </a>
      </div>
    </main>
  );
}
