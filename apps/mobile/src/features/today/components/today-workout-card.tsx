import type { WorkoutPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Button, Card, EmptyState, HeroCard, IconBadge, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface TodayWorkoutCardProps {
  plan: WorkoutPlan | null;
  isDone: boolean;
  onStart: (planId: string) => void;
}

/** The screen's one primary action: start today's workout. Done and rest-day variants included. */
export function TodayWorkoutCard({ plan, isDone, onStart }: TodayWorkoutCardProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;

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
    >
      <Button
        label={t('today.workout.start')}
        leadingIcon="play"
        onPress={() => onStart(plan.id)}
        testID="start-workout"
      />
    </HeroCard>
  );
}
