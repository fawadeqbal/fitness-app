import type { MuscleId, WorkoutPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Button, Card, EmptyState, HeroCard, IconBadge, Pill, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const MAX_MUSCLE_TAGS = 5;

/** The session's main muscles, in the order the moves come, without repeats. */
const mainMuscles = (plan: WorkoutPlan): MuscleId[] =>
  [...new Set(plan.items.flatMap((item) => item.exercise.primaryMuscles))].slice(
    0,
    MAX_MUSCLE_TAGS,
  );

interface TodayWorkoutCardProps {
  plan: WorkoutPlan | null;
  isDone: boolean;
  /** Today's workout was moved to tomorrow (undo brings it back). */
  isMoved: boolean;
  onStart: (planId: string) => void;
  onPreview: (planId: string) => void;
  onMoveToTomorrow: () => void;
  onUndoMove: () => void;
}

/** The screen's one primary action: start today's workout. Done, moved and rest-day variants. */
export function TodayWorkoutCard({
  plan,
  isDone,
  isMoved,
  onStart,
  onPreview,
  onMoveToTomorrow,
  onUndoMove,
}: TodayWorkoutCardProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;

  if (isMoved) {
    return (
      <Card>
        <Stack direction="row" gap="lg" align="center">
          <IconBadge icon="event" tone="neutral" size="lg" />
          <Stack grow gap="xxs">
            <Text variant="title">{t('todayExtras.movedTitle')}</Text>
            <Text variant="label" tone="tertiary">
              {t('todayExtras.movedBody')}
            </Text>
          </Stack>
          <Button label={t('common.undo')} variant="ghost" size="sm" onPress={onUndoMove} />
        </Stack>
      </Card>
    );
  }
  if (!plan) {
    return (
      <Card>
        <EmptyState icon="event" title={t('today.restDay.title')} body={t('today.restDay.body')} />
      </Card>
    );
  }
  if (isDone) {
    return (
      <Card>
        <Stack direction="row" gap="lg" align="center">
          <IconBadge icon="check" tone="success" size="lg" />
          <Stack grow gap="xxs">
            <Text variant="title">{t('today.workout.doneTitle')}</Text>
            <Text variant="label" tone="tertiary">
              {t('today.workout.doneBody')}
            </Text>
          </Stack>
        </Stack>
      </Card>
    );
  }
  return (
    <HeroCard
      eyebrow={t('today.workout.eyebrow', { week: plan.programWeek, day: plan.programDay })}
      title={plan.name[locale]}
      meta={t('today.workout.meta', { minutes: plan.estimatedMinutes, count: plan.items.length })}
      details={
        <Stack direction="row" gap="xs" wrap>
          {mainMuscles(plan).map((muscle) => (
            <Pill key={muscle} tone="surface">
              {t(`onboarding.muscles.${muscle}`)}
            </Pill>
          ))}
        </Stack>
      }
    >
      <Stack gap="sm">
        <Button
          label={t('today.workout.start')}
          leadingIcon="play"
          onPress={() => onStart(plan.id)}
          testID="start-workout"
        />
        <Stack direction="row" gap="sm">
          <Stack grow>
            <Button
              label={t('todayExtras.preview')}
              variant="secondary"
              leadingIcon="visibility"
              onPress={() => onPreview(plan.id)}
            />
          </Stack>
          <Stack grow>
            <Button
              label={t('todayExtras.tomorrow')}
              variant="secondary"
              leadingIcon="event"
              onPress={onMoveToTomorrow}
            />
          </Stack>
        </Stack>
      </Stack>
    </HeroCard>
  );
}
