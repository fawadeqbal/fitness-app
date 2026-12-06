import { MS_PER_DAY, type LoggedSet } from '@fitness/core';

import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

import { useSetsSince } from './use-workout-log';

/** Matches the Progress history window, so the same query is shared. */
const HISTORY_DAYS = 400;

/** Every set logged before this session, for "last time" and personal bests. Derived, never stored. */
export function useEarlierSets(sessionId: string | null): readonly LoggedSet[] {
  const history = useSetsSince(startOfLocalDay(now()) - HISTORY_DAYS * MS_PER_DAY);
  return (history.data ?? []).filter((set) => set.sessionId !== sessionId);
}
