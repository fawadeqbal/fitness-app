import type { AdminTraffic } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatIsoDay, formatNumber } from '@/lib/format';
import { BarChart, DataTable, Panel } from '@/ui';

import { bucketDays, summarizeVisitors } from './daily-buckets';

/** Matches the Overview chart, so labels stay readable at 90 days. */
const MAX_BARS = 14;

export function DailyTraffic({ daily }: { daily: AdminTraffic['daily'] }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const n = (value: number) => formatNumber(value, locale);
  const { visitors, busiestDay } = summarizeVisitors(daily);

  return (
    <Panel title={t('traffic.dailyTitle')}>
      <BarChart
        summary={t('traffic.dailySummary', {
          total: n(visitors),
          days: daily.length,
          day: busiestDay ? formatIsoDay(busiestDay, locale) : '—',
        })}
        data={bucketDays(daily, MAX_BARS).map((bucket) => ({
          key: bucket.start,
          label: formatIsoDay(bucket.start, locale),
          value: bucket.visitors,
        }))}
        valueLabel={n}
      />
      <details>
        <summary>{t('traffic.dailyAsTable')}</summary>
        <DataTable
          caption={t('traffic.dailyTitle')}
          rows={daily}
          rowKey={(day) => day.day}
          columns={[
            {
              key: 'day',
              header: t('traffic.column.day'),
              cell: (day) => formatIsoDay(day.day, locale),
            },
            {
              key: 'visitors',
              header: t('traffic.column.visitors'),
              cell: (day) => n(day.visitors),
              isNumeric: true,
            },
            {
              key: 'views',
              header: t('traffic.column.views'),
              cell: (day) => n(day.views),
              isNumeric: true,
            },
            {
              key: 'downloads',
              header: t('traffic.column.downloads'),
              cell: (day) => n(day.downloads),
              isNumeric: true,
            },
            {
              key: 'signups',
              header: t('traffic.column.signups'),
              cell: (day) => n(day.signups),
              isNumeric: true,
            },
          ]}
        />
      </details>
    </Panel>
  );
}
