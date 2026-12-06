import { freeLogPlanId, MS_PER_DAY, type LibraryExercise, type LoggedSet } from '@fitness/core';
import { useState } from 'react';

import {
  useRemoveSet,
  useSaveSession,
  useSaveSet,
  useSession,
  useSetsSince,
} from '@/features/workout-player';
import { now } from '@/lib/clock';
import { daysAgo } from '@/lib/day';
import { newId } from '@/lib/ids';

export type LogWhen = 'today' | 'yesterday';

/** How far back "same as last time" looks. */
const HISTORY_DAYS = 60;
const DEFAULT_REPS = 10;
const DEFAULT_HOLD_SEC = 30;

/**
 * Logging one move outside any plan. Each visit is its own session (named after the move), so
 * streaks, minutes and the muscle heat map count it like any workout. Starts from the person's
 * last set of this move, else 10 reps (or 30 s) at bodyweight.
 */
export function useFreeLog(exercise: LibraryExercise) {
  const [sessionId, setSessionId] = useState(newId);
  const [when, setWhenState] = useState<LogWhen>('today');
  const [target, setTarget] = useState<number | null>(null);
  const [weightKg, setWeightKg] = useState<number | null>(null);
  const session = useSession(sessionId);
  const history = useSetsSince(daysAgo(HISTORY_DAYS, now()));
  const saveSession = useSaveSession();
  const saveSet = useSaveSet();
  const removeSet = useRemoveSet();
  const isTimed = exercise.setKind === 'timed';
  const last = (history.data ?? [])
    .filter((set) => set.exerciseId === exercise.id)
    .reduce<LoggedSet | null>(
      (latest, set) => (!latest || set.completedAt > latest.completedAt ? set : latest),
      null,
    );
  const sets = [...(session.data?.sets ?? [])].sort((a, b) => a.setNumber - b.setNumber);
  const value = target ?? last?.value ?? (isTimed ? DEFAULT_HOLD_SEC : DEFAULT_REPS);
  const weight = weightKg ?? last?.weightKg ?? 0;

  /** Switching day starts a new session, so a set never lands on the wrong day. */
  const setWhen = (next: LogWhen) => {
    if (next === when) return;
    setWhenState(next);
    setSessionId(newId());
  };

  const logSet = (): LoggedSet => {
    const at = now() - (when === 'yesterday' ? MS_PER_DAY : 0);
    const startedAt = sets[0]?.completedAt ?? at;
    saveSession.mutate({
      id: sessionId,
      planId: freeLogPlanId(exercise.id),
      startedAt,
      finishedAt: at,
    });
    const set: LoggedSet = {
      id: newId(),
      sessionId,
      exerciseId: exercise.id,
      setNumber: (sets.at(-1)?.setNumber ?? 0) + 1,
      value,
      kind: exercise.setKind,
      weightKg: weight > 0 ? weight : null,
      completedAt: at,
    };
    saveSet.mutate(set);
    return set;
  };

  return {
    when,
    setWhen,
    value,
    setValue: setTarget,
    weightKg: weight,
    setWeightKg,
    isTimed,
    sets,
    logSet,
    removeSet: (set: LoggedSet) => removeSet.mutate(set),
    restoreSet: (set: LoggedSet) => saveSet.mutate(set),
  };
}
