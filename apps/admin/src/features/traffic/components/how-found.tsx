import type { AdminTraffic } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';

import { BreakdownPanel } from './breakdown-panel';

/** Sources, referring websites and tagged campaign links. */
export function HowFound({ traffic }: { traffic: AdminTraffic }) {
  const { t, i18n } = useTranslation();
  const n = (value: number) => formatNumber(value, i18n.language as Locale);

  return (
    <>
      <BreakdownPanel
        title={t('traffic.sourcesTitle')}
        rows={traffic.sources}
        rowKey={(row) => row.source}
        columns={[
          {
            key: 'source',
            header: t('traffic.column.source'),
            cell: (row) => t(`traffic.source.${row.source}`),
          },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
          {
            key: 'downloads',
            header: t('traffic.column.downloads'),
            cell: (row) => n(row.downloads),
            isNumeric: true,
          },
        ]}
      />
      <BreakdownPanel
        title={t('traffic.referrersTitle')}
        rows={traffic.referrers}
        rowKey={(row) => row.host}
        columns={[
          { key: 'site', header: t('traffic.column.site'), cell: (row) => row.host },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
        ]}
      />
      <BreakdownPanel
        title={t('traffic.campaignsTitle')}
        emptyText={t('traffic.campaignsEmpty')}
        rows={traffic.campaigns}
        rowKey={(row) => `${row.campaign}:${row.source}:${row.medium}`}
        columns={[
          { key: 'campaign', header: t('traffic.column.campaign'), cell: (row) => row.campaign },
          {
            key: 'origin',
            header: t('traffic.column.sourceMedium'),
            cell: (row) => [row.source, row.medium].filter(Boolean).join(' / ') || '—',
          },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
          {
            key: 'downloads',
            header: t('traffic.column.downloads'),
            cell: (row) => n(row.downloads),
            isNumeric: true,
          },
        ]}
      />
    </>
  );
}
