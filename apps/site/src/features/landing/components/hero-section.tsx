import { siteCopy, type Locale } from '@fitness/i18n';

import { DownloadButton, DownloadNote } from '@/features/download';
import { LanguageSwitch } from '@/features/shell';
import { ButtonLink, Icon, Wrap } from '@/ui';

import { HeroStage } from './hero-stage';
import styles from './hero.module.css';

export function HeroSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].hero;
  const trust = [copy.trustMoves, copy.trustOffline, copy.trustPassword];
  return (
    <section className={styles.band} aria-labelledby="hero-title">
      <Wrap>
        <div className={styles.hero}>
          <div className={styles.text}>
            <LanguageSwitch locale={locale} />
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h1 id="hero-title" className={styles.title}>
              {copy.titleStart}
              <span className={styles.accent}>{copy.titleAccent}</span>
            </h1>
            <p className={styles.lead}>{copy.lead}</p>
            <div className={styles.ctas}>
              <DownloadButton locale={locale} isWide />
              <ButtonLink href="#how" tone="secondary" isWide>
                {copy.secondary}
              </ButtonLink>
            </div>
            <DownloadNote locale={locale} className={styles.note} />
            <ul className={styles.trust} aria-label={copy.trustLabel}>
              {trust.map((item) => (
                <li key={item}>
                  <span className={styles.check}>
                    <Icon name="check" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <HeroStage
            copy={{
              alt: copy.bodyAlt,
              play: copy.play,
              pause: copy.pause,
              anatomy: copy.anatomy,
              muscle: copy.muscle,
              working: copy.working,
              heat: copy.heat,
              heatScale: copy.heatScale,
            }}
          />
        </div>
      </Wrap>
    </section>
  );
}
