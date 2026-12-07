import { Button, Card, Icon, Screen, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAuthRepository } from '@/features/auth';
import { OfflineNotice } from '@/features/offline';
import { useIsOnline } from '@/lib/query-network';

import { useExportData } from '../hooks/use-account-actions';

/**
 * Download my data: one file with everything logged, handed to the phone's share sheet. The
 * button shows each step (preparing, ready, failed with retry). The server copy needs signal.
 */
export function ExportScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const isOnline = useIsOnline();
  const { requiresSignIn } = useAuthRepository();
  const exportData = useExportData();
  const canExport = isOnline || !requiresSignIn;
  return (
    <Screen title={t('you.export')} onBack={router.back} backLabel={t('common.back')}>
      <OfflineNotice message={t('you.needsInternet')} />
      <Card>
        <Stack gap="lg">
          <Text variant="body">{t('you.exportBody')}</Text>
          <Button
            label={exportData.isPending ? t('you.exportPreparing') : t('you.exportPrepare')}
            leadingIcon="download"
            size="lg"
            isLoading={exportData.isPending}
            isDisabled={!canExport}
            onPress={() => exportData.mutate(t('you.exportTitle'))}
          />
        </Stack>
      </Card>
      {exportData.isSuccess ? (
        <Stack direction="row" gap="sm" align="center">
          <Icon name="checkCircle" tone="success" isFilled />
          <Stack grow>
            <Text variant="callout" accessibilityLiveRegion="polite">
              {t('you.exportDone')}
            </Text>
          </Stack>
        </Stack>
      ) : null}
      {exportData.isError ? (
        <Text variant="callout" tone="danger" accessibilityRole="alert">
          {t('you.exportError')}
        </Text>
      ) : null}
    </Screen>
  );
}
