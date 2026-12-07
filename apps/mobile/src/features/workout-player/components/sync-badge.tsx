import { Icon, Pill, Stack, Text } from '@fitness/ui';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useSyncStatus } from '../hooks/use-sync';

/**
 * Quiet sync indicator: icon plus words, never colour alone and never a blocking error.
 * When everything is saved it steps back to a small muted line; a pill only appears
 * when there is something worth knowing (offline or waiting to sync).
 */
/** `isQuietWhenSaved`: nothing at all while every log is saved (Today stays clean). */
export function SyncBadge({ isQuietWhenSaved = false }: { isQuietWhenSaved?: boolean }) {
  const { t } = useTranslation();
  const status = useSyncStatus();
  if (isQuietWhenSaved && status.kind === 'synced') return null;
  const label =
    status.kind === 'synced'
      ? t('sync.synced')
      : status.kind === 'offline'
        ? t('sync.offline')
        : t('sync.pending', { count: status.count });
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={label}>
      {status.kind === 'synced' ? (
        <Stack direction="row" align="center" gap="xs">
          <Icon name="synced" size="sm" tone="tertiary" />
          <Text variant="footnote" tone="tertiary" numberOfLines={1}>
            {label}
          </Text>
        </Stack>
      ) : (
        <Pill tone="neutral" icon={status.kind === 'offline' ? 'offline' : 'synced'}>
          {label}
        </Pill>
      )}
    </View>
  );
}
