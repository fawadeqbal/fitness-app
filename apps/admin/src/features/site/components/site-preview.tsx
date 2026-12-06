import { useWatch, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Icon } from '@/ui';

import type { SiteForm } from '../schemas';
import styles from './site.module.css';

/** How the Download button reads on the website, in both languages, as the admin types. */
export function SitePreview({ control }: { control: Control<SiteForm> }) {
  const { t } = useTranslation();
  const [downloadUrl, labelEn, labelUr, noteEn, noteUr] = useWatch({
    control,
    name: ['downloadUrl', 'labelEn', 'labelUr', 'noteEn', 'noteUr'],
  });
  const samples = [
    { lang: 'en', dir: 'ltr', label: labelEn, note: noteEn },
    { lang: 'ur', dir: 'rtl', label: labelUr || labelEn, note: noteUr },
  ] as const;
  const url = downloadUrl.trim();

  return (
    <div className={styles.preview}>
      {samples.map((sample) => (
        <div key={sample.lang} className={styles.sample} lang={sample.lang} dir={sample.dir}>
          <span className={styles.sampleButton}>
            <Icon name="download" />
            {sample.label}
          </span>
          {sample.note ? <p className={styles.sampleNote}>{sample.note}</p> : null}
        </div>
      ))}
      <p className={styles.target}>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            {t('site.openLink')}
          </a>
        ) : (
          t('site.notSet')
        )}
      </p>
    </div>
  );
}
