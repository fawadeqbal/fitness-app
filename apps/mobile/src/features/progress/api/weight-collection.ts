import { parseWeightLogRow, toWeightLogRow } from '@fitness/api';
import type { WeightEntry } from '@fitness/core';

import type { KeyValueStore } from '@/lib/key-value-store';
import { createOfflineCollection, type OfflineCollection } from '@/lib/offline-collection';
import type { TableGateway } from '@/lib/table-gateway';

export type WeightCollection = OfflineCollection<WeightEntry>;

export const createWeightCollection = (deps: {
  store: KeyValueStore;
  gateway: TableGateway;
  clock: () => number;
}): WeightCollection =>
  createOfflineCollection({
    ...deps,
    table: 'weight_logs',
    toRow: toWeightLogRow,
    parseRow: parseWeightLogRow,
  });
