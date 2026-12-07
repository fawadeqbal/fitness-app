import { hasAnyHealthData, type HealthMetric } from '@fitness/core';
import { Button, Card, ErrorState, IconBadge, Skeleton, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import {
  useConnectHealth,
  useHealthAccess,
  useHealthDay,
  useManageHealth,
} from '../hooks/use-health';
import { HealthStats } from './health-stats';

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

function StatsCard({ granted }: { granted: readonly HealthMetric[] }) {
  const { t } = useTranslation();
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
  return (
    <Card testID="health-stats">
      <Stack gap="md">
        <Text variant="bodyStrong" accessibilityRole="header">
          {t('health.title')}
        </Text>
        <HealthStats day={day.data} granted={granted} />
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
    </Card>
  );
}

/**
 * Steps, sleep and weight from Health Connect, on Android only. Shows nothing where Health
 * Connect is missing, so other phones see no dead end.
 */
export function HealthCard() {
  const { t } = useTranslation();
  const access = useHealthAccess();
  const manage = useManageHealth();
  if (!access.isSuccess) return null;
  const { availability, granted } = access.data;
  if (availability === 'unavailable') return null;
  if (availability === 'needsUpdate') {
    return (
      <Card testID="health-update">
        <Stack gap="md">
          <Intro title={t('health.updateTitle')} body={t('health.updateBody')} />
          <Button label={t('health.openSettings')} variant="brandTonal" onPress={manage} />
        </Stack>
      </Card>
    );
  }
  return granted.length === 0 ? <ConsentCard /> : <StatsCard granted={granted} />;
}
