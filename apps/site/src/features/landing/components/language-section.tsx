import { siteCopy, type Locale } from '@fitness/i18n';

import { otherLocale, withBase } from '@/lib/routes';
import { Eyebrow, PhoneFrame, Section } from '@/ui';

import styles from './sections.module.css';

export function LanguageSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].lang;
  const other = otherLocale(locale);
  return (
    <Section id="lang" tone="alt" labelledBy="lang-title">
      <div className={styles.split}>
        <div className={styles.splitText}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id="lang-title" className={styles.headline}>
            {copy.title}
          </h2>
          <p lang={other} className={styles.otherLine}>
            {copy.otherLine}
          </p>
          <p className={styles.lead}>{copy.lead}</p>
        </div>
        <div className={styles.duo}>
          <PhoneFrame src={withBase('/media/screens/today-ur.webp')} alt={copy.urAlt} />
          <PhoneFrame src={withBase('/media/screens/today-en.webp')} alt={copy.enAlt} />
        </div>
      </div>
    </Section>
  );
}
