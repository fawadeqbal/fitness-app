import type { LoggedSet, PlannedExercise, WorkoutPlan } from './types';

/**
 * The guided workout player as a typed state machine:
 * ready -> working -> resting -> working ... -> finished.
 *
 * Pure: time and ids are passed in with each event, so the same events always give the same
 * state. The React hook only feeds events and renders the result.
 */

export const REST_EXTEND_SEC = 15;
/** The last seconds of rest: the ring turns orange so you know to get under the bar. */
export const REST_ENDING_SEC = 10;
/** Stepper increments: one rep, or 5 seconds for a timed set. */
export const STEP_BY_KIND = { reps: 1, timed: 5 } as const;
const MS_PER_SEC = 1000;

export interface Cursor {
  readonly exerciseIndex: number;
  readonly setNumber: number;
}

/** The numbers on the steppers for the current set. */
export interface SetDraft {
  readonly value: number;
  readonly weightKg: number | null;
}

interface Active {
  readonly sessionId: string;
  readonly startedAt: number;
  readonly cursor: Cursor;
  readonly draft: SetDraft;
  readonly logged: readonly LoggedSet[];
}

export type PlayerState =
  | { readonly status: 'ready' }
  | ({ readonly status: 'working' } & Active)
  | ({ readonly status: 'resting'; readonly restEndsAt: number } & Active)
  | {
      readonly status: 'finished';
      readonly sessionId: string;
      readonly startedAt: number;
      readonly finishedAt: number;
      readonly logged: readonly LoggedSet[];
    };

export type PlayerEvent =
  | { readonly type: 'START'; readonly sessionId: string; readonly now: number }
  | { readonly type: 'ADJUST_VALUE'; readonly delta: number }
  | { readonly type: 'ADJUST_WEIGHT'; readonly deltaKg: number }
  /** Puts a whole suggestion on the steppers (e.g. the progressive-overload target). */
  | { readonly type: 'SET_DRAFT'; readonly draft: SetDraft }
  | { readonly type: 'LOG_SET'; readonly setId: string; readonly now: number }
  | { readonly type: 'UNDO_LAST_SET' }
  | { readonly type: 'EXTEND_REST'; readonly sec: number }
  | { readonly type: 'SKIP_REST' }
  | { readonly type: 'TICK'; readonly now: number }
  | { readonly type: 'END'; readonly now: number }
  /** After the exercise under the cursor was swapped in the plan: refill the steppers from it. */
  | { readonly type: 'RESET_DRAFT' };

export const initialPlayerState: PlayerState = { status: 'ready' };

const itemAt = (plan: WorkoutPlan, index: number): PlannedExercise => {
  const item = plan.items[index];
  if (!item) throw new RangeError(`Plan ${plan.id} has no exercise at ${index}`);
  return item;
};

/** Pre-fills the steppers from the plan (auto-fill from last time arrives with history). */
const draftFor = (item: PlannedExercise): SetDraft => ({
  value: item.target,
  weightKg: item.targetWeightKg,
});

/** Where the player goes after `cursor`, or null when the workout is done. */
export const nextCursor = (plan: WorkoutPlan, cursor: Cursor): Cursor | null => {
  const item = itemAt(plan, cursor.exerciseIndex);
  if (cursor.setNumber < item.sets) {
    return { exerciseIndex: cursor.exerciseIndex, setNumber: cursor.setNumber + 1 };
  }
  const nextIndex = cursor.exerciseIndex + 1;
  return nextIndex < plan.items.length ? { exerciseIndex: nextIndex, setNumber: 1 } : null;
};

const sameExercise = (a: Cursor, b: Cursor): boolean => a.exerciseIndex === b.exerciseIndex;

