import { weekProgress, type DayTotal, type Weekday } from '@fitness/core';
import type { ReactNode } from 'react';
import { Card, Section, WeekStrip } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface WeekCardProps {
  /** Monday first. */
  minutesByDay: readonly DayTotal[];
  trainingDays: readonly Weekday[];
  at: number;
  /** More about the week under the strip, such as the weekly summary. */
  children?: ReactNode;
}

/** This week at a glance: a dot per day and how many of the planned workouts are done. */
export function WeekCard({ minutesByDay, trainingDays, at, children }: WeekCardProps) {
  const { t, i18n } = useTranslation();
  // The last day that has started is today; the days are Monday first, like Weekday.
  const today = minutesByDay.reduce<number>(
    (found, day, index) => (day.dayStart <= at ? index : found),
    0,
  ) as Weekday;
  const week = weekProgress(minutesByDay, trainingDays, today);
  const summary = t('muscleMap.today.weekSummary', { done: week.done, planned: week.planned });
  return (
    <Section title={t('layout.today.week')} meta={summary}>
      <Card>
        <WeekStrip
          accessibilityLabel={summary}
          days={minutesByDay.map((day, index) => ({
            label: new Date(day.dayStart).toLocaleDateString(i18n.language, { weekday: 'narrow' }),
            state: week.days[index] ?? 'rest',
          }))}
        />
      </Card>
      {children}
    </Section>
  );
}
