import type { HealthHistory, HealthMetric, HealthSeriesSummary, HistoryRange } from '@fitness/core';
import { MetricGrid, MetricTile, Sparkline, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

import { useHealthFormat } from '../../hooks/use-health-format';
import { METRIC_ICON, toneFor } from './metric-style';

/** The six numbers people check first, and which summary figure each one shows. */
const TILES = [
  { metric: 'steps', pick: 'average', caption: 'stepsCaption' },
  { metric: 'distance', pick: 'average', caption: 'distanceCaption' },
  { metric: 'activeCalories', pick: 'average', caption: 'activeCaloriesCaption' },
  { metric: 'sleep', pick: 'average', caption: 'sleepCaption' },
  { metric: 'restingHeartRate', pick: 'average', caption: 'restingHeartRateCaption' },
  { metric: 'weight', pick: 'latest', caption: 'weightCaption' },
] as const satisfies readonly {
  metric: HealthMetric;
  pick: 'average' | 'total' | 'latest';
  caption: string;
}[];

/** The sparkline shows the last week, whatever the range, so it stays readable in a corner. */
const SPARK_DAYS = 7;

const figure = (summary: HealthSeriesSummary | undefined, pick: 'average' | 'total' | 'latest') =>
  summary ? (pick === 'latest' ? (summary.latest?.value ?? null) : summary[pick]) : null;

interface HealthSummaryGridProps {
  history: HealthHistory;
  granted: readonly HealthMetric[];
  range: HistoryRange;
}

/**
 * Steps, distance, active calories, sleep, resting heart rate and weight, with their change.
 * Running totals are daily averages; with one day of data the tile names that day instead.
 */
export function HealthSummaryGrid({ history, granted, range }: HealthSummaryGridProps) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const todayStart = startOfLocalDay(now());
  const shared = TILES.filter((tile) => granted.includes(tile.metric));
  // Tiles with nothing in the range fold into one line, so the grid only holds real numbers.
  const tiles = shared.filter((tile) => figure(history[tile.metric]?.summary, tile.pick) !== null);
  const empty = shared.filter((tile) => !tiles.includes(tile));
  const labelOf = (metric: HealthMetric) =>
    metric === 'restingHeartRate'
      ? t('healthHistory.tiles.restingHeartRateLabel')
      : t(`healthHistory.metrics.${metric}`);
  if (shared.length === 0) return null;
  return (
    <Stack gap="sm">
      {tiles.length > 0 ? (
        <MetricGrid>
          {tiles.map(({ metric, pick, caption }) => {
            const summary = history[metric]?.summary;
            const amount = figure(summary, pick);
            const unit = format.unit(metric);
            const series = history[metric];
            const latestDay = summary?.latest?.dayStart;
            // Like Apple Health: when the latest reading is from, in the tile's corner.
            const oneDay =
              pick === 'average' && summary ? format.singleDay(metric, summary) : undefined;
            // A one-day caption already names the day; no stamp repeating it.
            const stamp =
              latestDay === undefined || oneDay !== undefined
                ? undefined
                : latestDay === todayStart
                  ? t('healthHistory.tiles.todayStamp')
                  : format.shortDay(latestDay);
            // A total has no "previous average" to compare with; the change is on the daily average.
            const delta =
              summary && amount !== null ? format.delta(metric, summary, range) : undefined;
            return (
              <MetricTile
                key={metric}
                icon={METRIC_ICON[metric]}
                tone={toneFor(metric)}
                label={labelOf(metric)}
                value={format.value(metric, amount)}
                caption={oneDay ?? t(`healthHistory.tiles.${caption}`)}
                testID={`health-tile-${metric}`}
                {...(stamp ? { stamp } : {})}
                {...(series
                  ? {
                      chart: (
                        <Sparkline
                          values={series.days.slice(-SPARK_DAYS).map((day) => day.value)}
                          kind={
                            pick === 'average' && metric !== 'restingHeartRate' ? 'bars' : 'line'
                          }
                          tone={toneFor(metric)}
                        />
                      ),
                    }
                  : {})}
                {...(unit && amount !== null ? { unit } : {})}
                {...(delta ? { delta } : {})}
              />
            );
          })}
        </MetricGrid>
      ) : null}
      {empty.length > 0 ? (
        <Text variant="label" tone="tertiary" testID="health-tiles-empty">
          {t('layout.noDataFor', { list: empty.map((tile) => labelOf(tile.metric)).join(', ') })}
        </Text>
      ) : null}
    </Stack>
  );
}
