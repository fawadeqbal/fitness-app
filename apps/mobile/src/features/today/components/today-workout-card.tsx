import type { MuscleId, WorkoutPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import {
  BodyMap,
  Button,
  Card,
  DarkScope,
  IconBadge,
  sideForMuscles,
  SpotlightCard,
  Stack,
  Text,
} from '@fitness/ui';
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
      <SpotlightCard
        eyebrow={t('muscleMap.today.restEyebrow')}
        eyebrowIcon="night"
        title={t('muscleMap.today.restTitle')}
        body={t('muscleMap.today.restBody')}
        scene="rest"
        testID="today-rest"
      />
    );
  }
  if (isDone) {
    return (
      <SpotlightCard
        eyebrow={t('muscleMap.today.doneEyebrow')}
        eyebrowIcon="check"
        title={t('today.workout.doneTitle')}
        body={t('today.workout.doneBody')}
        scene="done"
        testID="today-done"
      />
    );
  }
  const muscles = mainMuscles(plan);
  const names = muscles.map((muscle) => t(`library.muscles.${muscle}`)).join(', ');
  return (
    <SpotlightCard
      eyebrow={t('today.workout.eyebrow', { week: plan.programWeek, day: plan.programDay })}
      title={plan.name[locale]}
      meta={t('today.workout.meta', { minutes: plan.estimatedMinutes, count: plan.items.length })}
      body={t('muscleMap.today.targets', { list: names })}
      scene="glow"
      art={
        <DarkScope>
          <BodyMap
            side={sideForMuscles(muscles)}
            size="card"
            mode={{ kind: 'highlight', primary: muscles, secondary: [] }}
            accessibilityLabel={t('muscleMap.today.targets', { list: names })}
          />
        </DarkScope>
      }
      testID="today-workout"
    >
      <Stack gap="sm">
        <Button
          label={t('today.workout.start')}
          leadingIcon="play"
          variant="spotlight"
          onPress={() => onStart(plan.id)}
          testID="start-workout"
        />
        {/* Wraps to one button per row when both labels don't fit (narrow phone, large text). */}
        <Stack direction="row" gap="sm" wrap>
          <Stack grow>
            <Button
              label={t('todayExtras.preview')}
              variant="spotlightTint"
              leadingIcon="visibility"
              onPress={() => onPreview(plan.id)}
            />
          </Stack>
          <Stack grow>
            <Button
              label={t('todayExtras.tomorrow')}
              variant="spotlightTint"
              leadingIcon="event"
              onPress={onMoveToTomorrow}
            />
          </Stack>
        </Stack>
      </Stack>
    </SpotlightCard>
  );
}
