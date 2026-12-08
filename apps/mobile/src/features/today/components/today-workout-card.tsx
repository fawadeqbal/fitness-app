import type { MuscleId, WorkoutPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import {
  BodyMap,
  Button,
  Card,
  DarkScope,
  IconBadge,
  PictureCard,
  sideForMuscles,
  SpotlightCard,
  Stack,
  Text,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { pictureFor } from '@/lib/exercise-picture';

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

/**
 * The screen's one primary action: start today's workout, as a picture card led by the first
 * move's 3D picture. Done, moved and rest-day variants keep the dark spotlight card.
 */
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
        scene="done"
        testID="today-done"
      />
    );
  }
  const muscles = mainMuscles(plan);
  const names = muscles.map((muscle) => t(`library.muscles.${muscle}`));
  const meta = t('today.workout.meta', {
    minutes: plan.estimatedMinutes,
    count: plan.items.length,
  });
  const [first] = plan.items;
  const picture = first ? pictureFor(first.exercise) : undefined;
  const actions = (
    <Stack gap="sm">
      <Button
        label={t('today.workout.start')}
        leadingIcon="play"
        size="lg"
        onPress={() => onStart(plan.id)}
        testID="start-workout"
      />
      {/* Wraps to one button per row when both labels don't fit (narrow phone, large text). */}
      <Stack direction="row" gap="sm" wrap>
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
  );
  if (picture) {
    return (
      <PictureCard
        size="hero"
        picture={picture}
        badge={t('look.today.workoutBadge')}
        title={plan.name[locale]}
        meta={meta}
        tags={names}
        testID="today-workout"
      >
        {actions}
      </PictureCard>
    );
  }
  return (
    <SpotlightCard
      title={plan.name[locale]}
      meta={meta}
      scene="glow"
      art={
        <DarkScope>
          <BodyMap
            side={sideForMuscles(muscles)}
            size="card"
            mode={{ kind: 'highlight', primary: muscles, secondary: [] }}
            accessibilityLabel={t('muscleMap.today.targets', { list: names.join(', ') })}
          />
        </DarkScope>
      }
      testID="today-workout"
    >
      {actions}
    </SpotlightCard>
  );
}
