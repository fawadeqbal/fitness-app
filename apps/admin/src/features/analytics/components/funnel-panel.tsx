import type { AdminAnalytics } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber, formatPercent } from '@/lib/format';
import { BarChart, DataTable, EmptyState, Panel } from '@/ui';

import { ratio } from './ratio';

const STEPS = ['signed_up', 'onboarded', 'first_workout', 'three_workouts'] as const;
type Step = (typeof STEPS)[number];

/** Sign-up to three workouts: where new people stop. Bars plus a table for screen readers. */
export function FunnelPanel({ funnel }: { funnel: AdminAnalytics['funnel'] }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const pct = (step: Step) => formatPercent(ratio(funnel[step], funnel.signed_up), locale);
  return (
    <Panel title={t('analytics.funnelTitle')}>
      {funnel.signed_up === 0 ? (
        <EmptyState title={t('analytics.funnelEmpty')} />
      ) : (
        <>
          <BarChart
            summary={t('analytics.funnelSummary', { rate: pct('three_workouts') })}
            data={STEPS.map((step) => ({
              key: step,
              label: t(`analytics.step.${step}`),
              value: funnel[step],
            }))}
            valueLabel={(value) => formatNumber(value, locale)}
          />
          <DataTable
            caption={t('analytics.funnelTitle')}
            rows={STEPS}
            rowKey={(step) => step}
            columns={[
              {
                key: 'step',
                header: t('analytics.funnelTitle'),
                cell: (step) => t(`analytics.step.${step}`),
              },
              {
                key: 'count',
                header: t('analytics.cohortSize'),
                cell: (step) => formatNumber(funnel[step], locale),
                isNumeric: true,
              },
              {
                key: 'rate',
                header: '%',
                cell: (step) => t('analytics.ofSignups', { rate: pct(step) }),
                isNumeric: true,
              },
            ]}
          />
        </>
      )}
    </Panel>
  );
}
