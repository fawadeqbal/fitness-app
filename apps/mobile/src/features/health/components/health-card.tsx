import { hasAnyHealthData, splitMinutes, type HealthMetric } from '@fitness/core';
import {
  Button,
  ErrorState,
  METRIC_EMPTY,
  MetricGrid,
  MetricTile,
  Section,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthAccess, useHealthToday, useManageHealth } from '../hooks/use-health';
import { useHealthFormat } from '../hooks/use-health-format';
import { useHealthConnectFlow } from '../hooks/use-health-connect-flow';
import { HealthConnectCard, HealthUpdateCard } from './connect/health-connect-card';
import { HealthConnectSheet } from './connect/health-connect-sheet';

/** A widely used daily target; the Progress charts draw the same goal line. */
const DAILY_STEPS_GOAL = 8000;

function StatsTiles({ granted }: { granted: readonly HealthMetric[] }) {
  const { t, i18n } = useTranslation();
  const day = useHealthToday(granted);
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
  const { steps, sleepMin, weightKg } = day.data.today;
  const format = (value: number) => value.toLocaleString(i18n.language);
  const missing = (metric: HealthMetric) =>
    t(granted.includes(metric) ? 'health.noData' : 'health.notShared');
  const sleep = sleepMin === null ? null : splitMinutes(sleepMin);
  return (
    <Stack gap="sm" testID="health-stats">
      <MetricGrid>
        <MetricTile
          icon="walk"
          tone="move"
          label={t('health.metrics.steps')}
          value={steps === null ? METRIC_EMPTY : format(steps)}
          caption={
            steps === null
              ? missing('steps')
              : t('layout.health.stepsGoal', { goal: format(DAILY_STEPS_GOAL) })
          }
          {...(steps === null ? {} : { progress: steps / DAILY_STEPS_GOAL })}
          testID="health-steps"
        />
        <MetricTile
          icon="night"
          tone="brand"
          label={t('health.metrics.sleep')}
          value={
            sleep === null
              ? METRIC_EMPTY
              : `${format(sleep.hours)} ${t('layout.health.hoursUnit')} ${format(sleep.minutes)}`
          }
          {...(sleep === null ? {} : { unit: t('layout.health.minutesUnit') })}
          {...(sleep === null ? { caption: missing('sleep') } : {})}
          testID="health-sleep"
        />
        <MetricTile
          icon="scale"
          tone="drink"
          label={t('health.metrics.weight')}
          value={weightKg === null ? METRIC_EMPTY : health.value('weight', weightKg)}
          {...(weightKg === null ? { caption: missing('weight') } : { unit: t('units.kg') })}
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
}

/**
 * "Your body today": steps, sleep and weight from Health Connect as tiles, on Android only.
 * Shows nothing where Health Connect is missing, so other phones see no dead end.
 */
export function HealthCard({ onSeeHistory }: HealthCardProps) {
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
        <StatsTiles granted={granted} />
      ) : (
        // Quiet: the workout is Today's main action.
        <HealthConnectCard onConnect={flow.open} isAsking={flow.isAsking} isQuiet />
      )}
      <HealthConnectSheet flow={flow} />
    </Section>
  );
}
