import type { LoggedSet, SetKind } from '../workout/types';
import { isBetter, type Effort } from './records';

/** Epley: 1RM = weight × (1 + reps / 30). */
const EPLEY_REPS_DIVISOR = 30;
/** Past this many reps the estimate drifts too far from a real single to show. */
export const MAX_REPS_FOR_ONE_REP_MAX = 12;

/**
 * Estimated one-rep max in kg for a weighted set of `reps`, or null when it cannot be estimated
 * (bodyweight, no reps, or too many reps to be meaningful). A single is its own 1RM.
 */
export const estimatedOneRepMaxKg = (weightKg: number | null, reps: number): number | null => {
  if (weightKg === null || weightKg <= 0) return null;
  if (reps <= 0 || reps > MAX_REPS_FOR_ONE_REP_MAX) return null;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / EPLEY_REPS_DIVISOR);
};

const setOneRepMaxKg = (set: LoggedSet): number | null =>
  set.kind === 'reps' ? estimatedOneRepMaxKg(set.weightKg, set.value) : null;

const setVolumeKg = (set: LoggedSet): number =>
  set.kind === 'reps' && set.weightKg !== null ? set.weightKg * set.value : 0;

const maxOrNull = (values: readonly (number | null)[]): number | null =>
  values.reduce<number | null>(
    (best, value) => (value !== null && (best === null || value > best) ? value : best),
    null,
  );

/** One session's work on one exercise. */
export interface ExerciseSession {
  readonly sessionId: string;
  /** When its first set was done, epoch ms. */
  readonly at: number;
  readonly kind: SetKind;
  readonly sets: readonly LoggedSet[];
  /** The best set by weight, then reps (or seconds). */
  readonly best: Effort;
  readonly topWeightKg: number | null;
  /** Most reps (or seconds) in one set. */
  readonly topValue: number;
  /** Sum of weight × reps over weighted sets, kg. */
  readonly volumeKg: number;
  readonly oneRepMaxKg: number | null;
}

/** Every session that did `exerciseId`, oldest first. */
export const exerciseSessions = (
  exerciseId: string,
  sets: readonly LoggedSet[],
): ExerciseSession[] => {
  const bySession = new Map<string, LoggedSet[]>();
  for (const set of sets) {
    if (set.exerciseId !== exerciseId) continue;
    const list = bySession.get(set.sessionId) ?? [];
    list.push(set);
    bySession.set(set.sessionId, list);
  }
  return [...bySession.entries()]
    .map(([sessionId, list]) => {
      const ordered = [...list].sort((a, b) => a.completedAt - b.completedAt);
      const first = ordered[0] as LoggedSet;
      const best = ordered.reduce<Effort>(
        (top, set) => (isBetter(set, top) ? { value: set.value, weightKg: set.weightKg } : top),
        { value: first.value, weightKg: first.weightKg },
      );
      return {
        sessionId,
        at: first.completedAt,
        kind: first.kind,
        sets: ordered,
        best,
        topWeightKg: maxOrNull(ordered.map((set) => set.weightKg)),
        topValue: Math.max(...ordered.map((set) => set.value)),
        volumeKg: ordered.reduce((sum, set) => sum + setVolumeKg(set), 0),
        oneRepMaxKg: maxOrNull(ordered.map(setOneRepMaxKg)),
      };
    })
    .sort((a, b) => a.at - b.at);
};

export interface Achieved<T> {
  readonly value: T;
  readonly at: number;
}

/** An exercise's personal records. Each is null until there is something to show. */
export interface ExerciseRecords {
  /** The best set: heaviest, then most reps (or seconds). */
  readonly bestSet: Achieved<Effort> | null;
  readonly oneRepMaxKg: Achieved<number> | null;
  /** Most weight moved in one session. */
  readonly volumeKg: Achieved<number> | null;
  /** Most reps (or the longest hold) in one set. */
  readonly topValue: Achieved<number> | null;
}

const bestOf = <T>(
  sessions: readonly ExerciseSession[],
  pick: (session: ExerciseSession) => T | null,
  beats: (candidate: T, best: T) => boolean,
): Achieved<T> | null =>
  sessions.reduce<Achieved<T> | null>((best, session) => {
    const value = pick(session);
    if (value === null) return best;
    return best === null || beats(value, best.value) ? { value, at: session.at } : best;
  }, null);

const greater = (a: number, b: number) => a > b;

/** Records across the sessions; ties keep the earliest, so a repeat is not a new record. */
export const exerciseRecords = (sessions: readonly ExerciseSession[]): ExerciseRecords => ({
  bestSet: bestOf(sessions, (session) => session.best, isBetter),
  oneRepMaxKg: bestOf(sessions, (session) => session.oneRepMaxKg, greater),
  volumeKg: bestOf(
    sessions,
    (session) => (session.volumeKg > 0 ? session.volumeKg : null),
    greater,
  ),
  topValue: bestOf(sessions, (session) => session.topValue, greater),
});

/** What a history chart should plot: 1RM for loaded lifts, else reps or seconds. */
export type StrengthMetric = 'oneRepMax' | 'reps' | 'seconds';

export const strengthMetric = (sessions: readonly ExerciseSession[]): StrengthMetric => {
  if (sessions.some((session) => session.oneRepMaxKg !== null)) return 'oneRepMax';
  return sessions.some((session) => session.kind === 'timed') ? 'seconds' : 'reps';
};

export interface StrengthPoint {
  readonly at: number;
  readonly value: number;
}

/** One point per session for `metric`; sessions without a value for it are skipped. */
export const strengthPoints = (
  sessions: readonly ExerciseSession[],
  metric: StrengthMetric,
): StrengthPoint[] =>
  sessions.flatMap((session) => {
    const value = metric === 'oneRepMax' ? session.oneRepMaxKg : session.topValue;
    return value === null ? [] : [{ at: session.at, value }];
  });