const logCurrentSet = (
  plan: WorkoutPlan,
  state: Extract<PlayerState, { status: 'working' }>,
  setId: string,
  now: number,
): PlayerState => {
  const item = itemAt(plan, state.cursor.exerciseIndex);
  const set: LoggedSet = {
    id: setId,
    sessionId: state.sessionId,
    exerciseId: item.exercise.id,
    setNumber: state.cursor.setNumber,
    value: state.draft.value,
    kind: item.kind,
    weightKg: state.draft.weightKg,
    completedAt: now,
  };
  const logged = [...state.logged, set];
  const next = nextCursor(plan, state.cursor);
  if (!next) {
    return {
      status: 'finished',
      sessionId: state.sessionId,
      startedAt: state.startedAt,
      finishedAt: now,
      logged,
    };
  }
  // Same exercise: keep what the user just did. New exercise: start from its plan.
  const draft = sameExercise(next, state.cursor)
    ? state.draft
    : draftFor(itemAt(plan, next.exerciseIndex));
  return {
    status: 'resting',
    sessionId: state.sessionId,
    startedAt: state.startedAt,
    cursor: next,
    draft,
    logged,
    restEndsAt: now + item.restSec * MS_PER_SEC,
  };
};

/** Sets are logged in plan order, so the n-th logged set (0-based) sat at the n-th cursor. */
export const cursorAt = (plan: WorkoutPlan, n: number): Cursor | null => {
  let cursor: Cursor | null = plan.items.length > 0 ? { exerciseIndex: 0, setNumber: 1 } : null;
  for (let i = 0; i < n && cursor; i += 1) cursor = nextCursor(plan, cursor);
  return cursor;
};

const undoLastSet = (
  plan: WorkoutPlan,
  state: Exclude<PlayerState, { status: 'ready' }>,
): PlayerState => {
  const last = state.logged.at(-1);
  const cursor = cursorAt(plan, state.logged.length - 1);
  if (!last || !cursor) return state;
  return {
    status: 'working',
    sessionId: state.sessionId,
    startedAt: state.startedAt,
    cursor,
    draft: { value: last.value, weightKg: last.weightKg },
    logged: state.logged.slice(0, -1),
  };
};

export function playerReducer(
  plan: WorkoutPlan,
  state: PlayerState,
  event: PlayerEvent,
): PlayerState {
  switch (state.status) {
    case 'ready':
      if (event.type !== 'START' || plan.items.length === 0) return state;
      return {
        status: 'working',
        sessionId: event.sessionId,
        startedAt: event.now,
        cursor: { exerciseIndex: 0, setNumber: 1 },
        draft: draftFor(itemAt(plan, 0)),
        logged: [],
      };

    case 'working':
      switch (event.type) {
        case 'ADJUST_VALUE':
          return {
            ...state,
            draft: { ...state.draft, value: Math.max(0, state.draft.value + event.delta) },
          };
        case 'ADJUST_WEIGHT':
          if (state.draft.weightKg === null) return state;
          return {
            ...state,
            draft: { ...state.draft, weightKg: Math.max(0, state.draft.weightKg + event.deltaKg) },
          };
        case 'SET_DRAFT':
          return {
            ...state,
            draft: {
              value: Math.max(0, event.draft.value),
              // A bodyweight move stays bodyweight; a loaded one never goes below zero.
              weightKg:
                state.draft.weightKg === null || event.draft.weightKg === null
                  ? state.draft.weightKg
                  : Math.max(0, event.draft.weightKg),
            },
          };
        case 'LOG_SET':
          return logCurrentSet(plan, state, event.setId, event.now);
        case 'UNDO_LAST_SET':
          return undoLastSet(plan, state);
        case 'RESET_DRAFT':
          return { ...state, draft: draftFor(itemAt(plan, state.cursor.exerciseIndex)) };
        case 'END':
          return finish(state, event.now);
        default:
          return state;
      }

    case 'resting':
      switch (event.type) {
        case 'TICK':
          return event.now >= state.restEndsAt ? toWorking(state) : state;
        case 'SKIP_REST':
          return toWorking(state);
        case 'EXTEND_REST':
          return { ...state, restEndsAt: state.restEndsAt + event.sec * MS_PER_SEC };
        case 'RESET_DRAFT':
          return { ...state, draft: draftFor(itemAt(plan, state.cursor.exerciseIndex)) };
        case 'UNDO_LAST_SET':
          return undoLastSet(plan, state);
        case 'END':
          return finish(state, event.now);
        default:
          return state;
      }

    case 'finished':
      return event.type === 'UNDO_LAST_SET' ? undoLastSet(plan, state) : state;
  }
}

