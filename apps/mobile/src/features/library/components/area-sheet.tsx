import { motionFor, splitCommonLibrary, type BodyArea, type LibraryExercise } from '@fitness/core';
import { BottomSheet, ChipGroup, Text } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGymKit } from '../hooks/use-gym-kit';
import { LibraryExerciseRow } from './library-exercise-row';

type Show = 'all' | 'popular' | 'threeD';
const SHOWS: readonly Show[] = ['all', 'popular', 'threeD'];

interface AreaSheetProps {
  area: BodyArea | undefined;
  exercises: readonly LibraryExercise[];
  onClose: () => void;
}

/** A body area's common gym moves the person's gym allows, in a sheet over the body map. */
export function AreaSheet({ area, exercises, onClose }: AreaSheetProps) {
  const { t } = useTranslation();
  const gymKit = useGymKit();
  const [show, setShow] = useState<Show>('all');
  const rows =
    splitCommonLibrary(exercises, gymKit).groups.find((group) => group.area === area)?.rows ?? [];
  const shown = rows.filter(
    ({ exercise, isTop }) =>
      show === 'all' || (show === 'popular' ? isTop : motionFor(exercise) !== null),
  );
  return (
    <BottomSheet
      isOpen={area !== undefined}
      title={area ? t(`gymLibrary.areas.${area}`) : ''}
      subtitle={t('muscleMap.library.count', { count: rows.length })}
      closeLabel={t('muscleMap.library.close')}
      onClose={onClose}
      testID="area-sheet"
      toolbar={
        <ChipGroup
          label={t('muscleMap.library.show.label')}
          options={SHOWS.map((value) => ({ value, label: t(`muscleMap.library.show.${value}`) }))}
          value={show}
          onChange={(value) => setShow(value ?? 'all')}
          isScrollable
        />
      }
    >
      {shown.length === 0 ? (
        <Text variant="callout" tone="tertiary">
          {t('muscleMap.library.emptyFilter')}
        </Text>
      ) : (
        shown.map(({ exercise, isTop }) => (
          <LibraryExerciseRow
            key={exercise.id}
            exercise={exercise}
            isTop={isTop}
            onOpen={onClose}
          />
        ))
      )}
    </BottomSheet>
  );
}
