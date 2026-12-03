import type { PlannedExercise } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import {
  Button,
  EmptyState,
  ErrorState,
  ExerciseRow,
  Screen,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { usePlan } from '../hooks/use-plans';

/** Every move in a planned workout before starting it: what, how much, and the muscles. */
export function WorkoutPreviewScreen({ planId }: { planId: string }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const plan = usePlan(planId);
  const start = () => router.replace({ pathname: '/workout/[planId]', params: { planId } });
  const describe = (item: PlannedExercise) => {
    if (item.kind === 'timed') {
      return t('preview.setsSeconds', { sets: item.sets, target: item.target });
    }
    return item.targetWeightKg === null
      ? t('preview.setsReps', { sets: item.sets, target: item.target })
      : t('preview.setsRepsWeight', {
          sets: item.sets,
          target: item.target,
          weight: item.targetWeightKg,
        });
  };

  return (
    <Screen
      title={t('preview.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      {...(plan.data
        ? {
            footer: (
              <Button label={t('preview.start')} size="lg" leadingIcon="play" onPress={start} />
            ),
          }
        : {})}
    >
      {plan.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
      {plan.isError ? (
        <ErrorState
          message={t('today.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void plan.refetch()}
        />
      ) : null}
      {plan.isSuccess && !plan.data ? (
        <EmptyState icon="event" title={t('errors.notFound')} body={t('preview.notFound')} />
      ) : null}
      {plan.data ? (
        <Stack gap="md">
          <Stack gap="xxs">
            <Text variant="display" accessibilityRole="header">
              {plan.data.name[locale]}
            </Text>
            <Text variant="body" tone="tertiary">
              {t('preview.meta', {
                minutes: plan.data.estimatedMinutes,
                week: plan.data.programWeek,
                day: plan.data.programDay,
              })}
            </Text>
          </Stack>
          {plan.data.items.map((item) => (
            <ExerciseRow
              key={item.exercise.id}
              title={item.exercise.name[locale]}
              subtitle={describe(item)}
              primary={item.exercise.primaryMuscles}
              secondary={item.exercise.secondaryMuscles}
              onPress={() =>
                router.push({
                  pathname: '/exercise/[exerciseId]',
                  params: { exerciseId: item.exercise.id },
                })
              }
            />
          ))}
        </Stack>
      ) : null}
    </Screen>
  );
}
