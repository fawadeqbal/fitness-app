import { RETENTION_DAYS, type RetentionDay, type RetentionState } from '@fitness/core';
import { z } from 'zod';

import type { KeyValueStore } from '@/lib/key-value-store';

/** Retention bookkeeping stays on the phone: first open, last reported day, milestones sent. */
export interface RetentionRepository {
  get(): RetentionState | null;
  save(state: RetentionState): void;
}

const KEY = 'retention/state';
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const stateSchema = z.object({
  firstOpenedOn: isoDate,
  lastOpenedOn: isoDate.nullable(),
  reportedDays: z.array(
    z.union(
      RETENTION_DAYS.map((day) => z.literal(day)) as [
        z.ZodLiteral<RetentionDay>,
        ...z.ZodLiteral<RetentionDay>[],
      ],
    ),
  ),
});

export function createRetentionRepository(store: KeyValueStore): RetentionRepository {
  return {
    get() {
      const raw = store.getString(KEY);
      if (raw === undefined) return null;
      try {
        const parsed = stateSchema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : null;
      } catch {
        return null;
      }
    },
    save(state) {
      store.set(KEY, JSON.stringify(state));
    },
  };
}
