import type { HealthHistory, HealthMetric, HealthSeriesSummary, HistoryRange } from '@fitness/core';
import { MetricGrid, MetricTile } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthFormat } from '../../hooks/use-health-format';
import { METRIC_ICON, toneFor } from './metric-style';

/** The six numbers people check first, and which summary figure each one shows. */
const TILES = [
  { metric: 'steps', pick: 'average', caption: 'stepsCaption' },
  { metric: 'distance', pick: 'total', caption: 'distanceCaption' },
  { metric: 'activeCalories', pick: 'average', caption: 'activeCaloriesCaption' },
  { metric: 'sleep', pick: 'average', caption: 'sleepCaption' },
  { metric: 'restingHeartRate', pick: 'average', caption: 'restingHeartRateCaption' },
  { metric: 'weight', pick: 'latest', caption: 'weightCaption' },
] as const satisfies readonly {
  metric: HealthMetric;
  pick: 'average' | 'total' | 'latest';
  caption: string;
}[];

const figure = (summary: HealthSeriesSummary | undefined, pick: 'average' | 'total' | 'latest') =>
  summary ? (pick === 'latest' ? (summary.latest?.value ?? null) : summary[pick]) : null;

interface HealthSummaryGridProps {
  history: HealthHistory;
  granted: readonly HealthMetric[];
  range: HistoryRange;
}

/** Steps, distance, active calories, sleep, resting heart rate and weight, with their change. */
export function HealthSummaryGrid({ history, granted, range }: HealthSummaryGridProps) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const tiles = TILES.filter((tile) => granted.includes(tile.metric));
  if (tiles.length === 0) return null;
  return (
    <MetricGrid>
      {tiles.map(({ metric, pick, caption }) => {
        const summary = history[metric]?.summary;
        const amount = figure(summary, pick);
        const unit = format.unit(metric);
        // A total has no "previous average" to compare with; the change is on the daily average.
        const delta = summary && amount !== null ? format.delta(metric, summary, range) : undefined;
        return (
          <MetricTile
            key={metric}
            icon={METRIC_ICON[metric]}
            tone={toneFor(metric)}
            label={
              metric === 'restingHeartRate'
                ? t('healthHistory.tiles.restingHeartRateLabel')
                : t(`healthHistory.metrics.${metric}`)
            }
            value={format.value(metric, amount)}
            caption={t(`healthHistory.tiles.${caption}`)}
            testID={`health-tile-${metric}`}
            {...(unit && amount !== null ? { unit } : {})}
            {...(delta ? { delta } : {})}
          />
        );
      })}
    </MetricGrid>
  );
}
