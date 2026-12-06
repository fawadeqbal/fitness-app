import { addDays, DAYS_PER_WEEK, weekStartOf, type AgendaDay } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { EmptyState, ErrorState, ListRow, Screen, Skeleton, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useExercises } from '@/features/library';
import { useAgenda } from '@/features/plan';
import { reportError } from '@/lib/report-error';

import { useAddToDay, workoutOn } from '../hooks/use-add-to-day';
import { useDayLabels } from '../hooks/use-day-labels';
import { useEntryName } from '../hooks/use-entry-name';

/** Exercise guide -> "Add to a workout": pick a day from today to the end of next week. */
export function AddExerciseScreen({ exerciseId }: { exerciseId: string }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const labels = useDayLabels();
  const nameOf = useEntryName();
  const thisWeek = weekStartOf(labels.today);
  const current = useAgenda(thisWeek);
  const next = useAgenda(addDays(thisWeek, DAYS_PER_WEEK));
  const exercises = useExercises();
  const addToDay = useAddToDay();
  const exercise = exercises.data?.find((candidate) => candidate.id === exerciseId);
  const days = [...(current.data ?? []), ...(next.data ?? [])].filter(
    (day) => day.day >= labels.today,
  );
  const isPending = current.isPending || next.isPending || exercises.isPending;
  const isError = current.isError || next.isError || exercises.isError;

  const describe = (day: AgendaDay): { subtitle: string; isIn: boolean } => {
    const own = workoutOn(day);
    if (own) {
      const isIn = own.moves.some((move) => move.exerciseId === exerciseId);
      return {
        subtitle: t(isIn ? 'planner.addExercise.already' : 'planner.addExercise.joinWorkout', {
          name: nameOf(own),
        }),
        isIn,
      };
    }
    if (day.plan) {
      return {
        subtitle: t('planner.addExercise.joinPlan', { name: day.plan.name[locale] }),
        isIn: false,
      };
    }
    return { subtitle: t('planner.addExercise.newWorkout'), isIn: false };
  };
  const pick = (day: AgendaDay) => {
    if (!exercise) return;
    addToDay
      .mutateAsync({ exercise, day })
      .then((entryId) =>
        router.replace({ pathname: '/plan/workout/[entryId]', params: { entryId } }),
      )
      .catch(reportError);
  };

  return (
    <Screen
      title={t('planner.addExercise.title')}
      onBack={router.back}
      backLabel={t('common.back')}
    >
      {isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={6} /> : null}
      {isError ? (
        <ErrorState
          message={t('planAhead.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => {
            void current.refetch();
            void next.refetch();
          }}
        />
      ) : null}
      {!isPending && !isError && !exercise ? (
        <EmptyState icon="search" title={t('library.detail.notFound')} body="" />
      ) : null}
      {exercise ? (
        <Text variant="body" tone="secondary">
          {t('planner.addExercise.intro', { name: exercise.name[locale] })}
        </Text>
      ) : null}
      {exercise
        ? days.map((day) => {
            const { subtitle, isIn } = describe(day);
            return (
              <ListRow
                key={day.day}
                icon={isIn ? 'checkCircle' : 'calendar'}
                title={labels.long(day.day)}
                subtitle={subtitle}
                testID={`add-to-${day.day}`}
                {...(isIn ? {} : { onPress: () => pick(day) })}
              />
            );
          })
        : null}
    </Screen>
  );
}
