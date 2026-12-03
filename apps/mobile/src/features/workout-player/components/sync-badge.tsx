import { Pill } from '@fitness/ui';
import { View } from 'react-native';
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
    <View accessible accessibilityRole="text" accessibilityLabel={label}>
      <Pill
        tone={status.kind === 'synced' ? 'eat' : 'neutral'}
        icon={status.kind === 'offline' ? 'offline' : 'synced'}
      >
        {label}
      </Pill>
    </View>
  );
}
