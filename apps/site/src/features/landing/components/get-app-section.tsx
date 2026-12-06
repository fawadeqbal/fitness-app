import { siteCopy, type Locale } from '@fitness/i18n';

import { DownloadButton, DownloadNote, InstallSteps } from '@/features/download';
import { siteConfig } from '@/lib/config';
import { otherLocale, pageUrl } from '@/lib/routes';
import { QrCode } from '@/ui/qr-code';
import { Section } from '@/ui';

import styles from './sections.module.css';

export function GetAppSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].get;
  const other = otherLocale(locale);
  return (
    <Section id="get" tone="spotlight" labelledBy="get-title">
      <div className={styles.getGrid}>
        <div className={styles.getText}>
          <p lang={other} className={styles.getOtherLine}>
            {copy.otherLine}
          </p>
          <h2 id="get-title" className={styles.headline}>
            {copy.title}
          </h2>
          <DownloadButton locale={locale} tone="onSpotlight" isWide />
          <DownloadNote locale={locale} className={styles.getNote} />
          <InstallSteps locale={locale} isOnSpotlight />
        </div>
        <div className={styles.qrCard}>
          <QrCode value={pageUrl(siteConfig.siteUrl, locale, 'download')} label={copy.qrAlt} />
          <p className={styles.qrTitle}>{copy.qrTitle}</p>
          <p className={styles.qrBody}>{copy.qrBody}</p>
        </div>
      </div>
    </Section>
  );
}
