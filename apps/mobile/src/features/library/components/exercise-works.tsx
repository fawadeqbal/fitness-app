import type { LibraryExercise, MuscleId } from '@fitness/core';
import { BodyMap, Card, Stack, Text, type BodySide } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const SIDES: readonly BodySide[] = ['front', 'back'];

interface ExerciseWorksProps {
  exercise: LibraryExercise;
  primaryNames: string;
  secondaryNames: string;
}

function MuscleLine({ label, names }: { label: string; names: string }) {
  return (
    <Stack gap="xxs">
      <Text variant="label" tone="tertiary">
        {label}
      </Text>
      <Text variant="calloutStrong">{names}</Text>
    </Stack>
  );
}

/** "What it works": the main and helping muscles on the body, front and back, with names. */
export function ExerciseWorks({ exercise, primaryNames, secondaryNames }: ExerciseWorksProps) {
  const { t } = useTranslation();
  const mode = {
    kind: 'highlight' as const,
    primary: exercise.primaryMuscles as readonly MuscleId[],
    secondary: exercise.secondaryMuscles as readonly MuscleId[],
  };
  return (
    <Card testID="exercise-works">
      <Text variant="bodyStrong" accessibilityRole="header">
        {t('muscleMap.guide.works')}
      </Text>
      <Stack direction="row" gap="md" align="center">
        <Stack direction="row" gap="xs">
          {SIDES.map((side) => (
            <BodyMap
              key={side}
              side={side}
              size="card"
              mode={mode}
              accessibilityLabel={t('muscleMap.guide.mapA11y', {
                side: t(`progress.muscles.${side}`),
                muscles: t('library.detail.bodyA11y', {
                  primary: primaryNames,
                  secondary: secondaryNames || t('library.noMuscle'),
                }),
              })}
            />
          ))}
        </Stack>
        <Stack grow gap="md">
          <MuscleLine label={t('muscleMap.guide.main')} names={primaryNames} />
          {secondaryNames ? (
            <MuscleLine label={t('muscleMap.guide.helps')} names={secondaryNames} />
          ) : null}
        </Stack>
      </Stack>
    </Card>
  );
}
