import type { DailyActivity } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatIsoDay, formatNumber } from '@/lib/format';
import { BarChart, DataTable, EmptyState, Panel } from '@/ui';

import { summarizeDaily } from './daily-summary';

export function DailyChart({ daily }: { daily: readonly DailyActivity[] }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const { total, busiestDay } = summarizeDaily(daily);
  const days = daily.length;

  return (
    <Panel title={t('overview.chartTitle')}>
      {busiestDay === null ? (
        <EmptyState title={t('overview.chartEmpty', { days })} />
      ) : (
        <>
          <BarChart
            summary={t('overview.chartSummary', {
              total: formatNumber(total, locale),
              days,
              day: formatIsoDay(busiestDay, locale),
            })}
            data={daily.map((d) => ({
              key: d.day,
              label: formatIsoDay(d.day, locale),
              value: d.workouts,
            }))}
            valueLabel={(value) => formatNumber(value, locale)}
          />
          <details>
            <summary>{t('overview.chartAsTable')}</summary>
            <DataTable
              caption={t('overview.chartTitle')}
              rows={daily}
              rowKey={(d) => d.day}
              columns={[
                {
                  key: 'day',
                  header: t('overview.chartDay'),
                  cell: (d) => formatIsoDay(d.day, locale),
                },
                {
                  key: 'workouts',
                  header: t('overview.chartWorkouts'),
                  cell: (d) => formatNumber(d.workouts, locale),
                  isNumeric: true,
                },
                {
                  key: 'active',
                  header: t('overview.chartActive'),
                  cell: (d) => formatNumber(d.activeUsers, locale),
                  isNumeric: true,
                },
                {
                  key: 'new',
                  header: t('overview.chartNew'),
                  cell: (d) => formatNumber(d.newUsers, locale),
                  isNumeric: true,
                },
              ]}
            />
          </details>
        </>
      )}
    </Panel>
  );
}
