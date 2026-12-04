import { filterExercises, MUSCLE_IDS, type LibraryExercise, type MuscleId } from '@fitness/core';
import {
  Button,
  Card,
  ChipGroup,
  MUSCLE_SIDE,
  Segmented,
  Stack,
  Text,
  type BodySide,
} from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

import { useLibraryLabels } from '../hooks/use-library-labels';
import { useLibraryFilterStore } from '../store/library-filter-store';
import { LibraryExerciseRow } from './library-exercise-row';

const SIDES: readonly BodySide[] = ['front', 'back'];

/**
 * Tap a muscle on the 3D body to see its moves. The muscle list is the same choice for anyone
 * who prefers a list; with a screen reader on, the body itself is the labelled 2D map.
 */
export function BodyExplorer({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const { locale } = useLibraryLabels();
  const { filter, patch } = useLibraryFilterStore();
  const [chosenSide, setSide] = useState<BodySide>('front');
  const [isListOpen, setListOpen] = useState(false);
  const muscle = filter.muscle;
  // Picking a muscle from the list turns the body to the side that shows it.
  const side = muscle ? MUSCLE_SIDE[muscle] : chosenSide;
  const name = (id: MuscleId) => t(`library.muscles.${id}`);
  const select = (id: MuscleId | undefined) => patch({ muscle: id === muscle ? undefined : id });
  const moves = muscle ? filterExercises(exercises, { muscle, place: filter.place }, locale) : [];

  return (
    <Stack gap="md">
      <Card>
        <Text variant="label" tone="tertiary">
          {t('library.tapHint')}
        </Text>
        <Body3D
          scene={{ kind: 'select', selected: muscle ? [muscle] : [] }}
          side={side}
          onTap={select}
          accessibilityLabel={t('library.bodyA11y', {
            side: t(`library.${side}`),
            muscle: muscle ? name(muscle) : t('library.noMuscle'),
          })}
        />
        <Stack align="center">
          <Segmented
            label={t('library.side')}
            isCompact
            options={SIDES.map((value) => ({ value, label: t(`library.${value}`) }))}
            value={side}
            onChange={(value) => {
              setSide(value);
              if (muscle && MUSCLE_SIDE[muscle] !== value) patch({ muscle: undefined });
            }}
          />
        </Stack>
      </Card>
      <Card>
        <Button
          label={t('library.musclesList')}
          variant="ghost"
          leadingIcon={isListOpen ? 'remove' : 'add'}
          onPress={() => setListOpen(!isListOpen)}
        />
        {isListOpen ? (
          <ChipGroup
            label={t('library.muscle')}
            options={MUSCLE_IDS.map((id) => ({ value: id, label: name(id) }))}
            value={muscle}
            onChange={select}
            isClearable
          />
        ) : null}
      </Card>
      {muscle ? (
        <Stack gap="sm">
          <Text variant="title" accessibilityRole="header">
            {t('library.musclesFor', { muscle: name(muscle) })}
          </Text>
          {moves.map((exercise) => (
            <LibraryExerciseRow key={exercise.id} exercise={exercise} highlight={muscle} />
          ))}
        </Stack>
      ) : null}
    </Stack>
  );
}
