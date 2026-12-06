import { motionFor, type LibraryExercise } from '@fitness/core';
import { Card, DarkScope, IconButton, Pill, Stack, Text, type BodySide } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

/**
 * The 3D stage: the shared body plays the move when it has a motion for it, and lights the
 * muscles otherwise (the Pro body adds the rest). Dark, like the prototype's stage.
 */
interface ExerciseStageProps {
  exercise: LibraryExercise;
  /** The muscles in words, for the body's label. */
  primaryNames: string;
  secondaryNames: string;
}

export function ExerciseStage({ exercise, primaryNames, secondaryNames }: ExerciseStageProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [side, setSide] = useState<BodySide>('front');
  const motionId = motionFor(exercise);
  return (
    <>
      <DarkScope>
        <Card>
          <Stack direction="row" justify="between" align="center">
            <Pill icon="view3d">
              {t(motionId ? 'library.detail.moving' : 'library.detail.musclesOnly')}
            </Pill>
            <Stack direction="row" gap="xs">
              <IconButton
                icon="repeat"
                accessibilityLabel={t(
                  side === 'front' ? 'library.detail.showBack' : 'library.detail.showFront',
                )}
                onPress={() => setSide(side === 'front' ? 'back' : 'front')}
              />
              <IconButton
                icon="fullscreen"
                accessibilityLabel={t('body3d.viewer.open')}
                onPress={() =>
                  router.push({
                    pathname: '/exercise/view/[exerciseId]',
                    params: { exerciseId: exercise.id },
                  })
                }
                testID="open-viewer"
              />
            </Stack>
          </Stack>
          <Body3D
            scene={{
              kind: 'exercise',
              motionId,
              primary: exercise.primaryMuscles,
              secondary: exercise.secondaryMuscles,
            }}
            side={side}
            hasControls
            accessibilityLabel={t('library.detail.bodyA11y', {
              primary: primaryNames,
              secondary: secondaryNames || t('library.noMuscle'),
            })}
          />
          <Pill icon="timer">
            {t(
              exercise.setKind === 'timed'
                ? 'library.detail.breathTimed'
                : 'library.detail.breathReps',
            )}
          </Pill>
        </Card>
      </DarkScope>
      {motionId ? null : (
        <Text variant="label" tone="tertiary">
          {t('library.detail.proNote')}
        </Text>
      )}
    </>
  );
}
