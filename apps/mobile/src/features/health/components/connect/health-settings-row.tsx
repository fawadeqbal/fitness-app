import { HEALTH_METRICS } from '@fitness/core';
import { ListRow } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useHealthAccess } from '../../hooks/use-health';

/**
 * Health Connect in a settings list: how much is shared; opens its own page.
 * Hidden where Health Connect isn't available on the phone.
 */
export function HealthSettingsRow() {
  const { t } = useTranslation();
  const router = useRouter();
  const access = useHealthAccess();
  const availability = access.data?.availability;
  if (availability !== 'available' && availability !== 'needsUpdate') return null;
  const shared = HEALTH_METRICS.filter((metric) => access.data?.granted.includes(metric)).length;
  return (
    <ListRow
      isFlat
      icon="heart"
      iconBadge="move"
      title={t('health.connect.name')}
      subtitle={t('health.connect.subtitle')}
      value={
        shared > 0
          ? t('health.connect.connectedRow', { shared, total: HEALTH_METRICS.length })
          : t('health.connect.shareNone')
      }
      onPress={() => router.push('/health-settings')}
      testID="health-settings-row"
    />
  );
}
