import {
  isStretch,
  QUICK_FOCUSES,
  quickPlanId,
  splitCommonLibrary,
  stretchesFor,
  type BodyArea,
  type LibraryExercise,
  type QuickFocus,
} from '@fitness/core';
import { BottomSheet, Button, Segmented, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGymKit } from '../hooks/use-gym-kit';
import { LibraryExerciseRow } from './library-exercise-row';

const isQuickFocus = (area: BodyArea): area is BodyArea & QuickFocus =>
  (QUICK_FOCUSES as readonly string[]).includes(area);

type Kind = 'strength' | 'stretch';
const KINDS: readonly Kind[] = ['strength', 'stretch'];

interface AreaSheetProps {
  area: BodyArea | undefined;
  exercises: readonly LibraryExercise[];
  onClose: () => void;
}

/**
 * A body area's moves in a sheet over the body: Strength (the common gym moves the person's gym
 * allows) or Stretch (stretches and mobility moves that reach the area). Cardio has no stretches.
 */
export function AreaSheet({ area, exercises, onClose }: AreaSheetProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const gymKit = useGymKit();
  const [kind, setKind] = useState<Kind>('strength');
  const strength = (
    splitCommonLibrary(exercises, gymKit).groups.find((group) => group.area === area)?.rows ?? []
  ).filter(({ exercise }) => !isStretch(exercise));
  const stretches =
    area && area !== 'cardio'
      ? stretchesFor(exercises, area).map((exercise) => ({ exercise, isTop: false }))
      : [];
  const hasKinds = stretches.length > 0;
  const shown = hasKinds && kind === 'stretch' ? stretches : strength;
  return (
    <BottomSheet
      isOpen={area !== undefined}
      title={area ? t(`gymLibrary.areas.${area}`) : ''}
      closeLabel={t('muscleMap.library.close')}
      onClose={onClose}
      testID="area-sheet"
      {...(hasKinds
        ? {
            toolbar: (
              <Segmented
                label={t('look.body.kind')}
                options={KINDS.map((value) => ({ value, label: t(`look.body.${value}`) }))}
                value={kind}
                onChange={setKind}
              />
            ),
          }
        : {})}
    >
      {area && isQuickFocus(area) && kind === 'strength' ? (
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
          {t(kind === 'stretch' ? 'look.body.noneStretch' : 'look.body.noneStrength')}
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
