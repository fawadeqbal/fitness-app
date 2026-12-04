import type { PlannedExercise } from '@fitness/core';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/** "3 × 10 reps at 8 kg", "3 × 30 s": how much of one planned move. */
export function useDoseLabel() {
  const { t } = useTranslation();
  return useCallback(
    (item: PlannedExercise) => {
      if (item.kind === 'timed') {
        return t('preview.setsSeconds', { sets: item.sets, target: item.target });
      }
      return item.targetWeightKg === null
        ? t('preview.setsReps', { sets: item.sets, target: item.target })
        : t('preview.setsRepsWeight', {
            sets: item.sets,
            target: item.target,
            weight: item.targetWeightKg,
          });
    },
    [t],
  );
}
