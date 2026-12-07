import { activeDayCount, calendarWeeks, MS_PER_DAY, type DayTotal } from '@fitness/core';
import { CalendarHeat, Card, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';

interface TrainingCalendarCardProps {
  /** Oldest first, Monday to Sunday, whole weeks (from the activity summary). */
  days: readonly DayTotal[];
  goalMin: number;
  weeks: number;
}

/** A Monday in the past, used only to name the days of the week in the person's language. */
const A_MONDAY = Date.UTC(2024, 0, 1);
const DAYS_IN_WEEK = 7;

/** About three months of training at a glance: a square per day, darker for longer sessions. */
export function TrainingCalendarCard({ days, goalMin, weeks }: TrainingCalendarCardProps) {
  const { t, i18n } = useTranslation();
  const count = activeDayCount(days);
  const dayLabels = Array.from({ length: DAYS_IN_WEEK }, (_, index) =>
    new Date(A_MONDAY + index * MS_PER_DAY).toLocaleDateString(i18n.language, {
      weekday: 'narrow',
      timeZone: 'UTC',
    }),
  );
  return (
    <Card>
      <Stack direction="row" justify="between" align="center" gap="sm" wrap>
        <Text variant="bodyStrong" accessibilityRole="header">
          {t('visuals.calendar.title')}
        </Text>
        <Text variant="label" tone="tertiary">
          {t('visuals.calendar.summary', { count, weeks })}
        </Text>
      </Stack>
      {count === 0 ? (
        // An empty grid is a big blank: say what will fill it instead.
        <Text variant="label" tone="tertiary">
          {t('visuals.calendar.empty')}
        </Text>
      ) : (
        <CalendarHeat
          weeks={calendarWeeks(days, goalMin, now())}
          dayLabels={dayLabels}
          accessibilityLabel={t('visuals.calendar.a11y', { count, weeks })}
        />
      )}
    </Card>
  );
}
