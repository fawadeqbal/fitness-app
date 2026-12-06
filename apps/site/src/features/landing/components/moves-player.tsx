'use client';

import { useState } from 'react';

import { fill } from '@/lib/text';
import { BodyText, Card, Chip, cx, Eyebrow, FilledIcon } from '@/ui';

import { clipSrc, type ShowcaseId } from '../content/showcase';
import { usePlayback } from '../hooks/use-playback';
import styles from './moves.module.css';

export interface PlayerExercise {
  id: ShowcaseId;
  media: string;
  label: string;
  name: string;
  kit: string;
  works: readonly string[];
  helps: readonly string[];
}

export interface PlayerCopy {
  choose: string;
  badge: string;
  works: string;
  helps: string;
  note: string;
  play: string;
  pause: string;
  alt: string;
}

/** Pick a move, watch it on the 3D body, see what it works. */
export function MovesPlayer({
  exercises,
  copy,
}: {
  exercises: readonly PlayerExercise[];
  copy: PlayerCopy;
}) {
  const [selectedId, setSelectedId] = useState<ShowcaseId | null>(null);
  const { isPlaying, toggle } = usePlayback();
  const current = exercises.find((e) => e.id === selectedId) ?? exercises[0];
  if (!current) return null;
  const name = { name: current.name };

  return (
    <div className={styles.player}>
      <div className={styles.picks} role="group" aria-label={copy.choose}>
        {exercises.map((exercise) => (
          <button
            key={exercise.id}
            type="button"
            className={cx(styles.pick, exercise.id === current.id && styles.pickOn)}
            aria-pressed={exercise.id === current.id}
            onClick={() => setSelectedId(exercise.id)}
          >
            {exercise.label}
          </button>
        ))}
      </div>
      <div className={styles.layout}>
        <div className={styles.screen}>
          <img
            src={clipSrc(current.media, isPlaying)}
            alt={fill(copy.alt, name)}
            width={520}
            height={520}
            loading="lazy"
            decoding="async"
          />
          <span className={styles.badge}>{fill(copy.badge, name)}</span>
          <button
            type="button"
            className={styles.play}
            aria-label={fill(isPlaying ? copy.pause : copy.play, name)}
            onClick={toggle}
          >
            <FilledIcon name={isPlaying ? 'pause' : 'play'} />
          </button>
        </div>
        <Card isCentered>
          <h3 className={styles.name} aria-live="polite">
            {current.name}
          </h3>
          <BodyText>{current.kit}</BodyText>
          <div className={styles.group}>
            <Eyebrow>{copy.works}</Eyebrow>
            <div className={styles.chips}>
              {current.works.map((muscle) => (
                <Chip key={muscle} tone="move">
                  {muscle}
                </Chip>
              ))}
            </div>
          </div>
          <div className={styles.group}>
            <Eyebrow>{copy.helps}</Eyebrow>
            <div className={styles.chips}>
              {current.helps.map((muscle) => (
                <Chip key={muscle} tone="quiet">
                  {muscle}
                </Chip>
              ))}
            </div>
          </div>
          <p className={styles.note}>{copy.note}</p>
        </Card>
      </div>
    </div>
  );
}
