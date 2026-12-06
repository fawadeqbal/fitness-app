import { useTranslation } from 'react-i18next';

import { DataTable, EmptyState, Muted, Panel, type Column } from '@/ui';

interface BreakdownPanelProps<T> {
  title: string;
  hint?: string;
  /** Shown instead of the table when there are no rows. */
  emptyText?: string;
  rows: readonly T[];
  rowKey: (row: T) => string;
  columns: ReadonlyArray<Column<T>>;
}

/** One "top list" on the Traffic page: a titled table, or a calm empty state. */
export function BreakdownPanel<T>({
  title,
  hint,
  emptyText,
  rows,
  rowKey,
  columns,
}: BreakdownPanelProps<T>) {
  const { t } = useTranslation();
  return (
    <Panel title={title}>
      {hint ? <Muted>{hint}</Muted> : null}
      {rows.length === 0 ? (
        <EmptyState title={emptyText ?? t('traffic.listEmpty')} />
      ) : (
        <DataTable caption={title} rows={rows} rowKey={rowKey} columns={columns} />
      )}
    </Panel>
  );
}
