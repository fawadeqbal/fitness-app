import type { DayTotal } from '@fitness/core';
import { BarChart, ChartCard } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { isSameLocalDay } from '@/lib/day';

interface WeekActivityCardProps {
  minutesByDay: readonly DayTotal[];
  goalMin: number;
}

/** Active minutes Monday to Sunday, with the daily goal as a line. */
export function WeekActivityCard({ minutesByDay, goalMin }: WeekActivityCardProps) {
  const { t, i18n } = useTranslation();
  const at = now();
  const dayName = (dayStart: number) =>
    new Date(dayStart).toLocaleDateString(i18n.language, { weekday: 'short' });
  const total = minutesByDay.reduce((sum, day) => sum + day.total, 0);
  if (total === 0) {
    return (
      <ChartCard
        title={t('progress.activity.title')}
        emptyMessage={t('play.activity.emptyTitle')}
      />
    );
  }
  return (
    <ChartCard
      title={t('progress.activity.title')}
      caption={t('progress.activity.summary', { total, goal: goalMin })}
    >
      <BarChart
        tone="move"
        goal={goalMin}
        bars={minutesByDay.map((day) => ({
          label: dayName(day.dayStart),
          value: day.total,
          isCurrent: isSameLocalDay(day.dayStart, at),
        }))}
        accessibilityLabel={t('progress.activity.a11y', {
          days: minutesByDay.map((day) => `${dayName(day.dayStart)} ${day.total}`).join(', '),
        })}
      />
    </ChartCard>
  );
}
