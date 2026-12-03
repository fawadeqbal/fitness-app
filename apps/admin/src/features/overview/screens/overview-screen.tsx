import type { Locale } from '@fitness/i18n';
import { Activity, Ban, Dumbbell, Repeat, Trophy, UserPlus, Users, Zap } from 'lucide-react';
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
              icon={Users}
              label={t('overview.totalUsers')}
              value={n(stats.data.totalUsers)}
            />
            <StatCard
              icon={UserPlus}
              label={t('overview.newUsers')}
              value={n(stats.data.newUsers7d)}
            />
            <StatCard
              icon={Activity}
              label={t('overview.activeUsers')}
              value={n(stats.data.activeUsers7d)}
            />
            <StatCard icon={Zap} label={t('overview.workouts')} value={n(stats.data.workouts7d)} />
            <StatCard icon={Repeat} label={t('overview.sets')} value={n(stats.data.sets7d)} />
            <StatCard
              icon={Trophy}
              label={t('overview.liveChallenges')}
              value={n(stats.data.liveChallenges)}
            />
            <StatCard
              icon={Dumbbell}
              label={t('overview.publishedExercises')}
              value={n(stats.data.publishedExercises)}
            />
            <StatCard
              icon={Ban}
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
