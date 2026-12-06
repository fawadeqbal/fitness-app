'use client';

import { FilledIcon } from '@/ui';

import { clipSrc, HERO_MEDIA } from '../content/showcase';
import { usePlayback } from '../hooks/use-playback';
import styles from './hero.module.css';

const HEAT_LEVELS = [0, 1, 2, 3, 4] as const;

export interface HeroStageCopy {
  alt: string;
  play: string;
  pause: string;
  anatomy: string;
  muscle: string;
  working: string;
  heat: string;
  heatScale: string;
}

/**
 * The 3D body from the app's own player, looping a squat. The still frame is in the HTML
 * (fast first paint); the animated clip takes over once the page is interactive.
 */
export function HeroStage({ copy }: { copy: HeroStageCopy }) {
  const { isPlaying, toggle } = usePlayback();
  return (
    <div className={styles.stage}>
      <div className={styles.disc} aria-hidden="true" />
      <img
        className={styles.body}
        src={clipSrc(HERO_MEDIA, isPlaying)}
        alt={copy.alt}
        width={640}
        height={780}
        fetchPriority="high"
      />
      <p className={`${styles.float} ${styles.floatAnatomy}`}>
        <span className={styles.dot} aria-hidden="true" />
        {copy.anatomy}
      </p>
      <div className={`${styles.float} ${styles.floatMuscle}`}>
        <span className={styles.floatLabel}>{copy.muscle}</span>
        <span className={styles.meter} aria-hidden="true">
          <span className={styles.meterFill} />
        </span>
        <span>{copy.working}</span>
      </div>
      <div className={`${styles.float} ${styles.floatHeat}`}>
        <span className={styles.floatLabel}>{copy.heat}</span>
        <span className={styles.heat} role="img" aria-label={copy.heatScale}>
          {HEAT_LEVELS.map((level) => (
            <span key={level} className={styles[`heat${level}`]} />
          ))}
        </span>
      </div>
      <button
        type="button"
        className={styles.play}
        aria-label={isPlaying ? copy.pause : copy.play}
        onClick={toggle}
      >
        <FilledIcon name={isPlaying ? 'pause' : 'play'} />
      </button>
    </div>
  );
}
