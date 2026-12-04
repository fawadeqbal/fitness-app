import {
  EXERCISE_CATEGORIES,
  KIT_ITEMS,
  MOVEMENT_PATTERNS,
  MUSCLE_IDS,
  filterExercises,
  type ExerciseFilter,
  type LibraryExercise,
  type MuscleId,
} from '@fitness/core';
import { BrowseCard, Stack, type IconBadgeTone, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useLibraryLabels } from '../hooks/use-library-labels';
import type { BrowseBy } from '../store/library-filter-store';
import { CATEGORY_ART, KIT_ICON, NO_KIT_ICON, PATTERN_ICON } from './library-art';

type CardArt = { icon: IconName; tone?: IconBadgeTone } | { muscle: MuscleId };
type Card = { key: string; facet: ExerciseFilter; title: string; note?: string; art: CardArt };

interface BrowseGridProps {
  by: BrowseBy;
  exercises: readonly LibraryExercise[];
  base: ExerciseFilter;
  onPick: (facet: ExerciseFilter) => void;
}

/** Ways into the library, each with how many moves it holds where the person trains. */
export function BrowseGrid({ by, exercises, base, onPick }: BrowseGridProps) {
  const { t } = useTranslation();
  const { locale } = useLibraryLabels();
  const cards: Card[] =
    by === 'category'
      ? EXERCISE_CATEGORIES.map((category) => ({
          key: category,
          facet: { category },
          title: t(`library.terms.category.${category}`),
          note: t(`library.terms.categoryNote.${category}`),
          art: CATEGORY_ART[category],
        }))
      : by === 'pattern'
        ? MOVEMENT_PATTERNS.map((pattern) => ({
            key: pattern,
            facet: { pattern },
            title: t(`library.terms.pattern.${pattern}`),
            art: { icon: PATTERN_ICON[pattern] },
          }))
        : by === 'muscle'
          ? MUSCLE_IDS.map((muscle) => ({
              key: muscle,
              facet: { muscle },
              title: t(`library.muscles.${muscle}`),
              art: { muscle },
            }))
          : [
              {
                key: 'none',
                facet: { kit: 'none' },
                title: t('library.noKit'),
                art: { icon: NO_KIT_ICON },
              },
              ...KIT_ITEMS.map((kit) => ({
                key: kit,
                facet: { kit },
                title: t(`library.terms.kit.${kit}`),
                art: { icon: KIT_ICON(kit) },
              })),
            ];
  const shown = cards
    .map((card) => ({
      card,
      count: filterExercises(exercises, { ...base, ...card.facet }, locale).length,
    }))
    .filter(({ count }) => count > 0);
  const isSingleColumn = by === 'category';
  const rows = isSingleColumn
    ? shown.map((item) => [item])
    : shown.flatMap((item, index) => (index % 2 === 0 ? [shown.slice(index, index + 2)] : []));
  return (
    <Stack gap="sm">
      {rows.map((row) => (
        <Stack key={row.map(({ card }) => card.key).join('-')} direction="row" gap="sm">
          {row.map(({ card, count }) => {
            const moves = t('library.moves', { count });
            const meta = card.note ? t('library.withNote', { note: card.note, moves }) : moves;
            const onPress = () => onPick(card.facet);
            return 'muscle' in card.art ? (
              <BrowseCard
                key={card.key}
                muscle={card.art.muscle}
                title={card.title}
                meta={meta}
                onPress={onPress}
              />
            ) : (
              <BrowseCard
                key={card.key}
                icon={card.art.icon}
                {...(card.art.tone ? { tone: card.art.tone } : {})}
                title={card.title}
                meta={meta}
                onPress={onPress}
              />
            );
          })}
        </Stack>
      ))}
    </Stack>
  );
}
