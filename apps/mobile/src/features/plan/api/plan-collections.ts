import {
  parseDailyCheckInRow,
  parsePlannedEntryRow,
  parseTrainingProfileRow,
  toDailyCheckInRow,
  toPlannedEntryRow,
  toTrainingProfileRow,
} from '@fitness/api';
import type { DailyCheckIn, PlannedEntry, TrainingProfile } from '@fitness/core';

import type { KeyValueStore } from '@/lib/key-value-store';
import { createOfflineCollection, type OfflineCollection } from '@/lib/offline-collection';
import type { TableGateway } from '@/lib/table-gateway';

interface Dependencies {
  store: KeyValueStore;
  gateway: TableGateway;
  clock: () => number;
}

/** One row per person, keyed by their user id: what onboarding asked. */
export type TrainingProfileCollection = OfflineCollection<TrainingProfile>;
/** One row per person per day: mood and "move to tomorrow". */
export type CheckInCollection = OfflineCollection<DailyCheckIn>;
/** What the person put on their weekly calendar: workouts they built and other activities. */
export type PlannedEntryCollection = OfflineCollection<PlannedEntry>;

export const createTrainingProfileCollection = (deps: Dependencies): TrainingProfileCollection =>
  createOfflineCollection({
    ...deps,
    table: 'training_profiles',
    toRow: toTrainingProfileRow,
    parseRow: parseTrainingProfileRow,
  });

export const createCheckInCollection = (deps: Dependencies): CheckInCollection =>
  createOfflineCollection({
    ...deps,
    table: 'daily_checkins',
    toRow: toDailyCheckInRow,
    parseRow: parseDailyCheckInRow,
  });

export const createPlannedEntryCollection = (deps: Dependencies): PlannedEntryCollection =>
  createOfflineCollection({
    ...deps,
    table: 'planned_entries',
    toRow: toPlannedEntryRow,
    parseRow: parsePlannedEntryRow,
  });
