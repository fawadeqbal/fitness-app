import { SUBSCRIBER_FILTERS, type Subscriber, type SubscriberFilter } from '@fitness/api';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import {
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Pager,
  Panel,
  RadioChips,
  RowLink,
  SearchBox,
  Stack,
  Toolbar,
  type Column,
} from '@/ui';

import { PlanBadges } from '../components/plan-badges';
import { SubscriberDrawer } from '../components/subscriber-drawer';
import { SubscriptionStats } from '../components/subscription-stats';
import { usePlanText } from '../hooks/use-plan-text';
import { SUBSCRIBERS_PAGE_SIZE, useSubscriberPage } from '../hooks/use-subscriptions';
import { planDateLine } from '../plan-lines';

/** Everyone who pays, tried, or was given Pro: counts, revenue, a filtered list, each person. */
export function SubscriptionsScreen() {
  const { t } = useTranslation();
  const text = usePlanText();
  const [filter, setFilter] = useState<SubscriberFilter>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim());
  const people = useSubscriberPage({
    filter,
    search: debouncedSearch,
    page,
    pageSize: SUBSCRIBERS_PAGE_SIZE,
  });
  const selected = people.data?.subscribers.find((s) => s.userId === selectedId) ?? null;
  const isNarrowed = filter !== 'all' || debouncedSearch !== '';

  const columns: ReadonlyArray<Column<Subscriber>> = [
    {
      key: 'person',
      header: t('subscriptions.columns.person'),
      cell: (s) => (
        <RowLink
          label={s.displayName ?? t('subscriptions.unnamed')}
          secondary={s.email}
          accessibleLabel={t('subscriptions.open', { email: s.email })}
          onOpen={() => setSelectedId(s.userId)}
        />
      ),
    },
    {
      key: 'plan',
      header: t('subscriptions.columns.plan'),
      cell: (s) => (s.state === null ? t('billing.gift') : text.planName(s.planId)),
    },
    {
      key: 'status',
      header: t('subscriptions.columns.status'),
      cell: (s) => <PlanBadges state={s.state} hasGift={s.giftEndsAt !== null} isTest={s.isTest} />,
    },
    {
      key: 'ends',
      header: t('subscriptions.columns.ends'),
      cell: (s) => text.dateLine(planDateLine(s)),
    },
    {
      key: 'provider',
      header: t('subscriptions.columns.provider'),
      cell: (s) => (s.provider === null ? t('billing.gift') : text.providerName(s.provider)),
    },
  ];

  return (
    <Stack>
      <PageHeader title={t('subscriptions.title')} description={t('subscriptions.description')} />
      <SubscriptionStats />
      <Panel isFlush>
        <Toolbar>
          <RadioChips
            legend={t('subscriptions.filter')}
            isLegendHidden
            options={SUBSCRIBER_FILTERS.map((value) => ({
              value,
              label: t(`subscriptions.filters.${value}`),
            }))}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(0);
            }}
          />
          <SearchBox
            label={t('subscriptions.search')}
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(0);
            }}
          />
        </Toolbar>
        {people.isPending ? <LoadingState /> : null}
        {people.isError ? (
          <ErrorState
            message={t(asMessageKey(people.error.messageKey))}
            onRetry={() => void people.refetch()}
          />
        ) : null}
        {people.data?.total === 0 ? (
          isNarrowed ? (
            <EmptyState title={t('subscriptions.noMatch')} note={t('subscriptions.noMatchNote')} />
          ) : (
            <EmptyState title={t('subscriptions.empty')} note={t('subscriptions.emptyNote')} />
          )
        ) : null}
        {people.data && people.data.total > 0 ? (
          <>
            <DataTable
              caption={t('subscriptions.title')}
              columns={columns}
              rows={people.data.subscribers}
              rowKey={(s) => s.userId}
            />
            <Pager
              page={page}
              pageSize={SUBSCRIBERS_PAGE_SIZE}
              total={people.data.total}
              onPage={setPage}
            />
          </>
        ) : null}
      </Panel>
      <SubscriberDrawer
        key={selectedId ?? 'none'}
        subscriber={selected}
        onClose={() => setSelectedId(null)}
      />
    </Stack>
  );
}
