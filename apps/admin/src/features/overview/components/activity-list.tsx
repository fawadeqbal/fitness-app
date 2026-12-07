import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { formatDate } from '@/lib/format';
import { DataTable, EmptyState, ErrorState, LoadingState, Panel } from '@/ui';

import { useRecentActivity } from '../hooks/use-overview';

const KNOWN_ACTIONS = [
  'insert',
  'update',
  'delete',
  'suspend',
  'unsuspend',
  'grant_admin',
  'revoke_admin',
  'gift_pro',
  'end_gift',
  'restore_gift',
  'paywall_on',
  'paywall_off',
] as const;
const KNOWN_TARGETS = [
  'exercises',
  'challenges',
  'user',
  'site_settings',
  'plan_settings',
  'billing_prices',
] as const;
type Action = (typeof KNOWN_ACTIONS)[number];
type Target = (typeof KNOWN_TARGETS)[number];

const isAction = (value: string): value is Action =>
  (KNOWN_ACTIONS as readonly string[]).includes(value);
const isTarget = (value: string): value is Target =>
  (KNOWN_TARGETS as readonly string[]).includes(value);

export function ActivityList() {
  const { t, i18n } = useTranslation();
  const activity = useRecentActivity();
  const locale = i18n.language as Locale;

  return (
    <Panel title={t('overview.activityTitle')} isFlush>
      {activity.isPending ? <LoadingState /> : null}
      {activity.isError ? (
        <ErrorState
          message={t(asMessageKey(activity.error.messageKey))}
          onRetry={() => void activity.refetch()}
        />
      ) : null}
      {activity.data?.length === 0 ? <EmptyState title={t('overview.activityEmpty')} /> : null}
      {activity.data && activity.data.length > 0 ? (
        <DataTable
          caption={t('overview.activityTitle')}
          rows={activity.data}
          rowKey={(entry) => String(entry.id)}
          columns={[
            {
              key: 'what',
              header: t('overview.activityTitle'),
              cell: (entry) =>
                t('overview.activityLine', {
                  action: isAction(entry.action)
                    ? t(`overview.action.${entry.action}`)
                    : entry.action,
                  target: isTarget(entry.targetType)
                    ? t(`overview.target.${entry.targetType}`)
                    : entry.targetType,
                  id: entry.targetId,
                }),
            },
            {
              key: 'when',
              header: t('overview.activityWhen'),
              cell: (entry) => formatDate(entry.createdAt, locale),
            },
          ]}
        />
      ) : null}
    </Panel>
  );
}
