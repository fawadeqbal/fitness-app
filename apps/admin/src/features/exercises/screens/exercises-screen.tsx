import type { ExerciseEntry } from '@fitness/core';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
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
  SearchBox,
  SelectField,
  Stack,
  Toolbar,
  type Column,
} from '@/ui';

import { ExerciseDrawer } from '../components/exercise-drawer';
import styles from '../components/exercises.module.css';
import {
  PUBLISH_FILTERS,
  filterExercises,
  type PublishFilter,
} from '../components/filter-exercises';
import { useExercises } from '../hooks/use-exercises';

/** Which drawer is open: none, a new entry, or an existing one by id. */
type Editing = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; id: string };

export function ExercisesScreen() {
  const { t } = useTranslation();
  const exercises = useExercises();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<PublishFilter>('all');
  const [editing, setEditing] = useState<Editing>({ mode: 'closed' });
  const all = exercises.data ?? [];
  const visible = filterExercises(all, search, filter);
  const editingEntry =
    editing.mode === 'edit' ? (all.find((e) => e.id === editing.id) ?? null) : null;
  const close = () => setEditing({ mode: 'closed' });

  const columns: ReadonlyArray<Column<ExerciseEntry>> = [
    {
      key: 'name',
      header: t('exercises.columns.name'),
      cell: (e) => (
        <RowLink
          label={e.name.en}
          secondary={e.name.ur || e.id}
          accessibleLabel={t('exercises.open', { name: e.name.en })}
          onOpen={() => setEditing({ mode: 'edit', id: e.id })}
        />
      ),
    },
    {
      key: 'muscles',
      header: t('exercises.columns.muscles'),
      cell: (e) => e.primaryMuscles.map((m) => t(`exercises.muscle.${m}`)).join(', '),
    },
    {
      key: 'equipment',
      header: t('exercises.columns.equipment'),
      cell: (e) => t(`exercises.equipment.${e.equipment}`),
    },
    {
      key: 'level',
      header: t('exercises.columns.level'),
      cell: (e) => t(`exercises.level.${e.level}`),
    },
    {
      key: 'status',
      header: t('exercises.columns.status'),
      cell: (e) =>
        e.isPublished ? (
          <Badge tone="success">{t('exercises.status.published')}</Badge>
        ) : (
          <Badge>{t('exercises.status.draft')}</Badge>
        ),
    },
  ];

  const addButton = (
    <Button variant="primary" icon={Plus} onClick={() => setEditing({ mode: 'new' })}>
      {t('exercises.add')}
    </Button>
  );

  return (
    <Stack>
      <PageHeader
        title={t('exercises.title')}
        description={t('exercises.description')}
        actions={addButton}
      />
      <Panel isFlush>
        <Toolbar>
          <div className={styles.filters}>
            <SearchBox label={t('exercises.search')} value={search} onChange={setSearch} />
            <SelectField
              label={t('exercises.filter.label')}
              value={filter}
              onChange={(event) =>
                setFilter(PUBLISH_FILTERS.find((f) => f === event.target.value) ?? 'all')
              }
              options={PUBLISH_FILTERS.map((f) => ({
                value: f,
                label: t(`exercises.filter.${f}`),
              }))}
            />
          </div>
        </Toolbar>
        {exercises.isPending ? <LoadingState /> : null}
        {exercises.isError ? (
          <ErrorState
            message={t(asMessageKey(exercises.error.messageKey))}
            onRetry={() => void exercises.refetch()}
          />
        ) : null}
        {exercises.data && all.length === 0 ? (
          <EmptyState title={t('exercises.empty')} note={t('exercises.emptyNote')} />
        ) : null}
        {all.length > 0 && visible.length === 0 ? (
          <EmptyState title={t('exercises.noMatch')} note={t('exercises.noMatchNote')} />
        ) : null}
        {visible.length > 0 ? (
          <DataTable
            caption={t('exercises.title')}
            columns={columns}
            rows={visible}
            rowKey={(e) => e.id}
          />
        ) : null}
      </Panel>
      <ExerciseDrawer
        key={editing.mode === 'edit' ? editing.id : editing.mode}
        entry={editingEntry}
        isOpen={editing.mode === 'new' || editingEntry !== null}
        onClose={close}
      />
    </Stack>
  );
}
