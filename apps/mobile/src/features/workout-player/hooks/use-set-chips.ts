import { toDisplayWeight, type LoggedSet, type PlannedExercise } from '@fitness/core';
import type { SetChip } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** Chips for the current exercise's sets: what was logged, the current set, and the rest. */
export function useSetChips(
  item: PlannedExercise,
  setNumber: number,
  logged: readonly LoggedSet[],
) {
  const { t } = useTranslation();
  const doneLabel = (set: LoggedSet) =>
    set.kind === 'timed'
      ? t('muscleMap.player.chipTimed', { value: set.value })
      : set.weightKg === null
        ? t('muscleMap.player.chipReps', { value: set.value })
        : t('muscleMap.player.chipWeighted', {
            weight: toDisplayWeight(set.weightKg, 'kg'),
            value: set.value,
          });
  const sets: SetChip[] = Array.from({ length: item.sets }, (_, index) => {
    const number = index + 1;
    const set = logged[index];
    if (set) return { label: doneLabel(set), state: 'done' };
    return {
      label: t('muscleMap.player.setLabel', { number }),
      state: number === setNumber ? 'current' : 'todo',
    };
  });
  const done = logged.map(doneLabel);
  const accessibilityLabel = t('muscleMap.player.setsA11y', {
    current: setNumber,
    total: item.sets,
    done: done.length > 0 ? done.join(', ') : t('muscleMap.player.noneDone'),
  });
  return { sets, accessibilityLabel };
}
