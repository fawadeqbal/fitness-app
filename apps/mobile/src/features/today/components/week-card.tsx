import { weekProgress, type DayTotal, type Weekday } from '@fitness/core';
import { Card, Stack, Text, WeekStrip } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface WeekCardProps {
  /** Monday first. */
  minutesByDay: readonly DayTotal[];
  trainingDays: readonly Weekday[];
  at: number;
}

/** This week at a glance: a dot per day and how many of the planned workouts are done. */
export function WeekCard({ minutesByDay, trainingDays, at }: WeekCardProps) {
  const { t, i18n } = useTranslation();
  // The last day that has started is today; the days are Monday first, like Weekday.
  const today = minutesByDay.reduce<number>(
    (found, day, index) => (day.dayStart <= at ? index : found),
    0,
  ) as Weekday;
  const week = weekProgress(minutesByDay, trainingDays, today);
  const summary = t('muscleMap.today.weekSummary', { done: week.done, planned: week.planned });
  return (
    <Card>
      <Stack direction="row" justify="between" align="center">
        <Text variant="bodyStrong" accessibilityRole="header">
          {t('muscleMap.today.week')}
        </Text>
        <Text variant="label" tone="tertiary">
          {summary}
        </Text>
      </Stack>
      <WeekStrip
        accessibilityLabel={summary}
        days={minutesByDay.map((day, index) => ({
          label: new Date(day.dayStart).toLocaleDateString(i18n.language, { weekday: 'narrow' }),
          state: week.days[index] ?? 'rest',
        }))}
      />
    </Card>
  );
}
