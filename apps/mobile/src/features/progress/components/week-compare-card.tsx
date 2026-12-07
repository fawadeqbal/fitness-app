import type { PeriodTotals, WeekComparison } from '@fitness/core';
import { MetricGrid, MetricTile, type IconName, type TrendDeltaValue } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

type Metric = keyof PeriodTotals;
const METRICS: readonly Metric[] = ['workouts', 'minutes', 'sets', 'volumeKg'];
const LABEL_KEY = {
  workouts: 'play.week.workouts',
  minutes: 'play.week.minutes',
  sets: 'play.week.sets',
  volumeKg: 'play.week.volume',
} as const satisfies Readonly<Record<Metric, string>>;
const ICON: Readonly<Record<Metric, IconName>> = {
  workouts: 'train',
  minutes: 'timer',
  sets: 'checkCircle',
  volumeKg: 'squat',
};

const isEmpty = (totals: PeriodTotals) => Object.values(totals).every((value) => value === 0);

/** This week so far next to last week: four tiles, each with the change in words. */
export const isFirstWeek = (week: WeekComparison): boolean => isEmpty(week.lastWeek);

/** Nothing yet this week after a week with training: the zeros are a fresh start, not a drop. */
export const isNewWeek = (week: WeekComparison): boolean =>
  isEmpty(week.thisWeek) && !isEmpty(week.lastWeek);

export function WeekCompareCard({ week }: { week: WeekComparison }) {
  const { t, i18n } = useTranslation();
  const format = (metric: Metric, value: number) => {
    const number = value.toLocaleString(i18n.language);
    return metric === 'volumeKg' ? t('play.week.volumeValue', { value: number }) : number;
  };
  const deltaFor = (metric: Metric): TrendDeltaValue | undefined => {
    if (isFirstWeek(week)) return undefined;
    const value = week.thisWeek[metric];
    const last = week.lastWeek[metric];
    if (value > last) return { direction: 'up', label: t('play.week.up'), isGood: true };
    return {
      direction: value < last ? 'down' : 'flat',
      label: t('play.week.last', { value: format(metric, last) }),
    };
  };
  return (
    <MetricGrid>
      {METRICS.map((metric) => {
        const delta = deltaFor(metric);
        return (
          <MetricTile
            key={metric}
            icon={ICON[metric]}
            tone={metric === 'workouts' || metric === 'minutes' ? 'move' : 'brand'}
            label={t(LABEL_KEY[metric])}
            value={format(metric, week.thisWeek[metric])}
            {...(delta ? { delta } : {})}
          />
        );
      })}
    </MetricGrid>
  );
}
