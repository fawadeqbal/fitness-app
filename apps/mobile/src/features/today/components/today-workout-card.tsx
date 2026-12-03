import type { WorkoutPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Button, Card, EmptyState, Icon, Stack, Text } from '@fitness/ui';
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
      <Card variant="outlined">
        <EmptyState icon="today" title={t('today.restDay.title')} body={t('today.restDay.body')} />
      </Card>
    );
  }
  if (isDone) {
    return (
      <Card variant="eat">
        <Stack direction="row" gap="md" align="center">
          <Icon name="check" size="xl" tone="success" />
          <Stack grow>
            <Text variant="title">{t('today.workout.doneTitle')}</Text>
            <Text variant="body" tone="secondary">
              {t('today.workout.doneBody')}
            </Text>
          </Stack>
        </Stack>
      </Card>
    );
  }
  return (
    <Card variant="move">
      <Text variant="label" tone="move">
        {t('today.workout.eyebrow', { week: plan.programWeek, day: plan.programDay })}
      </Text>
      <Text variant="headline" accessibilityRole="header">
        {plan.name[locale]}
      </Text>
      <Text variant="body" tone="secondary">
        {t('today.workout.meta', { minutes: plan.estimatedMinutes, count: plan.items.length })}
      </Text>
      <Button
        label={t('today.workout.start')}
        leadingIcon="play"
        size="lg"
        onPress={() => onStart(plan.id)}
        testID="start-workout"
      />
    </Card>
  );
}
