import { HEALTH_METRICS, sharedByCategory } from '@fitness/core';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  IconBadge,
  Screen,
  SectionHeader,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PromiseNote, ShareRow } from '../components/connect/category-rows';
import { HealthConnectCard, HealthUpdateCard } from '../components/connect/health-connect-card';
import { HealthConnectSheet } from '../components/connect/health-connect-sheet';
import { useHealthAccess, useManageHealth } from '../hooks/use-health';
import { useHealthConnectFlow } from '../hooks/use-health-connect-flow';

/** Health Connect from You: what is shared, by category, and one way to change it. */
export function HealthSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const access = useHealthAccess();
  const manage = useManageHealth();
  const flow = useHealthConnectFlow();
  const availability = access.data?.availability;
  const granted = access.data?.granted ?? [];
  const shared = HEALTH_METRICS.filter((metric) => granted.includes(metric)).length;

  const content = access.isPending ? (
    <Skeleton accessibilityLabel={t('common.loading')} lines={6} />
  ) : access.isError ? (
    <ErrorState
      message={t('health.loadError')}
      retryLabel={t('common.retry')}
      onRetry={() => void access.refetch()}
    />
  ) : availability === 'needsUpdate' ? (
    <HealthUpdateCard onUpdate={manage} />
  ) : availability !== 'available' ? (
    <EmptyState
      icon="heart"
      title={t('health.connect.name')}
      body={t('onboarding.devices.unavailable')}
    />
  ) : shared === 0 ? (
    <HealthConnectCard onConnect={flow.open} isAsking={flow.isAsking} />
  ) : (
    <>
      <Card testID="health-settings-status">
        <Stack direction="row" gap="md" align="center">
          <IconBadge icon="check" tone="success" />
          <Stack grow gap="xxs">
            <Text variant="bodyStrong">{t('health.connect.connectedTitle')}</Text>
            <Text variant="label" tone="tertiary">
              {t('health.connect.connectedRow', { shared, total: HEALTH_METRICS.length })}
            </Text>
          </Stack>
        </Stack>
      </Card>
      <Stack gap="xs">
        <SectionHeader title={t('health.connect.whatWeRead')} />
        <Card>
          <Stack gap="md">
            {sharedByCategory(granted).map((share) => (
              <ShareRow key={share.category} share={share} />
            ))}
            <PromiseNote />
          </Stack>
        </Card>
      </Stack>
      <Button
        label={t('health.connect.changeAccess')}
        variant="secondary"
        leadingIcon="link"
        onPress={manage}
      />
    </>
  );

  return (
    <Screen title={t('health.connect.name')} onBack={router.back} backLabel={t('common.back')}>
      {content}
      <HealthConnectSheet flow={flow} />
    </Screen>
  );
}
