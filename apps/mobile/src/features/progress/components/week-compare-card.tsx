import type { PeriodTotals, WeekComparison } from '@fitness/core';
import { Card, Icon, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

type Metric = keyof PeriodTotals;
const METRICS: readonly (readonly [Metric, Metric])[] = [
  ['workouts', 'minutes'],
  ['sets', 'volumeKg'],
];
const LABEL_KEY = {
  workouts: 'play.week.workouts',
  minutes: 'play.week.minutes',
  sets: 'play.week.sets',
  volumeKg: 'play.week.volume',
} as const satisfies Readonly<Record<Metric, string>>;

const isEmpty = (totals: PeriodTotals) => Object.values(totals).every((value) => value === 0);

/** This week so far next to last week: four numbers, with an up mark (and words) when ahead. */
export function WeekCompareCard({ week }: { week: WeekComparison }) {
  const { t, i18n } = useTranslation();
  const format = (metric: Metric, value: number) => {
    const number = value.toLocaleString(i18n.language);
    return metric === 'volumeKg' ? t('play.week.volumeValue', { value: number }) : number;
  };
  const isFirstWeek = isEmpty(week.lastWeek);
  return (
    <Card>
      <Stack gap="xxs">
        <Text variant="bodyStrong" accessibilityRole="header">
          {t('play.week.title')}
        </Text>
        <Text variant="label" tone="tertiary">
          {isFirstWeek ? t('play.week.firstWeek') : t('play.week.hint')}
        </Text>
      </Stack>
      {METRICS.map((pair) => (
        <Stack key={pair.join('-')} direction="row" gap="md">
          {pair.map((metric) => {
            const value = week.thisWeek[metric];
            const last = week.lastWeek[metric];
            const isUp = !isFirstWeek && value > last;
            return (
              <Stack
                key={metric}
                isEqual
                gap="xxs"
                accessible
                accessibilityLabel={[
                  `${t(LABEL_KEY[metric])} ${format(metric, value)}`,
                  isFirstWeek ? '' : t('play.week.last', { value: format(metric, last) }),
                  isUp ? t('play.week.up') : '',
                ]
                  .filter(Boolean)
                  .join(', ')}
              >
                <Text variant="label" tone="tertiary">
                  {t(LABEL_KEY[metric])}
                </Text>
                <Stack direction="row" gap="xs" align="center">
                  <Text variant="numericM">{format(metric, value)}</Text>
                  {isUp ? <Icon name="trendingUp" size="sm" tone="success" /> : null}
                </Stack>
                {isFirstWeek ? null : (
                  <Text variant="caption" tone={isUp ? 'success' : 'tertiary'}>
                    {isUp
                      ? t('play.week.up')
                      : t('play.week.last', { value: format(metric, last) })}
                  </Text>
                )}
              </Stack>
            );
          })}
        </Stack>
      ))}
    </Card>
  );
}
