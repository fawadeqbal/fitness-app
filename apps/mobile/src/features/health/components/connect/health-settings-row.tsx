import { HEALTH_METRICS } from '@fitness/core';
import { ListRow } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthAccess, useManageHealth } from '../../hooks/use-health';
import { useHealthConnectFlow } from '../../hooks/use-health-connect-flow';
import { HealthConnectSheet } from './health-connect-sheet';

/**
 * Health Connect in a settings list: how much is shared, and one tap to share or change it.
 * Hidden where Health Connect isn't available on the phone.
 */
export function HealthSettingsRow() {
  const { t } = useTranslation();
  const access = useHealthAccess();
  const manage = useManageHealth();
  const flow = useHealthConnectFlow();
  const availability = access.data?.availability;
  if (availability !== 'available' && availability !== 'needsUpdate') return null;
  const shared = HEALTH_METRICS.filter((metric) => access.data?.granted.includes(metric)).length;
  const isShared = availability === 'available' && shared > 0;
  const canAsk = availability === 'available' && !isShared;
  return (
    <>
      <ListRow
        isFlat
        icon="heart"
        iconBadge="move"
        title={t('health.connect.name')}
        subtitle={t('health.connect.subtitle')}
        value={
          isShared
            ? t('health.connect.connectedRow', { shared, total: HEALTH_METRICS.length })
            : t('health.connect.shareNone')
        }
        onPress={canAsk ? flow.open : manage}
        testID="health-settings-row"
      />
      <HealthConnectSheet flow={flow} />
    </>
  );
}
