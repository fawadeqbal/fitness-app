import {
  motionFor,
  REST_ENDING_SEC,
  REST_EXTEND_SEC,
  toClock,
  type PlannedExercise,
} from '@fitness/core';
import { Button, Card, Icon, RestRing, sideForMuscles, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

interface RestPanelProps {
  secondsLeft: number;
  restSec: number;
  /** The next set: its exercise, shown moving in 3D, and set label, e.g. "Set 1 of 3". */
  next: { name: string; setLabel: string; exercise: PlannedExercise['exercise'] };
  /** After an exercise's last set: its name and the muscles it worked. */
  finished: { name: string; muscles: string } | null;
  onExtend: (sec: number) => void;
  onSkip: () => void;
}

export function RestPanel({
  secondsLeft,
  restSec,
  next,
  finished,
  onExtend,
  onSkip,
}: RestPanelProps) {
  const { t } = useTranslation();
  // Blue while resting; orange in the last seconds so you know to get under the bar.
  const isEnding = secondsLeft > 0 && secondsLeft <= REST_ENDING_SEC;
  return (
    <Stack gap="lg" justify="center" grow>
      <Stack gap="lg" align="center">
        {finished ? (
          <Stack gap="xxs" align="center" testID="exercise-done">
            <Stack direction="row" gap="xs" align="center">
              <Icon name="check" size="md" tone="move" />
              <Text variant="bodyLargeStrong" accessibilityRole="header">
                {t('muscleMap.player.exerciseDone')}
              </Text>
            </Stack>
            <Text variant="label" tone="secondary" align="center">
              {`${finished.name} · ${t('muscleMap.player.exerciseDoneA11y', { list: finished.muscles })}`}
            </Text>
          </Stack>
        ) : (
          <Text variant="bodyLargeStrong" tone="secondary">
            {t('player.rest')}
          </Text>
        )}
        <RestRing
          progress={restSec > 0 ? secondsLeft / restSec : 0}
          isEnding={isEnding}
          accessibilityLabel={t('player.restA11y', { seconds: secondsLeft })}
        >
          <Text variant="numericXL">{toClock(secondsLeft)}</Text>
          {isEnding ? (
            <Text variant="labelStrong" tone="move">
              {t('muscleMap.player.getReady')}
            </Text>
          ) : (
            <Text variant="label" tone="tertiary">
              {t('muscleMap.player.restOf', { total: toClock(restSec) })}
            </Text>
          )}
        </RestRing>
      </Stack>
      <Card padding="md">
        <Stack direction="row" justify="between" align="center">
          <Text variant="labelStrong" tone="tertiary">
            {t('muscleMap.player.upNext')}
          </Text>
          <Text variant="label" tone="secondary">
            {next.setLabel}
          </Text>
        </Stack>
        <Body3D
          side={sideForMuscles(next.exercise.primaryMuscles)}
          size="sm"
          scene={{
            kind: 'exercise',
            motionId: motionFor(next.exercise),
            primary: next.exercise.primaryMuscles,
            secondary: next.exercise.secondaryMuscles,
          }}
          accessibilityLabel={next.name}
        />
        <Text variant="bodyStrong">{next.name}</Text>
      </Card>
      <Stack direction="row" gap="md">
        <Stack grow>
          <Button
            label={t('player.addRest', { seconds: REST_EXTEND_SEC })}
            variant="secondary"
            size="player"
            onPress={() => onExtend(REST_EXTEND_SEC)}
          />
        </Stack>
        <Stack grow>
          <Button label={t('player.skipRest')} variant="secondary" size="player" onPress={onSkip} />
        </Stack>
      </Stack>
    </Stack>
  );
}
