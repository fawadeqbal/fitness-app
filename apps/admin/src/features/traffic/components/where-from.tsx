import type { AdminTraffic } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber, formatPercent } from '@/lib/format';

import { BreakdownPanel } from './breakdown-panel';
import { countryName } from './country-name';
import { ratio } from './daily-buckets';

/** Countries and cities, from the visitor's IP at the time of the visit (never stored). */
export function WhereFrom({ traffic }: { traffic: AdminTraffic }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const n = (value: number) => formatNumber(value, locale);
  const place = (code: string) => countryName(code, locale) ?? t('traffic.unknownPlace');
  const share = (visitors: number) =>
    formatPercent(ratio(visitors, traffic.totals.visitors), locale);

  return (
    <>
      <BreakdownPanel
        title={t('traffic.countriesTitle')}
        rows={traffic.countries}
        rowKey={(row) => row.code || 'unknown'}
        columns={[
          { key: 'country', header: t('traffic.column.country'), cell: (row) => place(row.code) },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
          {
            key: 'share',
            header: t('traffic.column.share'),
            cell: (row) => share(row.visitors),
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
        title={t('traffic.citiesTitle')}
        rows={traffic.cities}
        rowKey={(row) => `${row.code}:${row.city}`}
        columns={[
          { key: 'city', header: t('traffic.column.city'), cell: (row) => row.city },
          { key: 'country', header: t('traffic.column.country'), cell: (row) => place(row.code) },
          {
            key: 'visitors',
            header: t('traffic.column.visitors'),
            cell: (row) => n(row.visitors),
            isNumeric: true,
          },
        ]}
      />
    </>
  );
}
