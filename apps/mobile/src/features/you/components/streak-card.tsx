import { sessionsNeededPerWeek, type StreakWeek } from '@fitness/core';
import { Card, Icon, IconBadge, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface StreakCardProps {
  streak: number;
  weeks: readonly StreakWeek[];
  plannedPerWeek: number;
}

/** The weekly streak with mercy, and the last four weeks: kept ones show a tick, not just colour. */
export function StreakCard({ streak, weeks, plannedPerWeek }: StreakCardProps) {
  const { t } = useTranslation();
  const label = (index: number) => {
    const ago = weeks.length - 1 - index;
    return ago === 0 ? t('you.weekLabel') : t('you.weekAgo', { count: ago });
  };
  return (
    <Card>
      <Stack gap="md">
        <Stack direction="row" gap="md" align="center">
          <IconBadge icon="streak" tone="move" size="lg" isFilled />
          <Stack grow gap="xxs">
            <Text variant="title">{t('you.streakTitle', { count: streak })}</Text>
            <Text variant="label" tone="tertiary">
              {t('you.streakRule', {
                needed: sessionsNeededPerWeek(plannedPerWeek),
                planned: plannedPerWeek,
              })}
            </Text>
          </Stack>
        </Stack>
        <Stack direction="row" gap="sm">
          {weeks.map((week, index) => (
            <Stack
              key={week.week}
              grow
              align="center"
              gap="xxs"
              padding="sm"
              accessible
              accessibilityLabel={t('you.weekA11y', {
                label: label(index),
                done: week.sessions,
                needed: week.needed,
                state: week.isKept ? t('you.weekKept') : t('you.weekOpen'),
              })}
            >
              <Icon
                name={week.isKept ? 'checkCircle' : 'remove'}
                size="lg"
                tone={week.isKept ? 'move' : 'tertiary'}
                isFilled={week.isKept}
              />
              <Text variant="labelStrong">{`${week.sessions}/${week.needed}`}</Text>
              <Text variant="caption" tone="tertiary" align="center">
                {label(index)}
              </Text>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
