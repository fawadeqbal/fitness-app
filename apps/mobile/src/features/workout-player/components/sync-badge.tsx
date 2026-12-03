import { Icon, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useSyncStatus } from '../hooks/use-sync';

/** Quiet sync indicator: icon plus words, never colour alone and never a blocking error. */
export function SyncBadge() {
  const { t } = useTranslation();
  const status = useSyncStatus();
  const label =
    status.kind === 'synced'
      ? t('sync.synced')
      : status.kind === 'offline'
        ? t('sync.offline')
        : t('sync.pending', { count: status.count });
  return (
    <Stack
      direction="row"
      gap="xs"
      align="center"
      accessibilityRole="text"
      accessibilityLabel={label}
      accessible
    >
      <Icon
        name={status.kind === 'offline' ? 'offline' : 'synced'}
        size="sm"
        tone={status.kind === 'synced' ? 'success' : 'tertiary'}
      />
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
    </Stack>
  );
}
