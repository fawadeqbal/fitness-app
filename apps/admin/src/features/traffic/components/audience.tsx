import type { AdminTraffic } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';

import { BreakdownPanel } from './breakdown-panel';

/** Devices, operating systems, languages and the most viewed pages. */
export function Audience({ traffic }: { traffic: AdminTraffic }) {
  const { t, i18n } = useTranslation();
  const n = (value: number) => formatNumber(value, i18n.language as Locale);

  return (
    <>
      <BreakdownPanel
        title={t('traffic.devicesTitle')}
        rows={traffic.devices}
        rowKey={(row) => row.device}
        columns={[
          {
            key: 'device',
            header: t('traffic.column.device'),
            cell: (row) => t(`traffic.device.${row.device}`),
          },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
        ]}
      />
      <BreakdownPanel
        title={t('traffic.systemsTitle')}
        rows={traffic.systems}
        rowKey={(row) => row.os}
        columns={[
          {
            key: 'system',
            header: t('traffic.column.system'),
            cell: (row) => t(`traffic.os.${row.os}`),
          },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
        ]}
      />
      <BreakdownPanel
        title={t('traffic.languagesTitle')}
        hint={t('traffic.languagesHint')}
        rows={traffic.languages}
        rowKey={(row) => row.locale}
        columns={[
          {
            key: 'language',
            header: t('traffic.column.language'),
            cell: (row) => t(`traffic.language.${row.locale}`),
          },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
          {
            key: 'signups',
            header: t('traffic.column.signups'),
            cell: (row) => n(row.signups),
            isNumeric: true,
          },
        ]}
      />
      <BreakdownPanel
        title={t('traffic.pagesTitle')}
        rows={traffic.pages}
        rowKey={(row) => row.path}
        columns={[
          { key: 'page', header: t('traffic.column.page'), cell: (row) => row.path },
          {
            key: 'views',
            header: t('traffic.column.views'),
            cell: (row) => n(row.views),
            isNumeric: true,
          },
        ]}
      />
    </>
  );
}
