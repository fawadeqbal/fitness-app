import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { ErrorState, LoadingState, PageHeader, Panel, Stack, StatCard, StatGrid } from '@/ui';

import { CohortTable } from '../components/cohort-table';
import { FeatureUsePanel } from '../components/feature-use-panel';
import { FunnelPanel } from '../components/funnel-panel';
import { useAnalytics } from '../hooks/use-analytics';

/** Activation funnel, weekly retention and feature use, from one server-side query. */
export function AnalyticsScreen() {
  const { t, i18n } = useTranslation();
  const analytics = useAnalytics();
  const n = (value: number) => formatNumber(value, i18n.language as Locale);

  return (
    <Stack>
      <PageHeader title={t('analytics.title')} description={t('analytics.description')} />
      {analytics.isPending ? (
        <Panel>
          <LoadingState />
        </Panel>
      ) : null}
      {analytics.isError ? (
        <Panel>
          <ErrorState
            message={t(asMessageKey(analytics.error.messageKey))}
            onRetry={() => void analytics.refetch()}
          />
        </Panel>
      ) : null}
      {analytics.data ? (
        <Stack>
          <StatGrid>
            <StatCard
              icon="progress"
              tone="info"
              label={t('analytics.activeUsers')}
              value={n(analytics.data.active_users_7d)}
            />
            <StatCard
              icon="coach"
              tone="brand"
              label={t('analytics.coachMessages')}
              value={n(analytics.data.coach_messages_7d)}
            />
          </StatGrid>
          <FunnelPanel funnel={analytics.data.funnel} />
          <CohortTable cohorts={analytics.data.cohorts} />
          <FeatureUsePanel
            features={analytics.data.features_7d}
            activeUsers={analytics.data.active_users_7d}
          />
        </Stack>
      ) : null}
    </Stack>
  );
}
