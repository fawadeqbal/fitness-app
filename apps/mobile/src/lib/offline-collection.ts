import {
  appError,
  enqueue,
  isAppError,
  isRetryable,
  markFailed,
  markSent,
  type OfflineQueue,
} from '@fitness/core';

import type { KeyValueStore } from './key-value-store';
import { reportError } from './report-error';
import type { SyncedTable, TableGateway } from './table-gateway';

/**
 * A user-owned table that works offline (rulebook): writes land on the device first, a queue
 * syncs them when there is signal, and reads always come from the device.
 */
export interface OfflineCollection<T extends { id: string }> {
  list(): Promise<readonly T[]>;
  save(item: T): Promise<void>;
  remove(id: string): Promise<void>;
  pendingCount(): number;
  /** Sends everything due. Never throws: failures stay queued with backoff. */
  sync(now: number): Promise<void>;
  /** Merges the server's rows into the device (new phone, reinstall). Local edits win. */
  pull(): Promise<void>;
}

interface CollectionOptions<T, TRow extends { id: string }> {
  table: SyncedTable;
  store: KeyValueStore;
  gateway: TableGateway;
  clock: () => number;
  toRow: (item: T) => TRow;
  /** Zod-validated parse: device storage and the server are both untrusted boundaries. */
  parseRow: (input: unknown) => T;
}

type QueuePayload<TRow> = { readonly row: TRow } | { readonly id: string };

export function createOfflineCollection<T extends { id: string }, TRow extends { id: string }>({
  table,
  store,
  gateway,
  clock,
  toRow,
  parseRow,
}: CollectionOptions<T, TRow>): OfflineCollection<T> {
  const keys = { rows: `${table}/rows`, queue: `${table}/queue` };

  const readJson = (key: string): unknown => {
    const raw = store.getString(key);
    return raw === undefined ? undefined : JSON.parse(raw);
  };
  const readRows = (): unknown[] => {
    const rows = readJson(keys.rows);
    return Array.isArray(rows) ? rows : [];
  };
  const readItems = (): T[] => {
    const items: T[] = [];
    for (const row of readRows()) {
      try {
        items.push(parseRow(row));
      } catch (error) {
        // One bad row must not hide the rest of the history.
        reportError(appError('validation', error));
      }
    }
    return items;
  };
  const writeItems = (items: readonly T[]) =>
    store.set(keys.rows, JSON.stringify(items.map(toRow)));
  const readQueue = (): OfflineQueue<QueuePayload<TRow>> => {
    const queue = readJson(keys.queue);
    return Array.isArray(queue) ? (queue as OfflineQueue<QueuePayload<TRow>>) : [];
  };
  const writeQueue = (queue: OfflineQueue<QueuePayload<TRow>>) =>
    store.set(keys.queue, JSON.stringify(queue));

  return {
    async list() {
      return readItems();
    },

    async save(item) {
      const items = readItems();
      const next = items.some((existing) => existing.id === item.id)
        ? items.map((existing) => (existing.id === item.id ? item : existing))
        : [...items, item];
      writeItems(next);
      writeQueue(
        enqueue(
          readQueue(),
          { id: item.id, kind: 'upsert', payload: { row: toRow(item) } },
          clock(),
        ),
      );
    },

    async remove(id) {
      writeItems(readItems().filter((existing) => existing.id !== id));
      writeQueue(enqueue(readQueue(), { id, kind: 'delete', payload: { id } }, clock()));
    },

    pendingCount: () => readQueue().length,

    async sync(now) {
      for (const op of readQueue()) {
        if (op.nextAttemptAt > now) return;
        try {
          if ('row' in op.payload) await gateway.upsert(table, op.payload.row);
          else await gateway.remove(table, op.payload.id);
          writeQueue(markSent(readQueue(), op.id));
        } catch (error) {
          const failure = isAppError(error) ? error : appError('unknown', error);
          const shouldRetry = isRetryable(failure);
          writeQueue(markFailed(readQueue(), op.id, now, shouldRetry));
          if (shouldRetry) return;
          reportError(failure);
        }
      }
    },

    async pull() {
      const remote = await gateway.list(table);
      const pendingIds = new Set(readQueue().map((op) => op.id));
      const local = readItems();
      const localIds = new Set(local.map((item) => item.id));
      const incoming: T[] = [];
      for (const row of remote) {
        try {
          const item = parseRow(row);
          if (!localIds.has(item.id) && !pendingIds.has(item.id)) incoming.push(item);
        } catch (error) {
          reportError(appError('validation', error));
        }
      }
      if (incoming.length > 0) writeItems([...local, ...incoming]);
    },
  };
}
