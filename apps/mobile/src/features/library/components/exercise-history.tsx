import type { Effort, ExerciseSession, StrengthMetric } from '@fitness/core';
import {
  Card,
  ErrorState,
  LineChart,
  ListGroup,
  ListRow,
  MetricGrid,
  MetricTile,
  SectionHeader,
  Skeleton,
  Stack,
  Text,
  type IconName,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useExerciseHistory } from '../hooks/use-exercise-history';

const RECENT_SHOWN = 5;
const MIN_CHART_POINTS = 2;
const ONE_DECIMAL = { maximumFractionDigits: 1 } as const;

/** Personal records, a progress chart and recent sessions for one exercise. */
export function ExerciseHistory({ exerciseId }: { exerciseId: string }) {
  const { t, i18n } = useTranslation();
  const history = useExerciseHistory(exerciseId);
  const unit = t('units.kg');
  const kg = (value: number) => `${value.toLocaleString(i18n.language, ONE_DECIMAL)} ${unit}`;
  const date = (at: number) =>
    new Date(at).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' });
  const metricValue = (metric: StrengthMetric, value: number) =>
    metric === 'oneRepMax'
      ? kg(value)
      : metric === 'seconds'
        ? t('progress.records.seconds', { value })
        : t('progress.records.reps', { value });
  const isTimed = history.metric === 'seconds';
  const describe = (effort: Effort) =>
    isTimed
      ? t('progress.records.seconds', { value: effort.value })
      : effort.weightKg === null || effort.weightKg <= 0
        ? t('progress.records.reps', { value: effort.value })
        : t('progress.records.repsWeight', {
            weight: effort.weightKg.toLocaleString(i18n.language, ONE_DECIMAL),
            unit,
            value: effort.value,
          });

  if (history.isPending) {
    return <Skeleton accessibilityLabel={t('common.loading')} lines={3} />;
  }
  if (history.isError) {
    return (
      <ErrorState
        message={t('strength.history.loadError')}
        retryLabel={t('common.retry')}
        onRetry={history.refetch}
      />
    );
  }

  const { records, points, metric, sessions } = history;
  const first = points[0];
  const last = points.at(-1);
  const recent = [...sessions].reverse().slice(0, RECENT_SHOWN);
  const tiles = [
    records.bestSet && {
      label: t('strength.history.records.bestSet'),
      icon: 'trophy' as IconName,
      value: describe(records.bestSet.value),
    },
    records.oneRepMaxKg && {
      label: t('strength.history.records.oneRepMax'),
      icon: 'streak' as IconName,
      value: kg(records.oneRepMaxKg.value),
    },
    records.volumeKg && {
      label: t('strength.history.records.volume'),
      icon: 'train' as IconName,
      value: kg(records.volumeKg.value),
    },
    records.topValue && {
      icon: 'timer' as IconName,
      label: t(
        isTimed ? 'strength.history.records.topSeconds' : 'strength.history.records.topReps',
      ),
      value: metricValue(isTimed ? 'seconds' : 'reps', records.topValue.value),
    },
  ].filter((tile) => tile !== null);

  return (
    <Stack gap="sm">
      <SectionHeader title={t('strength.history.title')} />
      {sessions.length === 0 ? (
        <Text variant="callout" tone="tertiary">
          {t('strength.history.empty')}
        </Text>
      ) : (
        <>
          <MetricGrid>
            {tiles.map((tile) => (
              <MetricTile
                key={tile.label}
                icon={tile.icon}
                tone="move"
                label={tile.label}
                value={tile.value}
              />
            ))}
          </MetricGrid>
          <Card>
            <Text variant="label" tone="tertiary">
              {t(`strength.history.chart.${metric}`)}
            </Text>
            {points.length >= MIN_CHART_POINTS && first && last ? (
              <LineChart
                points={points.map((p) => ({ x: p.at, y: p.value }))}
                trend={points.map((p) => ({ x: p.at, y: p.value }))}
                tone="move"
                formatY={(value) => value.toLocaleString(i18n.language, ONE_DECIMAL)}
                formatX={date}
                accessibilityLabel={t('strength.history.chart.a11y', {
                  metric: t(`strength.history.chart.${metric}`),
                  count: points.length,
                  from: metricValue(metric, first.value),
                  to: metricValue(metric, last.value),
                })}
              />
            ) : (
              <Text variant="callout" tone="tertiary">
                {t('strength.history.chart.few')}
              </Text>
            )}
            {metric === 'oneRepMax' ? (
              <Text variant="caption" tone="tertiary">
                {t('strength.history.oneRepMaxHint')}
              </Text>
            ) : null}
          </Card>
          <SectionHeader title={t('strength.history.recent')} />
          <ListGroup>
            {recent.map((session: ExerciseSession) => (
              <ListRow
                key={session.sessionId}
                isFlat
                title={date(session.at)}
                subtitle={t('strength.history.sets', { count: session.sets.length })}
                value={describe(session.best)}
              />
            ))}
          </ListGroup>
        </>
      )}
    </Stack>
  );
}
