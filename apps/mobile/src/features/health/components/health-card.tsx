import { hasAnyHealthData, splitMinutes, type HealthMetric } from '@fitness/core';
import {
  Button,
  Card,
  ErrorState,
  IconBadge,
  METRIC_EMPTY,
  MetricGrid,
  MetricTile,
  Section,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import {
  useConnectHealth,
  useHealthAccess,
  useHealthDay,
  useManageHealth,
} from '../hooks/use-health';

function Intro({ title, body }: { title: string; body: string }) {
  return (
    <Stack direction="row" gap="md" align="center">
      <IconBadge icon="healthHub" tone="brand" />
      <Stack grow gap="xxs">
        <Text variant="bodyStrong" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="label" tone="tertiary">
          {body}
        </Text>
      </Stack>
    </Stack>
  );
}

/** Asks first: says what is read and why, and only then shows the system permission screen. */
function ConsentCard() {
  const { t } = useTranslation();
  const connect = useConnectHealth();
  const manage = useManageHealth();
  const isNothingShared = connect.isSuccess && connect.data.length === 0;
  return (
    <Card testID="health-consent">
      <Stack gap="md">
        <Intro title={t('health.consentTitle')} body={t('health.consentBody')} />
        <Text variant="label" tone="secondary">
          {t('health.privacy')}
        </Text>
        {isNothingShared ? (
          <Text variant="label" tone="secondary" accessibilityRole="alert">
            {t('health.nothingShared')}
          </Text>
        ) : null}
        {connect.isError ? (
          <Text variant="label" tone="secondary" accessibilityRole="alert">
            {t('health.connectError')}
          </Text>
        ) : null}
        <Button
          label={t(isNothingShared ? 'health.openSettings' : 'health.connect')}
          variant="brandTonal"
          leadingIcon="link"
          isLoading={connect.isPending}
          onPress={isNothingShared ? manage : () => connect.mutate()}
          testID="health-connect"
        />
      </Stack>
    </Card>
  );
}

/** A widely used daily target; the Progress charts draw the same goal line. */
const DAILY_STEPS_GOAL = 8000;

function StatsTiles({ granted }: { granted: readonly HealthMetric[] }) {
  const { t, i18n } = useTranslation();
  const day = useHealthDay(granted);
  const manage = useManageHealth();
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
  const { steps, sleepMin, weightKg } = day.data;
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
          value={
            weightKg === null
              ? METRIC_EMPTY
              : weightKg.toLocaleString(i18n.language, { maximumFractionDigits: 1 })
          }
          {...(weightKg === null ? { caption: missing('weight') } : { unit: t('units.kg') })}
          testID="health-weight"
        />
      </MetricGrid>
      {hasAnyHealthData(day.data) ? null : (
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
        <Card testID="health-update">
          <Stack gap="md">
            <Intro title={t('health.updateTitle')} body={t('health.updateBody')} />
            <Button label={t('health.openSettings')} variant="brandTonal" onPress={manage} />
          </Stack>
        </Card>
      ) : isShared ? (
        <StatsTiles granted={granted} />
      ) : (
        <ConsentCard />
      )}
    </Section>
  );
}
