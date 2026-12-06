import type { AdminTraffic } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber, formatPercent } from '@/lib/format';
import { BarChart, DataTable, Panel } from '@/ui';

import { ratio } from './daily-buckets';

const STEPS = ['visitors', 'downloaders', 'signups'] as const;
type Step = (typeof STEPS)[number];

/** Visitors, then the ones who downloaded, then app sign-ups. Bars plus a table. */
export function TrafficFunnel({ totals }: { totals: AdminTraffic['totals'] }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const pct = (step: Step) => formatPercent(ratio(totals[step], totals.visitors), locale);
  return (
    <Panel title={t('traffic.funnelTitle')}>
      <BarChart
        summary={t('traffic.funnelSummary', { rate: pct('downloaders') })}
        data={STEPS.map((step) => ({
          key: step,
          label: t(`traffic.step.${step}`),
          value: totals[step],
        }))}
        valueLabel={(value) => formatNumber(value, locale)}
      />
      <DataTable
        caption={t('traffic.funnelTitle')}
        rows={STEPS}
        rowKey={(step) => step}
        columns={[
          {
            key: 'step',
            header: t('traffic.column.step'),
            cell: (step) => t(`traffic.step.${step}`),
          },
          {
            key: 'count',
            header: t('traffic.column.people'),
            cell: (step) => formatNumber(totals[step], locale),
            isNumeric: true,
          },
          {
            key: 'rate',
            header: t('traffic.column.share'),
            cell: (step) => t('traffic.ofVisitors', { rate: pct(step) }),
            isNumeric: true,
          },
        ]}
      />
    </Panel>
  );
}
