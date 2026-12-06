import {
  motionFor,
  QUICK_FOCUSES,
  quickPlanId,
  splitCommonLibrary,
  type BodyArea,
  type LibraryExercise,
  type QuickFocus,
} from '@fitness/core';
import { BottomSheet, Button, ChipGroup, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGymKit } from '../hooks/use-gym-kit';
import { LibraryExerciseRow } from './library-exercise-row';

const isQuickFocus = (area: BodyArea): area is BodyArea & QuickFocus =>
  (QUICK_FOCUSES as readonly string[]).includes(area);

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
  const router = useRouter();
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
      {area && isQuickFocus(area) ? (
        <Button
          label={t('play.quick.start', { area: t(`gymLibrary.areas.${area}`) })}
          leadingIcon="play"
          testID="area-quick-start"
          onPress={() => {
            onClose();
            router.push({ pathname: '/workout/[planId]', params: { planId: quickPlanId(area) } });
          }}
        />
      ) : null}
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
