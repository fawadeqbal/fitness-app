import {
  HEALTH_METRICS,
  hasAnyHistory,
  metricsInCategory,
  type HealthMetric,
  type HistoryRange,
} from '@fitness/core';
import { ErrorState, Section, Skeleton, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthAccess, useHealthHistory, useManageHealth } from '../../hooks/use-health';
import { useHealthConnectFlow } from '../../hooks/use-health-connect-flow';
import { HealthConnectCard, HealthUpdateCard } from '../connect/health-connect-card';
import { HealthConnectSheet } from '../connect/health-connect-sheet';
import { BodyCard } from './body-card';
import { HealthShareMore } from './health-prompts';
import { HealthSummaryGrid } from './health-summary-grid';
import { HeartCard } from './heart-card';
import { HighlightCard } from './highlight-card';
import { HistoryBarsCard } from './history-bars-card';

/** The Movement chart's choices; total calories stays out to keep the chips short. */
const MOVEMENT: readonly HealthMetric[] = [
  'steps',
  'distance',
  'activeCalories',
  'exercise',
  'floors',
];
const FUEL: readonly HealthMetric[] = ['nutrition', 'hydration'];
const HEART = metricsInCategory('heart', HEALTH_METRICS);
const BODY = metricsInCategory('body', HEALTH_METRICS);
/** The charts in order; one with nothing for the range folds into a single "No data yet" line. */
const CARDS = [
  ['movement', MOVEMENT],
  ['sleep', ['sleep']],
  ['heart', HEART],
  ['body', BODY],
  ['fuel', FUEL],
] as const satisfies readonly (readonly [string, readonly HealthMetric[]])[];
type CardId = (typeof CARDS)[number][0];

function HistoryBody({
  range,
  granted,
  onShareMore,
}: {
  range: HistoryRange;
  granted: readonly HealthMetric[];
  onShareMore: () => void;
}) {
  const { t } = useTranslation();
  const history = useHealthHistory(range, granted);
  const rangeName = t(`healthHistory.rangeNames.${range}`);
  const isShared = (metrics: readonly HealthMetric[]) =>
    metrics.some((metric) => granted.includes(metric));
  const shared = (metrics: readonly HealthMetric[]) =>
    metrics.filter((metric) => granted.includes(metric));
  const isMissingSome = HEALTH_METRICS.some((metric) => !granted.includes(metric));

  if (history.isPending) return <Skeleton accessibilityLabel={t('common.loading')} lines={6} />;
  if (history.isError) {
    return (
      <ErrorState
        message={t('healthHistory.loadError')}
        retryLabel={t('common.retry')}
        onRetry={() => void history.refetch()}
      />
    );
  }
  const data = history.data;
  if (!hasAnyHistory(data)) {
    return (
      <>
        <Text variant="callout" tone="tertiary" testID="health-history-empty">
          {t('healthHistory.emptyAll')}
        </Text>
        {isMissingSome ? <HealthShareMore onPress={onShareMore} /> : null}
      </>
    );
  }
  const hasData = (metrics: readonly HealthMetric[]) =>
    metrics.some(
      (metric) => granted.includes(metric) && (data[metric]?.summary.daysWithData ?? 0) > 0,
    );
  const shows = new Set<CardId>(CARDS.filter(([, metrics]) => hasData(metrics)).map(([id]) => id));
  const quiet = CARDS.filter(([id, metrics]) => isShared(metrics) && !shows.has(id)).map(([id]) =>
    t(`healthHistory.cards.${id}`),
  );
  return (
    <>
      <HighlightCard steps={data.steps} />
      <HealthSummaryGrid history={data} granted={granted} range={range} />
      {shows.has('movement') ? (
        <HistoryBarsCard
          title={t('healthHistory.cards.movement')}
          filterLabel={t('healthHistory.cards.movementFilters')}
          metrics={shared(MOVEMENT)}
          history={data}
          range={range}
          emptyMessage={t('healthHistory.empty.movement', { range: rangeName })}
          testID="health-movement"
        />
      ) : null}
      {shows.has('sleep') ? (
        <HistoryBarsCard
          title={t('healthHistory.cards.sleep')}
          metrics={['sleep']}
          history={data}
          range={range}
          emptyMessage={t('healthHistory.empty.sleep', { range: rangeName })}
          testID="health-sleep"
        />
      ) : null}
      {shows.has('heart') ? <HeartCard history={data} granted={granted} range={range} /> : null}
      {shows.has('body') ? <BodyCard history={data} granted={granted} range={range} /> : null}
      {shows.has('fuel') ? (
        <HistoryBarsCard
          title={t('healthHistory.cards.fuel')}
          metrics={shared(FUEL)}
          history={data}
          range={range}
          emptyMessage={t('healthHistory.empty.fuel', { range: rangeName })}
          testID="health-fuel"
        />
      ) : null}
      {quiet.length > 0 ? (
        <Text variant="label" tone="tertiary" testID="health-cards-empty">
          {t('layout.noDataFor', { list: quiet.join(', ') })}
        </Text>
      ) : null}
      {isMissingSome ? <HealthShareMore onPress={onShareMore} /> : null}
    </>
  );
}

/**
 * Progress → Health: everything shared from Health Connect for the range, grouped as people think
 * about it (summary, movement, sleep, heart, body, food and water). Nothing where Health Connect
 * is missing, so other phones see no dead end.
 */
export function HealthHistorySection({ range }: { range: HistoryRange }) {
  const { t } = useTranslation();
  const access = useHealthAccess();
  const manage = useManageHealth();
  // Here, not in the card: the result sheet stays open while the card turns into charts.
  const flow = useHealthConnectFlow();
  if (!access.isSuccess || access.data.availability === 'unavailable') return null;
  const { availability, granted } = access.data;
  return (
    <Section
      title={t('healthHistory.title')}
      subtitle={t('healthHistory.subtitle')}
      testID="health-history"
    >
      {availability === 'needsUpdate' ? (
        <HealthUpdateCard onUpdate={manage} />
      ) : granted.length === 0 ? (
        <HealthConnectCard onConnect={flow.open} isAsking={flow.isAsking} />
      ) : (
        <HistoryBody range={range} granted={granted} onShareMore={flow.open} />
      )}
      <HealthConnectSheet flow={flow} />
    </Section>
  );
}
