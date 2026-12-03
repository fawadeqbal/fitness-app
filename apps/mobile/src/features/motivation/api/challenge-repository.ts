import { parseChallengeJoinRow, toChallengeJoinRow, type ChallengeJoin } from '@fitness/api';
import type { Challenge } from '@fitness/core';

import type { KeyValueStore } from '@/lib/key-value-store';
import { createOfflineCollection, type OfflineCollection } from '@/lib/offline-collection';
import type { TableGateway } from '@/lib/table-gateway';

/** Published challenges. Admins create them; everyone signed in can read them. */
export interface ChallengeRepository {
  listPublished(): Promise<readonly Challenge[]>;
}

export type ChallengeJoinCollection = OfflineCollection<ChallengeJoin>;

export const createChallengeJoinCollection = (deps: {
  store: KeyValueStore;
  gateway: TableGateway;
  clock: () => number;
}): ChallengeJoinCollection =>
  createOfflineCollection({
    ...deps,
    table: 'challenge_joins',
    toRow: toChallengeJoinRow,
    parseRow: parseChallengeJoinRow,
  });
