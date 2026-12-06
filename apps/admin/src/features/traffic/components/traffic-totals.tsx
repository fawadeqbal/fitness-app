import type { AdminTraffic } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';
import { StatCard, StatGrid } from '@/ui';

/** The four headline numbers for the period. */
export function TrafficTotals({ totals }: { totals: AdminTraffic['totals'] }) {
  const { t, i18n } = useTranslation();
  const n = (value: number) => formatNumber(value, i18n.language as Locale);
  return (
    <StatGrid>
      <StatCard
        icon="group"
        tone="info"
        label={t('traffic.totals.visitors')}
        value={n(totals.visitors)}
      />
      <StatCard
        icon="visibility"
        tone="neutral"
        label={t('traffic.totals.views')}
        value={n(totals.views)}
      />
      <StatCard
        icon="download"
        tone="brand"
        label={t('traffic.totals.downloads')}
        value={n(totals.downloads)}
      />
      <StatCard
        icon="personAdd"
        tone="success"
        label={t('traffic.totals.signups')}
        value={n(totals.signups)}
      />
    </StatGrid>
  );
}
