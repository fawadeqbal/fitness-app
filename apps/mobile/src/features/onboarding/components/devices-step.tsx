import { HEALTH_METRICS } from '@fitness/core';
import { Card, ErrorState, ListGroup, ListRow, Pill, Skeleton, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import {
  HealthConnectCard,
  HealthConnectedRow,
  HealthConnectSheet,
  HealthUpdateCard,
  useHealthAccess,
  useHealthConnectFlow,
  useManageHealth,
} from '@/features/health';

import { OnboardingFrame, type OnboardingFrameProps } from './onboarding-frame';

/** Services that do not share into Health Connect yet. Product names, shown as is. */
const COMING_LATER: readonly string[] = ['Garmin Connect', 'Strava', 'Huawei Health'];

function ComingLater() {
  const { t } = useTranslation();
  return (
    <Stack gap="sm">
      <Text variant="labelStrong" tone="secondary" accessibilityRole="header">
        {t('onboarding.devices.comingTitle')}
      </Text>
      <ListGroup>
        {COMING_LATER.map((name) => (
          <ListRow
            key={name}
            title={name}
            isFlat
            trailing={
              <Stack padding="sm">
                <Pill>{t('onboarding.devices.comingLater')}</Pill>
              </Stack>
            }
          />
        ))}
      </ListGroup>
    </Stack>
  );
}

interface DevicesStepProps {
  frame: Pick<OnboardingFrameProps, 'stepNumber' | 'totalSteps' | 'onBack'>;
  onNext: () => void;
}

/**
 * "Bring in your health data": the same Health Connect card, consent sheet and result sheet as
 * Today and Progress. Connecting asks Android for real; Done on the result moves on.
 */
export function DevicesStep({ frame, onNext }: DevicesStepProps) {
  const { t } = useTranslation();
  const access = useHealthAccess();
  const manage = useManageHealth();
  const flow = useHealthConnectFlow();
  const availability = access.data?.availability;
  const shared = HEALTH_METRICS.filter((metric) => access.data?.granted.includes(metric)).length;
  const isShared = availability === 'available' && shared > 0;
  const canConnect = availability === 'available' || availability === 'needsUpdate';
  // The Connect button is the step's main action; the footer then only offers to skip.
  const cta =
    canConnect && !isShared
      ? {
          label: t('onboarding.devices.skipForNow'),
          onPress: onNext,
          variant: 'secondary' as const,
        }
      : { label: t('onboarding.continue'), onPress: onNext, isDisabled: access.isPending };

  const source = access.isPending ? (
    <Skeleton accessibilityLabel={t('common.loading')} lines={4} />
  ) : access.isError ? (
    <ErrorState
      message={t('health.loadError')}
      retryLabel={t('common.retry')}
      onRetry={() => void access.refetch()}
    />
  ) : availability === 'needsUpdate' ? (
    <HealthUpdateCard onUpdate={manage} />
  ) : isShared ? (
    <HealthConnectedRow shared={shared} total={HEALTH_METRICS.length} onManage={manage} />
  ) : availability === 'available' ? (
    <HealthConnectCard onConnect={flow.open} isAsking={flow.isAsking} />
  ) : (
    <Card variant="outlined" testID="health-unavailable">
      <Text variant="callout" tone="secondary">
        {t('onboarding.devices.unavailable')}
      </Text>
    </Card>
  );

  return (
    <OnboardingFrame
      {...frame}
      title={t('onboarding.devices.title')}
      hint={t('onboarding.devices.hint')}
      cta={cta}
    >
      <Stack gap="lg">
        {source}
        {canConnect ? <ComingLater /> : null}
      </Stack>
      <HealthConnectSheet flow={flow} onConnected={onNext} />
    </OnboardingFrame>
  );
}
