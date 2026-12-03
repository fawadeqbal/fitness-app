import { parseWaterLogRow, toWaterLogRow } from '@fitness/api';
import { appError, type WaterEntry } from '@fitness/core';

import { testUuid } from '@/test-utils/test-ids';

import { createMemoryStore } from '../key-value-store';
import { createOfflineCollection } from '../offline-collection';
import type { TableGateway } from '../table-gateway';

const T0 = Date.parse('2026-12-03T06:00:00.000Z');
const drink = (n: number, amountMl = 250): WaterEntry => ({
  id: testUuid(n),
  loggedAt: T0 + n,
  amountMl,
});

function setup(gateway: Partial<TableGateway> = {}) {
  const calls: string[] = [];
  const fullGateway: TableGateway = {
    upsert: async (table, row) => {
      calls.push(`upsert ${table} ${row.id}`);
    },
    remove: async (table, id) => {
      calls.push(`remove ${table} ${id}`);
    },
    list: async () => [],
    ...gateway,
  };
  const store = createMemoryStore();
  const collection = createOfflineCollection({
    table: 'water_logs',
    store,
    gateway: fullGateway,
    clock: () => T0,
    toRow: toWaterLogRow,
    parseRow: parseWaterLogRow,
  });
  return { collection, calls, store };
}

describe('offline collection', () => {
  it('saves on the device first, then syncs in order', async () => {
    const { collection, calls } = setup();
    await collection.save(drink(1));
    await collection.save(drink(2));
    await collection.save({ ...drink(1), amountMl: 500 });
    await collection.remove(testUuid(2));
    expect(await collection.list()).toEqual([{ ...drink(1), amountMl: 500 }]);
    expect(collection.pendingCount()).toBe(2);
    await collection.sync(T0);
    expect(calls).toEqual([`upsert water_logs ${testUuid(1)}`, `remove water_logs ${testUuid(2)}`]);
    expect(collection.pendingCount()).toBe(0);
  });

  it('keeps a retryable failure queued and waits for its backoff', async () => {
    let isOffline = true;
    const { collection } = setup({
      upsert: async () => {
        if (isOffline) throw appError('network');
      },
    });
    await collection.save(drink(1));
    await collection.sync(T0);
    expect(collection.pendingCount()).toBe(1);
    isOffline = false;
    await collection.sync(T0); // still backing off
    expect(collection.pendingCount()).toBe(1);
    await collection.sync(T0 + 60_000);
    expect(collection.pendingCount()).toBe(0);
  });

  it('drops a row the server will never accept', async () => {
    const { collection } = setup({
      upsert: async () => {
        throw appError('validation');
      },
    });
    await collection.save(drink(1));
    await collection.sync(T0);
    expect(collection.pendingCount()).toBe(0);
  });

  it('pulls rows this device has not seen, keeping local edits', async () => {
    const remote = [toWaterLogRow(drink(1, 999)), toWaterLogRow(drink(2)), { id: 'broken' }];
    const { collection } = setup({ list: async () => remote });
    await collection.save(drink(1));
    await collection.pull();
    expect(await collection.list()).toEqual([drink(1), drink(2)]);
    await collection.pull();
    expect(await collection.list()).toHaveLength(2);
  });

  it('skips a corrupt row on the device instead of hiding the history', async () => {
    const { collection, store } = setup();
    store.set('water_logs/rows', JSON.stringify([toWaterLogRow(drink(1)), { id: 'bad' }]));
    expect(await collection.list()).toEqual([drink(1)]);
  });
});
