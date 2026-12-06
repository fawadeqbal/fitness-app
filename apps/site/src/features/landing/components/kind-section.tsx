import { siteCopy, type Locale } from '@fitness/i18n';

import { withBase } from '@/lib/routes';
import { Eyebrow, PhoneFrame, Section } from '@/ui';

import styles from './sections.module.css';

export function KindSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].kind;
  return (
    <Section id="kind" tone="alt" labelledBy="kind-title">
      <div className={styles.split}>
        <div className={styles.splitText}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id="kind-title" className={styles.headline}>
            {copy.title}
          </h2>
          <div className={styles.restCard}>
            <p className={styles.restEyebrow}>{copy.cardEyebrow}</p>
            <p className={styles.restTitle}>{copy.cardTitle}</p>
            <p className={styles.restBody}>{copy.cardBody}</p>
          </div>
          <p className={styles.lead}>{copy.lead}</p>
        </div>
        <div className={styles.duo}>
          <PhoneFrame src={withBase('/media/screens/progress.webp')} alt={copy.progressAlt} />
          <PhoneFrame src={withBase('/media/screens/finish.webp')} alt={copy.finishAlt} />
        </div>
      </div>
    </Section>
  );
}
