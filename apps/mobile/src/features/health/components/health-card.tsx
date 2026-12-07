import { hasAnyHealthData, splitMinutes, type HealthMetric } from '@fitness/core';
import {
  Button,
  ErrorState,
  METRIC_EMPTY,
  MetricGrid,
  MetricTile,
  Section,
  Skeleton,
  Sparkline,
  Stack,
  Text,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { startOfLocalDay } from '@/lib/day';

import {
  useHealthAccess,
  useHealthHistory,
  useHealthToday,
  useManageHealth,
} from '../hooks/use-health';
import { useHealthFormat } from '../hooks/use-health-format';
import { useHealthConnectFlow } from '../hooks/use-health-connect-flow';
import { HealthConnectCard, HealthUpdateCard } from './connect/health-connect-card';
import { HealthConnectSheet } from './connect/health-connect-sheet';
import { toneFor } from './history/metric-style';

const WEEK: readonly HealthMetric[] = ['weight'];

/** The newest weigh-in from the log or Health Connect, so Today and Progress agree. */
export interface LatestWeight {
  weightKg: number;
  measuredAt: number;
}

/**
 * Sleep and weight. Steps and distance are not repeated here: the Activity rings above show
 * them, and Progress has their history.
 */
function StatsTiles({
  granted,
  latestWeight,
  onOpen,
}: {
  granted: readonly HealthMetric[];
  latestWeight: LatestWeight | null | undefined;
  onOpen: (() => void) | undefined;
}) {
  const { t, i18n } = useTranslation();
  const day = useHealthToday(granted);
  // The same week Progress shows, for the weight sparkline.
  const week = useHealthHistory(
    'week',
    granted.filter((metric) => WEEK.includes(metric)),
  ).data;
  const manage = useManageHealth();
  const health = useHealthFormat();
  if (day.isPending) return <Skeleton accessibilityLabel={t('common.loading')} lines={3} />;
  if (day.isError) {
    return (
      <ErrorState
        message={t('health.loadError')}
        retryLabel={t('common.retry')}
        onRetry={() => void day.refetch()}
      />
    );
  }
  const { sleepMin } = day.data.today;
  const weightKg =
    latestWeight === undefined ? day.data.today.weightKg : (latestWeight?.weightKg ?? null);
  const weighedOn =
    latestWeight === undefined
      ? week?.weight?.summary.latest?.dayStart
      : latestWeight
        ? startOfLocalDay(latestWeight.measuredAt)
        : undefined;
  const format = (value: number) => value.toLocaleString(i18n.language);
  const missing = (metric: HealthMetric) =>
    t(granted.includes(metric) ? 'health.noData' : 'health.notShared');
  const sleep = sleepMin === null ? null : splitMinutes(sleepMin);
  const weightSpark = week?.weight?.days.map((entry) => entry.value);
  const open = onOpen ? { onPress: onOpen } : {};
  return (
    <Stack gap="sm" testID="health-stats">
      <MetricGrid>
        <MetricTile
          icon="night"
          tone="brand"
          label={t('health.metrics.sleep')}
          value={
            sleep === null
              ? METRIC_EMPTY
              : `${format(sleep.hours)} ${t('layout.health.hoursUnit')} ${format(sleep.minutes)}`
          }
          {...(sleep === null
            ? { caption: missing('sleep') }
            : { unit: t('layout.health.minutesUnit') })}
          {...open}
          testID="health-sleep"
        />
        <MetricTile
          icon="scale"
          tone="drink"
          label={t('health.metrics.weight')}
          value={weightKg === null ? METRIC_EMPTY : health.value('weight', weightKg)}
          {...(weightKg === null
            ? { caption: missing('weight') }
            : {
                unit: t('units.kg'),
                ...(weightSpark
                  ? {
                      chart: (
                        <Sparkline values={weightSpark} kind="line" tone={toneFor('weight')} />
                      ),
                    }
                  : {}),
                ...(weighedOn === undefined ? {} : { stamp: health.shortDay(weighedOn) }),
              })}
          {...open}
          testID="health-weight"
        />
      </MetricGrid>
      {hasAnyHealthData(day.data.today) ? null : (
        <Text variant="label" tone="tertiary">
          {t('health.emptyBody')}
        </Text>
      )}
      <Button
        label={t('health.manage')}
        variant="ghost"
        size="md"
        onPress={manage}
        testID="health-manage"
      />
    </Stack>
  );
}

interface HealthCardProps {
  /** Opens the history on Progress; the section offers it once data is shared. */
  onSeeHistory?: () => void;
  /** The newest weigh-in from any source; without it the tile shows Health Connect's. */
  latestWeight?: LatestWeight | null;
}

/**
 * "Your body today": sleep and weight as tiles, on Android with Health Connect only.
 * Shows nothing where Health Connect is missing, so other phones see no dead end.
 */
export function HealthCard({ onSeeHistory, latestWeight }: HealthCardProps) {
  const { t } = useTranslation();
  const access = useHealthAccess();
  const manage = useManageHealth();
  // Here, not in the card: the result sheet stays open while the card turns into tiles.
  const flow = useHealthConnectFlow();
  if (!access.isSuccess) return null;
  const { availability, granted } = access.data;
  if (availability === 'unavailable') return null;
  const isShared = availability === 'available' && granted.length > 0;
  return (
    <Section
      title={t('layout.today.body')}
      subtitle={t('layout.today.bodySource')}
      {...(isShared && onSeeHistory
        ? {
            action: {
              label: t('layout.today.seeHistory'),
              onPress: onSeeHistory,
              testID: 'health-history',
            },
          }
        : {})}
    >
      {availability === 'needsUpdate' ? (
        <HealthUpdateCard onUpdate={manage} />
      ) : isShared ? (
        <StatsTiles granted={granted} latestWeight={latestWeight} onOpen={onSeeHistory} />
      ) : (
        // Quiet: the workout is Today's main action.
        <HealthConnectCard onConnect={flow.open} isAsking={flow.isAsking} isQuiet />
      )}
      <HealthConnectSheet flow={flow} />
    </Section>
  );
}
