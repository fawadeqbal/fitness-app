import type { Locale, MuscleId } from '@fitness/core';
import {
  BodyMap,
  Card,
  CoachMark,
  EmptyState,
  ErrorState,
  MUSCLE_SIDE,
  Screen,
  SectionHeader,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useExercise } from '../hooks/use-exercises';

/** One exercise: the muscles it works on the body, how to do it, and a coach tip. */
export function ExerciseScreen({ exerciseId }: { exerciseId: string }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const locale: Locale = i18n.language === 'ur' ? 'ur' : 'en';
  const { data: exercise, isPending, isError, refetch } = useExercise(exerciseId);
  const names = (muscles: readonly MuscleId[]) =>
    muscles.map((muscle) => t(`library.muscles.${muscle}`)).join(', ');

  if (isPending) {
    return (
      <Screen>
        <Skeleton accessibilityLabel={t('common.loading')} lines={6} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={t('library.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }
  if (!exercise) {
    return (
      <Screen>
        <EmptyState
          icon="search"
          title={t('library.detail.notFound')}
          body=""
          action={{ label: t('library.detail.back'), onPress: () => router.back() }}
        />
      </Screen>
    );
  }
  const firstPrimary = exercise.primaryMuscles[0];
  const side = firstPrimary ? MUSCLE_SIDE[firstPrimary] : 'front';
  return (
    <Screen title={exercise.name[locale]} onBack={router.back} backLabel={t('common.back')}>
      <Stack gap="xs">
        <Text variant="label" tone="tertiary">
          {t('library.detail.meta', {
            equipment: t(`library.equipmentNames.${exercise.equipment}`),
            level: t(`library.levels.${exercise.level}`),
          })}
        </Text>
      </Stack>
      <Card>
        <BodyMap
          side={side}
          mode={{
            kind: 'highlight',
            primary: exercise.primaryMuscles,
            secondary: exercise.secondaryMuscles,
          }}
          accessibilityLabel={t('library.detail.bodyA11y', {
            primary: names(exercise.primaryMuscles),
            secondary: names(exercise.secondaryMuscles) || t('library.noMuscle'),
          })}
        />
        <Stack gap="xxs">
          <Text variant="label" tone="tertiary">
            {t('library.detail.primary')}
          </Text>
          <Text variant="bodyStrong">{names(exercise.primaryMuscles)}</Text>
        </Stack>
        {exercise.secondaryMuscles.length > 0 ? (
          <Stack gap="xxs">
            <Text variant="label" tone="tertiary">
              {t('library.detail.secondary')}
            </Text>
            <Text variant="callout" tone="secondary">
              {names(exercise.secondaryMuscles)}
            </Text>
          </Stack>
        ) : null}
      </Card>
      {exercise.steps.length > 0 ? (
        <Stack gap="sm">
          <SectionHeader title={t('library.detail.steps')} />
          {exercise.steps.map((step, index) => (
            <Text key={step.en} variant="callout" tone="secondary">
              {t('library.detail.step', { number: index + 1, text: step[locale] })}
            </Text>
          ))}
        </Stack>
      ) : null}
      <Card variant="brand">
        <Stack direction="row" gap="md">
          <CoachMark size="md" />
          <Stack gap="xxs" grow>
            <Text variant="labelStrong" tone="onBrandSoft">
              {t('library.detail.tip')}
            </Text>
            <Text variant="callout">{exercise.tip[locale]}</Text>
          </Stack>
        </Stack>
      </Card>
    </Screen>
  );
}
