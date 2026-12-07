import { Button, Card, Icon, IconBadge, Pill, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** Apps that share into Health Connect, so one connection covers them. Product names. */
const HUB_APPS: readonly string[] = ['Samsung Health', 'Fitbit', 'Google Fit'];

function HealthConnectHeader({ subtitle }: { subtitle: string }) {
  const { t } = useTranslation();
  return (
    <Stack direction="row" gap="md" align="center">
      <IconBadge icon="healthHub" tone="brand" />
      <Stack grow gap="xxs">
        <Text variant="bodyStrong" accessibilityRole="header">
          {t('health.connect.name')}
        </Text>
        <Text variant="label" tone="tertiary">
          {subtitle}
        </Text>
      </Stack>
    </Stack>
  );
}

interface HealthConnectCardProps {
  /** Opens the consent sheet. */
  onConnect: () => void;
  isAsking?: boolean;
  /**
   * A soft Connect button where the screen already has its main action (Today's workout).
   * Same card, same words; only the button's weight changes.
   */
  isQuiet?: boolean;
}

/** The one card that starts a first-time connection, on Onboarding, Today and Progress. */
export function HealthConnectCard({
  onConnect,
  isAsking = false,
  isQuiet = false,
}: HealthConnectCardProps) {
  const { t } = useTranslation();
  return (
    <Card testID="health-connect-card">
      <Stack gap="md">
        <HealthConnectHeader subtitle={t('health.connect.subtitle')} />
        <Text variant="callout" tone="secondary">
          {t('health.connect.body')}
        </Text>
        <Stack direction="row" gap="xs" wrap>
          {HUB_APPS.map((app) => (
            <Pill key={app}>{app}</Pill>
          ))}
        </Stack>
        <Stack direction="row" gap="xs" align="center">
          <Icon name="lock" tone="secondary" size="sm" />
          <Text variant="label" tone="secondary">
            {t('health.connect.privacy')}
          </Text>
        </Stack>
        <Button
          label={t('health.connect.cta')}
          variant={isQuiet ? 'brandTonal' : 'primary'}
          size="lg"
          leadingIcon="link"
          isLoading={isAsking}
          onPress={onConnect}
          testID="health-connect"
        />
      </Stack>
    </Card>
  );
}

/** Health Connect is installed but too old: the fix is its Play Store page. */
export function HealthUpdateCard({ onUpdate }: { onUpdate: () => void }) {
  const { t } = useTranslation();
  return (
    <Card testID="health-update">
      <Stack gap="md">
        <HealthConnectHeader subtitle={t('health.updateTitle')} />
        <Text variant="callout" tone="secondary">
          {t('health.updateBody')}
        </Text>
        <Button label={t('health.openStore')} variant="secondary" size="lg" onPress={onUpdate} />
      </Stack>
    </Card>
  );
}

interface HealthConnectedRowProps {
  shared: number;
  total: number;
  onManage: () => void;
}

/** Replaces the card once something is shared: how much, and a way to change it. */
export function HealthConnectedRow({ shared, total, onManage }: HealthConnectedRowProps) {
  const { t } = useTranslation();
  return (
    <Card padding="md" testID="health-connected">
      <Stack direction="row" gap="md" align="center">
        <IconBadge icon="check" tone="success" />
        <Stack grow gap="xxs">
          <Text variant="bodyStrong">{t('health.connect.name')}</Text>
          <Text variant="label" tone="tertiary">
            {t('health.connect.connectedRow', { shared, total })}
          </Text>
        </Stack>
        <Button
          label={t('health.connect.manage')}
          accessibilityLabel={t('health.connect.manageA11y')}
          variant="ghost"
          size="md"
          onPress={onManage}
        />
      </Stack>
    </Card>
  );
}
