import type { AdminAnalytics } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatIsoDay, formatNumber, formatPercent } from '@/lib/format';
import { DataTable, EmptyState, Muted, Panel, type Column } from '@/ui';

import { ratio } from './ratio';

type Cohort = AdminAnalytics['cohorts'][number];

/** One row per sign-up week; each later week shows the share who came back (blank: not yet). */
export function CohortTable({ cohorts }: { cohorts: AdminAnalytics['cohorts'] }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const rows = cohorts.filter((cohort) => cohort.size > 0);
  const offsets = Math.max(0, ...rows.map((cohort) => cohort.retained.length));
  const columns: Column<Cohort>[] = [
    {
      key: 'week',
      header: t('analytics.cohortWeek'),
      cell: (cohort) => formatIsoDay(cohort.week, locale),
    },
    {
      key: 'size',
      header: t('analytics.cohortSize'),
      cell: (cohort) => formatNumber(cohort.size, locale),
      isNumeric: true,
    },
    ...Array.from({ length: offsets }, (_, week) => ({
      key: `w${week}`,
      header: t('analytics.cohortOffset', { week }),
      cell: (cohort: Cohort) => {
        const retained = cohort.retained[week];
        return retained === undefined ? '' : formatPercent(ratio(retained, cohort.size), locale);
      },
      isNumeric: true,
    })),
  ];
  return (
    <Panel title={t('analytics.cohortsTitle')}>
      <Muted>{t('analytics.cohortsHint')}</Muted>
      {rows.length === 0 ? (
        <EmptyState title={t('analytics.cohortsEmpty')} />
      ) : (
        <DataTable
          caption={t('analytics.cohortsTitle')}
          rows={rows}
          rowKey={(cohort) => cohort.week}
          columns={columns}
        />
      )}
    </Panel>
  );
}