const toWorking = (state: Extract<PlayerState, { status: 'resting' }>): PlayerState => ({
  status: 'working',
  sessionId: state.sessionId,
  startedAt: state.startedAt,
  cursor: state.cursor,
  draft: state.draft,
  logged: state.logged,
});

const finish = (state: Active, now: number): PlayerState => ({
  status: 'finished',
  sessionId: state.sessionId,
  startedAt: state.startedAt,
  finishedAt: now,
  logged: state.logged,
});

/**
 * Skips the rest of the exercise under the cursor for today (it hurts, no time). The session's
 * copy of the plan keeps only the sets already done (or drops the exercise when none were), so
 * sets stay in plan order and Undo still works. Goes straight to the next exercise, or finishes.
 */
export const skipExercise = (
  plan: WorkoutPlan,
  state: PlayerState,
  now: number,
): { readonly plan: WorkoutPlan; readonly state: PlayerState } => {
  if (state.status !== 'working' && state.status !== 'resting') return { plan, state };
  const { exerciseIndex, setNumber } = state.cursor;
  const setsDone = setNumber - 1;
  const items =
    setsDone === 0
      ? plan.items.filter((_, index) => index !== exerciseIndex)
      : plan.items.map((item, index) =>
          index === exerciseIndex ? { ...item, sets: setsDone } : item,
        );
  const trimmed: WorkoutPlan = { ...plan, items };
  const nextIndex = setsDone === 0 ? exerciseIndex : exerciseIndex + 1;
  const next = trimmed.items[nextIndex];
  if (!next) return { plan: trimmed, state: finish(state, now) };
  return {
    plan: trimmed,
    state: {
      status: 'working',
      sessionId: state.sessionId,
      startedAt: state.startedAt,
      cursor: { exerciseIndex: nextIndex, setNumber: 1 },
      draft: draftFor(next),
      logged: state.logged,
    },
  };
};

/** True when another exercise comes after the one under the cursor (Skip moves on to it). */
export const hasNextExercise = (plan: WorkoutPlan, state: PlayerState): boolean =>
  (state.status === 'working' || state.status === 'resting') &&
  state.cursor.exerciseIndex + 1 < plan.items.length;

/* ---------- Selectors (derived values are computed, never stored) ---------- */

export const totalSets = (plan: WorkoutPlan): number =>
  plan.items.reduce((sum, item) => sum + item.sets, 0);

export const loggedCount = (state: PlayerState): number =>
  state.status === 'ready' ? 0 : state.logged.length;

/** Whole seconds of rest left, never negative. */
export const restRemainingSec = (state: PlayerState, now: number): number =>
  state.status === 'resting' ? Math.max(0, Math.ceil((state.restEndsAt - now) / MS_PER_SEC)) : 0;

export const currentItem = (plan: WorkoutPlan, state: PlayerState): PlannedExercise | null =>
  state.status === 'working' || state.status === 'resting'
    ? itemAt(plan, state.cursor.exerciseIndex)
    : null;

export const isLastSet = (plan: WorkoutPlan, state: PlayerState): boolean =>
  state.status === 'working' && nextCursor(plan, state.cursor) === null;

/** The sets already logged for the exercise under the cursor, oldest first (plan order). */
export const currentExerciseLogged = (state: PlayerState): readonly LoggedSet[] =>
  state.status === 'working' || state.status === 'resting'
    ? state.logged.slice(state.logged.length - (state.cursor.setNumber - 1))
    : [];

/** During the rest after an exercise's last set, that exercise: the "complete" moment. */
export const finishedItem = (plan: WorkoutPlan, state: PlayerState): PlannedExercise | null =>
  state.status === 'resting' && state.cursor.setNumber === 1 && state.cursor.exerciseIndex > 0
    ? itemAt(plan, state.cursor.exerciseIndex - 1)
    : null;

const SEC_PER_MIN = 60;
const CLOCK_PAD = 2;

/** Whole seconds as a clock, e.g. 75 -> "1:15". */
export const toClock = (sec: number): string => {
  const whole = Math.max(0, Math.round(sec));
  const seconds = String(whole % SEC_PER_MIN).padStart(CLOCK_PAD, '0');
  return `${Math.floor(whole / SEC_PER_MIN)}:${seconds}`;
};
