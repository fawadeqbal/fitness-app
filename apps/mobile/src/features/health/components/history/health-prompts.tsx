import { Button, Card, IconBadge, Stack, Text } from '@fitness/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useConnectHealth, useManageHealth } from '../../hooks/use-health';

function PromptCard({
  title,
  body,
  testID,
  children,
}: {
  title: string;
  body: string;
  testID: string;
  children: ReactNode;
}) {
  return (
    <Card testID={testID}>
      <Stack gap="md">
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
        {children}
      </Stack>
    </Card>
  );
}

/** Not connected yet: says what is read and that it stays on the phone, then asks on tap. */
export function HealthConnectPrompt() {
  const { t } = useTranslation();
  const connect = useConnectHealth();
  const manage = useManageHealth();
  const isNothingShared = connect.isSuccess && connect.data.length === 0;
  return (
    <PromptCard
      title={t('healthHistory.connectTitle')}
      body={t('healthHistory.connectBody')}
      testID="health-history-connect"
    >
      <Text variant="label" tone="secondary">
        {t('health.privacy')}
      </Text>
      {isNothingShared || connect.isError ? (
        <Text variant="label" tone="secondary" accessibilityRole="alert">
          {t(isNothingShared ? 'health.nothingShared' : 'health.connectError')}
        </Text>
      ) : null}
      <Button
        label={t(isNothingShared ? 'health.openSettings' : 'health.connect')}
        variant="primary"
        leadingIcon="link"
        isLoading={connect.isPending}
        onPress={isNothingShared ? manage : () => connect.mutate()}
      />
    </PromptCard>
  );
}

/** Health Connect is installed but too old. */
export function HealthUpdatePrompt() {
  const { t } = useTranslation();
  const manage = useManageHealth();
  return (
    <PromptCard
      title={t('health.updateTitle')}
      body={t('health.updateBody')}
      testID="health-history-update"
    >
      <Button label={t('health.openSettings')} variant="secondary" onPress={manage} />
    </PromptCard>
  );
}

/** Some categories are not shared (for example, people who connected when only 3 were asked). */
export function HealthShareMore() {
  const { t } = useTranslation();
  const connect = useConnectHealth();
  return (
    <Stack gap="xs" testID="health-share-more">
      <Text variant="label" tone="tertiary">
        {t('healthHistory.shareMoreBody')}
      </Text>
      <Button
        label={t('healthHistory.shareMore')}
        variant="ghost"
        leadingIcon="add"
        isLoading={connect.isPending}
        onPress={() => connect.mutate()}
      />
    </Stack>
  );
}
