import { suggestOverload, type OverloadSuggestion, type PlannedExercise } from '@fitness/core';

import { useEarlierSets } from './use-earlier-sets';

/**
 * Today's progressive-overload target for `item`, from the sets logged before this session.
 * Only offered before the first set of the exercise: after that the steppers carry on from
 * what was just done.
 */
export function useOverloadSuggestion(
  item: PlannedExercise | null,
  sessionId: string | null,
  isFirstSet: boolean,
): OverloadSuggestion | null {
  const earlier = useEarlierSets(sessionId);
  if (!item || !isFirstSet) return null;
  return suggestOverload(item, earlier);
}
