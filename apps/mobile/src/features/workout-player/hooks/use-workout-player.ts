import {
  initialPlayerState,
  playerReducer,
  restRemainingSec,
  type LoggedSet,
  type PlayerEvent,
  type PlayerState,
  type WorkoutPlan,
} from '@fitness/core';
import { useCallback, useEffect, useRef, useState } from 'react';

import { MS_PER_SEC, now } from '@/lib/clock';
import { haptics } from '@/lib/haptics';
import { newId } from '@/lib/ids';

import { useRemoveSet, useSaveSession, useSaveSet } from './use-workout-log';

interface Callbacks {
  /** After a set is saved, e.g. to offer Undo. */
  onSetLogged: (set: LoggedSet, undo: () => void) => void;
  onFinished: (sessionId: string) => void;
}

/**
 * Glue between the pure player machine (packages/core) and the outside world: time, ids,
 * haptics and the offline log. The machine decides; this hook only feeds it events.
 */
export function useWorkoutPlayer(plan: WorkoutPlan, { onSetLogged, onFinished }: Callbacks) {
  // A ref mirrors state so two quick taps never read the same stale state.
  const stateRef = useRef<PlayerState>(initialPlayerState);
  const [state, setState] = useState<PlayerState>(initialPlayerState);
  const [clockMs, setClockMs] = useState(now);
  const saveSession = useSaveSession();
  const saveSet = useSaveSet();
  const removeSet = useRemoveSet();

  const send = useCallback(
    (event: PlayerEvent): PlayerState => {
      const next = playerReducer(plan, stateRef.current, event);
      stateRef.current = next;
      setState(next);
      return next;
    },
    [plan],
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
      onFinished(finished.sessionId);
    },
    [onFinished, plan.id, saveSession],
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

  return {
    state,
    restLeftSec: restRemainingSec(state, clockMs),
    start,
    logSet,
    end,
    adjustValue: (delta: number) => send({ type: 'ADJUST_VALUE', delta }),
    adjustWeight: (deltaKg: number) => send({ type: 'ADJUST_WEIGHT', deltaKg }),
    extendRest: (sec: number) => send({ type: 'EXTEND_REST', sec }),
    skipRest: () => send({ type: 'SKIP_REST' }),
  };
}
