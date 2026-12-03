import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { formatNumber } from '@/lib/format';
import { ErrorState, LoadingState, PageHeader, Panel, Stack, StatCard, StatGrid } from '@/ui';

import { ActivityList } from '../components/activity-list';
import { DailyChart } from '../components/daily-chart';
import { useDashboardStats } from '../hooks/use-overview';

export function OverviewScreen() {
  const { t, i18n } = useTranslation();
  const stats = useDashboardStats();
  const n = (value: number) => formatNumber(value, i18n.language as Locale);

  return (
    <Stack>
      <PageHeader title={t('overview.title')} description={t('overview.description')} />
      {stats.isPending ? (
        <Panel>
          <LoadingState />
        </Panel>
      ) : null}
      {stats.isError ? (
        <Panel>
          <ErrorState
            message={t(asMessageKey(stats.error.messageKey))}
            onRetry={() => void stats.refetch()}
          />
        </Panel>
      ) : null}
      {stats.data ? (
        <Stack>
          <StatGrid>
            <StatCard
              icon="group"
              tone="brand"
              label={t('overview.totalUsers')}
              value={n(stats.data.totalUsers)}
            />
            <StatCard
              icon="personAdd"
              tone="success"
              label={t('overview.newUsers')}
              value={n(stats.data.newUsers7d)}
            />
            <StatCard
              icon="progress"
              tone="info"
              label={t('overview.activeUsers')}
              value={n(stats.data.activeUsers7d)}
            />
            <StatCard
              icon="bolt"
              tone="warning"
              label={t('overview.workouts')}
              value={n(stats.data.workouts7d)}
            />
            <StatCard
              icon="repeat"
              tone="brand"
              label={t('overview.sets')}
              value={n(stats.data.sets7d)}
            />
            <StatCard
              icon="trophy"
              tone="success"
              label={t('overview.liveChallenges')}
              value={n(stats.data.liveChallenges)}
            />
            <StatCard
              icon="train"
              tone="info"
              label={t('overview.publishedExercises')}
              value={n(stats.data.publishedExercises)}
            />
            <StatCard
              icon="block"
              tone="danger"
              label={t('overview.suspendedUsers')}
              value={n(stats.data.suspendedUsers)}
            />
          </StatGrid>
          <DailyChart daily={stats.data.daily} />
        </Stack>
      ) : null}
      <ActivityList />
    </Stack>
  );
}
