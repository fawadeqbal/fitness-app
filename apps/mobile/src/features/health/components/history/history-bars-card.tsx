import {
  HEALTH_GOALS,
  HISTORY_BUCKET_DAYS,
  groupDays,
  type HealthHistory,
  type HealthMetric,
  type HistoryRange,
} from '@fitness/core';
import { BarChart, ChartCard, ChipGroup } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useHealthFormat } from '../../hooks/use-health-format';
import { METRIC_ICON, toneFor } from './metric-style';

interface HistoryBarsCardProps {
  title: string;
  /** The metrics this card can switch between, already limited to what is shared. */
  metrics: readonly HealthMetric[];
  history: HealthHistory;
  range: HistoryRange;
  /** Shown instead of a chart when none of the metrics has data in the range. */
  emptyMessage: string;
  /** Names the chip group for screen readers. */
  filterLabel?: string;
  testID: string;
}

/**
 * One daily total as bars (weekly averages for 3 months), with the average as the headline, the
 * change on the period before, the best day and the goal as a dashed line.
 */
export function HistoryBarsCard({
  title,
  metrics,
  history,
  range,
  emptyMessage,
  filterLabel,
  testID,
}: HistoryBarsCardProps) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const withData = metrics.filter((metric) => (history[metric]?.summary.daysWithData ?? 0) > 0);
  const [picked, setPicked] = useState<HealthMetric | undefined>(undefined);
  const metric = picked && withData.includes(picked) ? picked : withData[0];
  const series = metric ? history[metric] : undefined;
  if (!metric || !series)
    return <ChartCard title={title} emptyMessage={emptyMessage} testID={testID} />;

  const { summary } = series;
  const days = groupDays(series.days, HISTORY_BUCKET_DAYS[range]);
  const bars = format.bars(days, range);
  const goal = HEALTH_GOALS[metric];
  const name = t(`healthHistory.metrics.${metric}`);
  const oneDay = format.singleDay(metric, summary);
  const per = oneDay ?? t(metric === 'sleep' ? 'healthHistory.perNight' : 'healthHistory.perDay');
  const unit = format.unit(metric);
  // A "best day" or "shortest night" needs at least two days to compare.
  const caption = oneDay
    ? undefined
    : metric === 'sleep' && summary.lowest && summary.best
      ? t('healthHistory.range', {
          low: format.value('sleep', summary.lowest.value),
          high: format.value('sleep', summary.best.value),
        })
      : summary.best
        ? t('healthHistory.best', {
            day: format.shortDay(summary.best.dayStart),
            value: format.value(metric, summary.best.value),
          })
        : undefined;
  const a11y = t('healthHistory.chartA11y', {
    name,
    range: t(`healthHistory.rangeNames.${range}`),
    average: format.spoken(metric, summary.average),
    best: format.spoken(metric, summary.best?.value ?? null),
    goal: goal ? t('healthHistory.chartGoalA11y', { value: format.spoken(metric, goal) }) : '',
    bucket: t(`healthHistory.buckets.${range === 'quarter' ? 'week' : 'day'}`),
    bars: days
      .map(
        (day) =>
          `${range === 'week' ? format.weekday(day.dayStart) : format.shortDay(day.dayStart)} ${format.spoken(metric, day.value)}`,
      )
      .join(', '),
  });
  const delta = format.delta(metric, summary, range);

  return (
    <ChartCard
      title={title}
      value={format.value(metric, summary.average)}
      unit={[unit, per].filter(Boolean).join(' ')}
      {...(delta ? { delta } : {})}
      {...(caption ? { caption } : {})}
      testID={testID}
      filters={
        withData.length > 1 ? (
          <ChipGroup
            label={filterLabel ?? title}
            isScrollable
            isEdgeToEdge
            options={withData.map((value) => ({
              value,
              label: t(`healthHistory.metrics.${value}`),
              icon: METRIC_ICON[value],
            }))}
            value={metric}
            onChange={(value) => value && setPicked(value)}
          />
        ) : undefined
      }
    >
      <BarChart
        bars={bars.map((bar, index) =>
          bar.isCurrent && bar.value > 0
            ? { ...bar, valueLabel: format.value(metric, days[index]?.value ?? null) }
            : bar,
        )}
        tone={toneFor(metric)}
        accessibilityLabel={a11y}
        {...(goal
          ? {
              goal,
              goalLabel: t('layout.charts.goal', {
                value: [format.value(metric, goal), metric === 'sleep' ? '' : unit]
                  .filter(Boolean)
                  .join(' '),
              }),
            }
          : {})}
      />
    </ChartCard>
  );
}
