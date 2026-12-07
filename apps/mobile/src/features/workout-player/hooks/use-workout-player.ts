import {
  restRemainingSec,
  type Exercise,
  type LoggedSet,
  type PlayerEvent,
  type PlayerState,
  type SetDraft,
  type WorkoutPlan,
} from '@fitness/core';
import { useCallback, useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { MS_PER_SEC, now } from '@/lib/clock';
import { haptics } from '@/lib/haptics';
import { newId } from '@/lib/ids';

import { selectSession, useActiveWorkoutStore } from '../store/active-workout-store';
import { useRemoveSet, useSaveSession, useSaveSet } from './use-workout-log';

interface Callbacks {
  /** After a set is saved, e.g. to offer Undo. */
  onSetLogged: (set: LoggedSet, undo: () => void) => void;
  onFinished: (sessionId: string) => void;
}

/**
 * Glue between the pure player machine (packages/core) and the outside world: time, ids,
 * haptics and the offline log. The machine decides; this hook only feeds it events. The session
 * lives in the active-workout store, so leaving the screen mid-workout keeps it (mini player).
 */
export function useWorkoutPlayer(savedPlan: WorkoutPlan, { onSetLogged, onFinished }: Callbacks) {
  const { plan, state } = useActiveWorkoutStore(useShallow(selectSession(savedPlan)));
  const dispatch = useActiveWorkoutStore((store) => store.dispatch);
  const swapInStore = useActiveWorkoutStore((store) => store.swap);
  const skipInStore = useActiveWorkoutStore((store) => store.skip);
  const restore = useActiveWorkoutStore((store) => store.restore);
  const clear = useActiveWorkoutStore((store) => store.clear);
  const [clockMs, setClockMs] = useState(now);
  const saveSession = useSaveSession();
  const saveSet = useSaveSet();
  const removeSet = useRemoveSet();

  // The store applies each event to its latest state, so two quick taps never read a stale one.
  const send = useCallback(
    (event: PlayerEvent): PlayerState => dispatch(savedPlan, event),
    [dispatch, savedPlan],
  );

  const finish = useCallback(
    (finished: PlayerState) => {
      if (finished.status !== 'finished') return;
      saveSession.mutate({
        id: finished.sessionId,
        planId: plan.id,
        startedAt: finished.startedAt,
        finishedAt: finished.finishedAt,
      });
      clear();
      onFinished(finished.sessionId);
    },
    [clear, onFinished, plan.id, saveSession],
  );

  const start = useCallback(() => {
    const at = now();
    const started = send({ type: 'START', sessionId: newId(), now: at });
    if (started.status === 'working') {
      saveSession.mutate({
        id: started.sessionId,
        planId: plan.id,
        startedAt: at,
        finishedAt: null,
      });
    }
  }, [plan.id, saveSession, send]);

  const logSet = useCallback(() => {
    const at = now();
    const next = send({ type: 'LOG_SET', setId: newId(), now: at });
    if (next.status === 'ready') return;
    const set = next.logged.at(-1);
    if (!set) return;
    haptics.setLogged();
    saveSet.mutate(set);
    setClockMs(at);
    if (next.status === 'finished') {
      finish(next);
      return;
    }
    onSetLogged(set, () => {
      send({ type: 'UNDO_LAST_SET' });
      removeSet.mutate(set);
    });
  }, [finish, onSetLogged, removeSet, saveSet, send]);

  const end = useCallback(() => {
    finish(send({ type: 'END', now: now() }));
  }, [finish, send]);

  // Rest countdown: an interval is a subscription to time, so it belongs in an effect.
  const isResting = state.status === 'resting';
  useEffect(() => {
    if (!isResting) return undefined;
    const id = setInterval(() => {
      const at = now();
      setClockMs(at);
      const next = send({ type: 'TICK', now: at });
      if (next.status === 'working') haptics.tap();
    }, MS_PER_SEC);
    return () => clearInterval(id);
  }, [isResting, send]);

  const swap = useCallback(
    (exercise: Exercise) => {
      if (state.status !== 'working' && state.status !== 'resting') return;
      swapInStore(state.cursor.exerciseIndex, exercise);
    },
    [state, swapInStore],
  );

  /**
   * It hurts or no time: on to the next exercise, or finish after the last. Returns an undo
   * while the workout goes on.
   */
  const skip = useCallback((): (() => void) | null => {
    const before = { plan, state };
    const next = skipInStore(now());
    if (next.status === 'finished') {
      finish(next);
      return null;
    }
    return () => restore(before.plan, before.state);
  }, [finish, plan, restore, skipInStore, state]);

  return {
    plan,
    state,
    swap,
    skip,
    /** Leaving before the first set: nothing to keep. */
    discard: clear,
    restLeftSec: restRemainingSec(state, clockMs),
    start,
    logSet,
    end,
    adjustValue: (delta: number) => send({ type: 'ADJUST_VALUE', delta }),
    adjustWeight: (deltaKg: number) => send({ type: 'ADJUST_WEIGHT', deltaKg }),
    setDraft: (draft: SetDraft) => send({ type: 'SET_DRAFT', draft }),
    extendRest: (sec: number) => send({ type: 'EXTEND_REST', sec }),
    skipRest: () => send({ type: 'SKIP_REST' }),
  };
}
