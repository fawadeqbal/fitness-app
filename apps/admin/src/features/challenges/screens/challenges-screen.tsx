import {
  challengeLengthDays,
  challengeEntryStatus,
  toIsoDay,
  type ChallengeEntry,
  type ChallengeEntryStatus,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatIsoDay, formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { useServices } from '@/providers/services';
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Panel,
  RowLink,
  Stack,
  type Column,
  type Tone,
} from '@/ui';

import { ChallengeDrawer } from '../components/challenge-drawer';
import { useChallenges } from '../hooks/use-challenges';

const STATUS_TONE: Record<ChallengeEntryStatus, Tone> = {
  draft: 'neutral',
  scheduled: 'info',
  live: 'success',
  ended: 'warning',
};

type Editing = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; id: string };

export function ChallengesScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const { clock } = useServices();
  const today = toIsoDay(clock());
  const challenges = useChallenges();
  const [editing, setEditing] = useState<Editing>({ mode: 'closed' });
  const all = challenges.data ?? [];
  const editingChallenge =
    editing.mode === 'edit' ? (all.find((c) => c.id === editing.id) ?? null) : null;

  const columns: ReadonlyArray<Column<ChallengeEntry>> = [
    {
      key: 'title',
      header: t('challenges.columns.title'),
      cell: (c) => (
        <RowLink
          label={c.title.en}
          {...(c.title.ur ? { secondary: c.title.ur } : {})}
          accessibleLabel={t('challenges.open', { title: c.title.en })}
          onOpen={() => setEditing({ mode: 'edit', id: c.id })}
        />
      ),
    },
    {
      key: 'goal',
      header: t('challenges.columns.goal'),
      cell: (c) => t(`challenges.goal.${c.metric}`, { target: formatNumber(c.target, locale) }),
    },
    {
      key: 'dates',
      header: t('challenges.columns.dates'),
      cell: (c) =>
        t('challenges.dates', {
          start: formatIsoDay(c.startsOn, locale),
          end: formatIsoDay(c.endsOn, locale),
          days: challengeLengthDays(c),
        }),
    },
    {
      key: 'status',
      header: t('challenges.columns.status'),
      cell: (c) => {
        const status = challengeEntryStatus(c, today);
        return <Badge tone={STATUS_TONE[status]}>{t(`challenges.status.${status}`)}</Badge>;
      },
    },
  ];

  return (
    <Stack>
      <PageHeader
        title={t('challenges.title')}
        description={t('challenges.description')}
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setEditing({ mode: 'new' })}>
            {t('challenges.add')}
          </Button>
        }
      />
      <Panel isFlush>
        {challenges.isPending ? <LoadingState /> : null}
        {challenges.isError ? (
          <ErrorState
            message={t(asMessageKey(challenges.error.messageKey))}
            onRetry={() => void challenges.refetch()}
          />
        ) : null}
        {challenges.data && all.length === 0 ? (
          <EmptyState title={t('challenges.empty')} note={t('challenges.emptyNote')} />
        ) : null}
        {all.length > 0 ? (
          <DataTable
            caption={t('challenges.title')}
            columns={columns}
            rows={all}
            rowKey={(c) => c.id}
          />
        ) : null}
      </Panel>
      <ChallengeDrawer
        key={editing.mode === 'edit' ? editing.id : editing.mode}
        challenge={editingChallenge}
        isOpen={editing.mode === 'new' || editingChallenge !== null}
        onClose={() => setEditing({ mode: 'closed' })}
      />
    </Stack>
  );
}
