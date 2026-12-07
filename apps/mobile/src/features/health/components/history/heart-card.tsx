import type { HealthDayValue, HealthHistory, HealthMetric, HistoryRange } from '@fitness/core';
import { ChartCard, ChartLegend, LineChart, MetricGrid, MetricTile, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthFormat } from '../../hooks/use-health-format';
import { METRIC_ICON, toneFor } from './metric-style';

/** A line needs two points; one reading shows as a number only. */
const MIN_LINE_POINTS = 2;
const SMALL_TILES = ['oxygenSaturation', 'respiratoryRate', 'bloodPressure'] as const;

const points = (days: readonly HealthDayValue[] | undefined) =>
  (days ?? []).flatMap((day) => (day.value === null ? [] : [{ x: day.dayStart, y: day.value }]));

interface HeartCardProps {
  history: HealthHistory;
  granted: readonly HealthMetric[];
  range: HistoryRange;
}

/**
 * Daily average heart rate as dots with resting heart rate as the line people read, then blood
 * oxygen, breathing rate and the latest blood pressure.
 */
export function HeartCard({ history, granted, range }: HeartCardProps) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const title = t('healthHistory.cards.heart');
  const average = points(history.heartRate?.days);
  const resting = points(history.restingHeartRate?.days);
  const lineMetric: HealthMetric = resting.length > 0 ? 'restingHeartRate' : 'heartRate';
  const line = resting.length > 0 ? resting : average;
  const tiles = SMALL_TILES.filter(
    (metric) => granted.includes(metric) && (history[metric]?.summary.daysWithData ?? 0) > 0,
  );
  if (line.length === 0 && tiles.length === 0) {
    return (
      <ChartCard
        title={title}
        emptyMessage={t('healthHistory.empty.heart', {
          range: t(`healthHistory.rangeNames.${range}`),
        })}
        testID="health-heart"
      />
    );
  }
  const summary = history[lineMetric]?.summary;
  const delta = summary ? format.delta(lineMetric, summary, range) : undefined;
  return (
    <ChartCard
      title={title}
      testID="health-heart"
      {...(summary && line.length > 0
        ? {
            value: format.value(lineMetric, summary.average),
            unit: `${format.unit(lineMetric) ?? ''} · ${t(`healthHistory.metrics.${lineMetric}`)}`,
          }
        : {})}
      {...(delta ? { delta } : {})}
      footer={
        tiles.length > 0 ? (
          <MetricGrid>
            {tiles.map((metric) => {
              const latest = history[metric]?.summary;
              const amount = metric === 'bloodPressure' ? latest?.latest : null;
              const value =
                metric === 'bloodPressure'
                  ? format.value(metric, amount?.value ?? null, amount?.secondary ?? null)
                  : format.value(metric, latest?.average ?? null);
              const unit = format.unit(metric);
              return (
                <MetricTile
                  key={metric}
                  icon={METRIC_ICON[metric]}
                  tone={toneFor(metric)}
                  label={t(`healthHistory.metrics.${metric}`)}
                  value={value}
                  testID={`health-tile-${metric}`}
                  {...(unit ? { unit } : {})}
                />
              );
            })}
          </MetricGrid>
        ) : undefined
      }
    >
      {line.length >= MIN_LINE_POINTS ? (
        <Stack gap="sm">
          <LineChart
            points={average.length > 0 ? average : line}
            trend={line}
            tone="brand"
            size="sm"
            formatY={(value) => format.value('heartRate', value)}
            formatX={(at) => format.shortDay(at)}
            accessibilityLabel={t('healthHistory.lineA11y', {
              name: t(`healthHistory.metrics.${lineMetric}`),
              range: t(`healthHistory.rangeNames.${range}`),
              from: format.spoken(lineMetric, line[0]?.y ?? null),
              to: format.spoken(lineMetric, line.at(-1)?.y ?? null),
            })}
          />
          {average.length > 0 && resting.length > 0 ? (
            <ChartLegend
              items={[
                { label: t('healthHistory.legendAverage'), mark: 'dot' },
                { label: t('healthHistory.legendResting'), mark: 'line' },
              ]}
            />
          ) : null}
        </Stack>
      ) : null}
    </ChartCard>
  );
}
