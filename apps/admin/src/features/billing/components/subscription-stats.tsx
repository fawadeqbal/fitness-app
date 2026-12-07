import type { SubscriptionStats as Stats } from '@fitness/api';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { ErrorState, LoadingState, Muted, Panel, Stack, StatCard, StatGrid } from '@/ui';

import { usePlanText } from '../hooks/use-plan-text';
import { useSubscriptionStats } from '../hooks/use-subscriptions';

function StatCards({ stats }: { stats: Stats }) {
  const { t } = useTranslation();
  const { locale, money } = usePlanText();
  const n = (value: number) => formatNumber(value, locale);
  const revenue =
    stats.revenue30d.length === 0
      ? t('subscriptions.revenueNone')
      : stats.revenue30d.map((total) => money(total.amount, total.currency)).join(' · ');
  return (
    <StatGrid>
      <StatCard icon="premium" label={t('subscriptions.paying')} value={n(stats.paying)} />
      <StatCard
        icon="calendar"
        tone="info"
        label={t('subscriptions.payingMonthly')}
        value={n(stats.payingMonthly)}
      />
      <StatCard
        icon="event"
        tone="info"
        label={t('subscriptions.payingYearly')}
        value={n(stats.payingYearly)}
      />
      <StatCard
        icon="timer"
        tone="success"
        label={t('subscriptions.trials')}
        value={n(stats.trials)}
      />
      <StatCard
        icon="warning"
        tone="danger"
        label={t('subscriptions.problems')}
        value={n(stats.grace + stats.onHold)}
      />
      <StatCard icon="medal" tone="brand" label={t('subscriptions.gifts')} value={n(stats.gifts)} />
      <StatCard
        icon="reminder"
        tone="warning"
        label={t('subscriptions.giftsEnding')}
        value={n(stats.giftsEnding7d)}
      />
      <StatCard
        icon="trendingUp"
        tone="success"
        label={t('subscriptions.revenue')}
        value={revenue}
      />
    </StatGrid>
  );
}

/** Counts of paying people, trials, problems and gifts, and the last 30 days of revenue. */
export function SubscriptionStats() {
  const { t } = useTranslation();
  const stats = useSubscriptionStats();
  if (stats.isPending)
    return (
      <Panel>
        <LoadingState />
      </Panel>
    );
  if (stats.isError)
    return (
      <Panel>
        <ErrorState
          message={t(asMessageKey(stats.error.messageKey))}
          onRetry={() => void stats.refetch()}
        />
      </Panel>
    );
  return (
    <Stack>
      <StatCards stats={stats.data} />
      <Muted>{t('subscriptions.revenueNote')}</Muted>
    </Stack>
  );
}
