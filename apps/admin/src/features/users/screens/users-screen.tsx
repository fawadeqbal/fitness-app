import type { AdminUser } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatDate, formatNumber } from '@/lib/format';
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
  RowLink,
  SearchBox,
  Stack,
  Toolbar,
  type Column,
} from '@/ui';

import { UserStatus } from '../components/user-row-status';
import { UserDrawer } from '../components/user-drawer';
import { USERS_PAGE_SIZE, useUserPage } from '../hooks/use-users';

export function UsersScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim());
  const users = useUserPage({ search: debouncedSearch, page, pageSize: USERS_PAGE_SIZE });
  // Derived from the latest page, so the drawer always shows fresh data after a change.
  const selected = users.data?.users.find((user) => user.id === selectedId) ?? null;

  const columns: ReadonlyArray<Column<AdminUser>> = [
    {
      key: 'user',
      header: t('users.columns.user'),
      cell: (user) => (
        <RowLink
          label={user.displayName ?? t('users.unnamed')}
          secondary={user.email ?? t('users.guest')}
          accessibleLabel={t('users.open', { email: user.email ?? t('users.guest') })}
          onOpen={() => setSelectedId(user.id)}
        />
      ),
    },
    {
      key: 'joined',
      header: t('users.columns.joined'),
      cell: (user) => formatDate(user.joinedAt, locale),
    },
    {
      key: 'workouts',
      header: t('users.columns.workouts'),
      cell: (user) => formatNumber(user.workoutCount, locale),
      isNumeric: true,
    },
    {
      key: 'last',
      header: t('users.columns.lastWorkout'),
      cell: (user) =>
        user.lastWorkoutAt === null ? t('common.never') : formatDate(user.lastWorkoutAt, locale),
    },
    {
      key: 'status',
      header: t('users.columns.status'),
      cell: (user) => <UserStatus user={user} />,
    },
  ];

  return (
    <Stack>
      <PageHeader title={t('users.title')} description={t('users.description')} />
      <Panel isFlush>
        <Toolbar>
          <SearchBox
            label={t('users.search')}
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(0);
            }}
          />
        </Toolbar>
        {users.isPending ? <LoadingState /> : null}
        {users.isError ? (
          <ErrorState
            message={t(asMessageKey(users.error.messageKey))}
            onRetry={() => void users.refetch()}
          />
        ) : null}
        {users.data && users.data.total === 0 ? (
          debouncedSearch ? (
            <EmptyState
              title={t('users.noMatch', { search: debouncedSearch })}
              note={t('users.noMatchNote')}
            />
          ) : (
            <EmptyState title={t('users.empty')} note={t('users.emptyNote')} />
          )
        ) : null}
        {users.data && users.data.total > 0 ? (
          <>
            <DataTable
              caption={t('users.title')}
              columns={columns}
              rows={users.data.users}
              rowKey={(u) => u.id}
            />
            <Pager
              page={page}
              pageSize={USERS_PAGE_SIZE}
              total={users.data.total}
              onPage={setPage}
            />
          </>
        ) : null}
      </Panel>
      <UserDrawer key={selectedId ?? 'none'} user={selected} onClose={() => setSelectedId(null)} />
    </Stack>
  );
}
