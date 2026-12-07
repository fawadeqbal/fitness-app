import {
  initialPlayerState,
  playerReducer,
  skipExercise,
  swapPlannedExercise,
  type Exercise,
  type PlayerEvent,
  type PlayerState,
  type WorkoutPlan,
} from '@fitness/core';
import { create } from 'zustand';

/**
 * The workout in progress, kept outside the player screen so you can leave it mid-rest, browse,
 * and come back (the mini player above the tab bar). `plan` is this session's copy, so a swap
 * changes today's workout only, never the saved plan.
 */
interface ActiveWorkoutState {
  plan: WorkoutPlan | null;
  state: PlayerState;
  /** Feeds the pure player machine; opening another plan starts from ready. */
  dispatch: (plan: WorkoutPlan, event: PlayerEvent) => PlayerState;
  /** Swaps the exercise under the cursor for today and refills the steppers from it. */
  swap: (exerciseIndex: number, exercise: Exercise) => void;
  /** Skips the rest of the exercise under the cursor for today; returns the new state. */
  skip: (now: number) => PlayerState;
  /** Puts back an earlier plan and state (Undo after a skip). */
  restore: (plan: WorkoutPlan, state: PlayerState) => void;
  clear: () => void;
}

export const useActiveWorkoutStore = create<ActiveWorkoutState>((set, get) => ({
  plan: null,
  state: initialPlayerState,
  dispatch: (plan, event) => {
    const current = get();
    const isSame = current.plan?.id === plan.id;
    const activePlan = isSame && current.plan ? current.plan : plan;
    const next = playerReducer(activePlan, isSame ? current.state : initialPlayerState, event);
    set({ plan: activePlan, state: next });
    return next;
  },
  swap: (exerciseIndex, exercise) => {
    const { plan, state } = get();
    if (!plan) return;
    const swapped = swapPlannedExercise(plan, exerciseIndex, exercise);
    set({ plan: swapped, state: playerReducer(swapped, state, { type: 'RESET_DRAFT' }) });
  },
  skip: (now) => {
    const { plan, state } = get();
    if (!plan) return state;
    const skipped = skipExercise(plan, state, now);
    set(skipped);
    return skipped.state;
  },
  restore: (plan, state) => set({ plan, state }),
  clear: () => set({ plan: null, state: initialPlayerState }),
}));

/** The plan and state for `plan`: the live session when it is this plan, else a fresh start. */
export const selectSession = (plan: WorkoutPlan) => (store: ActiveWorkoutState) =>
  store.plan?.id === plan.id
    ? { plan: store.plan, state: store.state }
    : { plan, state: initialPlayerState };
