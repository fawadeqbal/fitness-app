import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from './button';
import { cx } from './cx';
import styles from './table.module.css';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  isNumeric?: boolean;
}

interface DataTableProps<T> {
  caption: string;
  columns: ReadonlyArray<Column<T>>;
  rows: readonly T[];
  rowKey: (row: T) => string;
}

/** Plain semantic table: screen readers announce headers with every cell. */
export function DataTable<T>({ caption, columns, rows, rowKey }: DataTableProps<T>) {
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cx(styles.th, column.isNumeric && styles.numeric)}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className={styles.row}>
              {columns.map((column) => (
                <td key={column.key} className={cx(styles.td, column.isNumeric && styles.numeric)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The first cell of a row: opens the row's drawer. Real button, so it is in the tab order. */
export function RowLink({
  label,
  secondary,
  onOpen,
  accessibleLabel,
}: {
  label: string;
  secondary?: string;
  onOpen: () => void;
  accessibleLabel: string;
}) {
  return (
    <button type="button" className={styles.rowLink} onClick={onOpen} aria-label={accessibleLabel}>
      <span>{label}</span>
      {secondary ? <span className={styles.secondaryLine}>{secondary}</span> : null}
    </button>
  );
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className={styles.toolbar}>{children}</div>;
}

export function BadgeList({ children }: { children: ReactNode }) {
  return <span className={styles.badges}>{children}</span>;
}

interface PagerProps {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
}

export function Pager({ page, pageSize, total, onPage }: PagerProps) {
  const { t } = useTranslation();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);
  return (
    <nav className={styles.pager} aria-label={t('common.pageOf', { page: page + 1, pages })}>
      <span>{t('common.showing', { from, to, total })}</span>
      <span className={styles.pagerButtons}>
        <Button
          variant="ghost"
          icon={ChevronLeft}
          onClick={() => onPage(page - 1)}
          disabled={page === 0}
        >
          {t('common.previous')}
        </Button>
        <Button
          variant="ghost"
          icon={ChevronRight}
          onClick={() => onPage(page + 1)}
          disabled={page + 1 >= pages}
        >
          {t('common.next')}
        </Button>
      </span>
    </nav>
  );
}
