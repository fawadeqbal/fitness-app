import type { WeeklySummary } from '@fitness/core';
import { Card, IconBadge, Pill, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface WeeklySummaryCardProps {
  summary: WeeklySummary;
}

/** Sunday and Monday on Today: the week in a few numbers, framed kindly. */
export function WeeklySummaryCard({ summary }: WeeklySummaryCardProps) {
  const { t } = useTranslation();
  const { week, mood, minutesMore, planned } = summary;
  const title = t(summary.isThisWeek ? 'retention.weekly.thisWeek' : 'retention.weekly.lastWeek');
  const message =
    mood === 'freshStart'
      ? t('retention.weekly.freshStart')
      : minutesMore > 0
        ? t(`retention.weekly.${mood}More`, { minutes: minutesMore })
        : t(`retention.weekly.${mood}`);
  return (
    <Card>
      <Stack gap="md">
        <Stack direction="row" gap="md" align="center">
          <IconBadge icon="calendar" tone="brand" />
          <Text variant="bodyStrong" accessibilityRole="header">
            {title}
          </Text>
        </Stack>
        <Text variant="body">{message}</Text>
        {mood === 'freshStart' ? null : (
          <Stack direction="row" gap="sm" wrap>
            <Pill tone="move" icon="streak">
              {t('retention.weekly.workouts', { count: week.workouts, planned })}
            </Pill>
            <Pill tone="brand" icon="timer">
              {t('retention.weekly.minutes', { count: week.minutes })}
            </Pill>
            {week.sets > 0 ? (
              <Pill tone="neutral" icon="checkCircle">
                {t('retention.weekly.sets', { count: week.sets })}
              </Pill>
            ) : null}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}
