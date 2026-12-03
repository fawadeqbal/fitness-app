import {
  parseWorkoutSessionRow,
  parseWorkoutSetRow,
  toWorkoutSessionRow,
  toWorkoutSetRow,
  type WorkoutSession,
  type WorkoutSessionRow,
  type WorkoutSetRow,
} from '@fitness/api';
import {
  appError,
  enqueue,
  isAppError,
  isRetryable,
  markFailed,
  markSent,
  type LoggedSet,
  type OfflineQueue,
} from '@fitness/core';

import type { KeyValueStore } from '@/lib/key-value-store';
import { reportError } from '@/lib/report-error';

import type { RemoteWorkoutGateway } from './remote-gateway';

export type { WorkoutSession } from '@fitness/api';

export interface SessionWithSets {
  readonly session: WorkoutSession;
  readonly sets: readonly LoggedSet[];
}

/**
 * Offline-first workout log (rulebook): every write lands on the device first, then a queue
 * syncs it when there is signal. Reads always come from the device, so the player and the
 * Today screen work in a gym basement.
 */
export interface WorkoutLogRepository {
  saveSession(session: WorkoutSession): Promise<void>;
  saveSet(set: LoggedSet): Promise<void>;
  removeSet(set: LoggedSet): Promise<void>;
  getSession(sessionId: string): Promise<SessionWithSets | null>;
  listSessionsSince(since: number): Promise<readonly WorkoutSession[]>;
  /** Every set logged in sessions started at or after `since` (progress charts, heat map). */
  listSetsSince(since: number): Promise<readonly LoggedSet[]>;
  pendingCount(): number;
  /** Sends everything due. Never throws: failures stay queued with backoff. */
  sync(now: number): Promise<void>;
}

type QueuePayload =
  | { readonly table: 'workout_sessions'; readonly row: WorkoutSessionRow }
  | { readonly table: 'workout_sets'; readonly row: WorkoutSetRow };

const KEYS = {
  sessions: 'workout-log/sessions',
  sets: (sessionId: string) => `workout-log/sets/${sessionId}`,
  queue: 'workout-log/queue',
};

interface Dependencies {
  store: KeyValueStore;
  gateway: RemoteWorkoutGateway;
  clock: () => number;
}

export function createWorkoutLogRepository({
  store,
  gateway,
  clock,
}: Dependencies): WorkoutLogRepository {
  const readJson = (key: string): unknown => {
    const raw = store.getString(key);
    return raw === undefined ? undefined : JSON.parse(raw);
  };

  // Device storage is an untrusted boundary too: rows are validated with Zod on the way out.
  const readSessions = (): WorkoutSession[] => {
    const rows = readJson(KEYS.sessions);
    return Array.isArray(rows) ? rows.map(parseWorkoutSessionRow) : [];
  };
  const readSets = (sessionId: string): LoggedSet[] => {
    const rows = readJson(KEYS.sets(sessionId));
    return Array.isArray(rows) ? rows.map(parseWorkoutSetRow) : [];
  };
  const readQueue = (): OfflineQueue<QueuePayload> => {
    const queue = readJson(KEYS.queue);
    return Array.isArray(queue) ? (queue as OfflineQueue<QueuePayload>) : [];
  };
  const writeQueue = (queue: OfflineQueue<QueuePayload>) =>
    store.set(KEYS.queue, JSON.stringify(queue));

  const upsertById = <T extends { id: string }>(list: readonly T[], item: T): T[] =>
    list.some((existing) => existing.id === item.id)
      ? list.map((existing) => (existing.id === item.id ? item : existing))
      : [...list, item];

  const send = (kind: 'upsert' | 'delete', payload: QueuePayload) => {
    writeQueue(enqueue(readQueue(), { id: payload.row.id, kind, payload }, clock()));
  };

  const deliver = async (kind: 'upsert' | 'delete', payload: QueuePayload) => {
    if (payload.table === 'workout_sessions') return gateway.upsertSession(payload.row);
    return kind === 'delete' ? gateway.deleteSet(payload.row.id) : gateway.upsertSet(payload.row);
  };

  return {
    async saveSession(session) {
      const sessions = upsertById(readSessions(), session);
      store.set(KEYS.sessions, JSON.stringify(sessions.map(toWorkoutSessionRow)));
      send('upsert', { table: 'workout_sessions', row: toWorkoutSessionRow(session) });
    },

    async saveSet(set) {
      const sets = upsertById(readSets(set.sessionId), set);
      store.set(KEYS.sets(set.sessionId), JSON.stringify(sets.map(toWorkoutSetRow)));
      send('upsert', { table: 'workout_sets', row: toWorkoutSetRow(set) });
    },

    async removeSet(set) {
      const sets = readSets(set.sessionId).filter((existing) => existing.id !== set.id);
      store.set(KEYS.sets(set.sessionId), JSON.stringify(sets.map(toWorkoutSetRow)));
      send('delete', { table: 'workout_sets', row: toWorkoutSetRow(set) });
    },

    async getSession(sessionId) {
      const session = readSessions().find((candidate) => candidate.id === sessionId);
      return session ? { session, sets: readSets(sessionId) } : null;
    },

    async listSessionsSince(since) {
      return readSessions().filter((session) => session.startedAt >= since);
    },

    async listSetsSince(since) {
      return readSessions()
        .filter((session) => session.startedAt >= since)
        .flatMap((session) => readSets(session.id));
    },

    pendingCount: () => readQueue().length,

    async sync(now) {
      // Strictly in order, so a session always reaches the server before its sets.
      for (const op of readQueue()) {
        if (op.nextAttemptAt > now) return;
        try {
          await deliver(op.kind, op.payload);
          writeQueue(markSent(readQueue(), op.id));
        } catch (error) {
          const failure = isAppError(error) ? error : appError('unknown', error);
          const shouldRetry = isRetryable(failure);
          writeQueue(markFailed(readQueue(), op.id, now, shouldRetry));
          // Retryable: stop and keep order; the next run starts from this op. Permanent: drop it.
          if (shouldRetry) return;
          reportError(failure);
        }
      }
    },
  };
}
