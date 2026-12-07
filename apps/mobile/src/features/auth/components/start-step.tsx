import { Button, CoachMark, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { OfflineNotice } from '@/features/offline';
import { useIsOnline } from '@/lib/query-network';

import { useStartAsGuest } from '../hooks/use-auth';

/**
 * The first screen: start training straight away, or sign in with an email code to bring an
 * existing account to this phone. One primary action: start.
 */
export function StartStep({ onUseEmail }: { onUseEmail: () => void }) {
  const { t } = useTranslation();
  const isOnline = useIsOnline();
  const start = useStartAsGuest();
  return (
    <Stack gap="lg">
      <Stack gap="sm" align="center">
        <CoachMark size="xl" />
        <Text variant="display" align="center" accessibilityRole="header">
          {t('auth.title')}
        </Text>
        <Text variant="bodyLarge" tone="secondary" align="center">
          {t('auth.startBody')}
        </Text>
      </Stack>
      {start.error ? (
        <Text variant="body" tone="danger" accessibilityRole="alert">
          {t(start.error.messageKey as 'errors.unknown')}
        </Text>
      ) : null}
      <OfflineNotice message={t('offline.signIn')} />
      <Button
        label={t('auth.start')}
        size="lg"
        isLoading={start.isPending}
        isDisabled={!isOnline}
        onPress={() => start.mutate(undefined)}
      />
      <Button label={t('auth.useEmail')} variant="secondary" size="lg" onPress={onUseEmail} />
    </Stack>
  );
}
