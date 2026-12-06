import { siteCopy, type Locale } from '@fitness/i18n';

import { Section, SectionHead } from '@/ui';

import { SHOWCASE } from '../content/showcase';
import { MovesPlayer } from './moves-player';

export function MovesSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale];
  const moves = copy.moves;
  const exercises = SHOWCASE.map((exercise) => ({
    id: exercise.id,
    media: exercise.media,
    ...moves.exercises[exercise.id],
    works: exercise.works.map((muscle) => copy.muscles[muscle]),
    helps: exercise.helps.map((muscle) => copy.muscles[muscle]),
  }));
  return (
    <Section id="moves" tone="alt" labelledBy="moves-title">
      <SectionHead
        eyebrow={moves.eyebrow}
        title={moves.title}
        titleId="moves-title"
        lead={moves.lead}
        isHot
      />
      <MovesPlayer
        exercises={exercises}
        copy={{
          choose: moves.choose,
          badge: moves.badge,
          works: moves.works,
          helps: moves.helps,
          note: moves.note,
          play: moves.play,
          pause: moves.pause,
          alt: moves.alt,
        }}
      />
    </Section>
  );
}
