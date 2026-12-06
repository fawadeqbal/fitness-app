import {
  setTableRows,
  toDisplayWeight,
  type LoggedSet,
  type PlannedExercise,
  type SetRow,
} from '@fitness/core';
import type { Effort } from '@fitness/core';
import { BottomSheet, SetTable, type SetTableRow } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useEarlierSets } from '../hooks/use-earlier-sets';

interface SetsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  item: PlannedExercise;
  name: string;
  currentSet: number;
  /** This exercise's sets logged today, oldest first. */
  logged: readonly LoggedSet[];
}

const STATUS_KEY = {
  done: 'muscleMap.player.statusDone',
  best: 'muscleMap.player.statusBest',
  current: 'muscleMap.player.statusCurrent',
  next: 'muscleMap.player.statusNext',
} as const;

/** Every set of the current exercise beside last time, with personal bests marked. */
export function SetsSheet({
  isOpen,
  onClose,
  sessionId,
  item,
  name,
  currentSet,
  logged,
}: SetsSheetProps) {
  const { t } = useTranslation();
  const earlier = useEarlierSets(sessionId);
  const effort = (value: Effort) =>
    item.kind === 'timed'
      ? t('muscleMap.player.chipTimed', { value: value.value })
      : value.weightKg === null
        ? t('muscleMap.player.chipReps', { value: value.value })
        : t('muscleMap.player.chipWeighted', {
            weight: toDisplayWeight(value.weightKg, 'kg'),
            value: value.value,
          });
  const planned: Effort = { value: item.target, weightKg: item.targetWeightKg };
  const toRow = (row: SetRow): SetTableRow => {
    const previous = row.previous ? effort(row.previous) : t('muscleMap.player.noPrevious');
    const today = effort(row.done ?? planned);
    return {
      key: String(row.setNumber),
      setLabel: String(row.setNumber),
      previous,
      today,
      state: row.state,
      accessibilityLabel: t('muscleMap.player.rowA11y', {
        number: row.setNumber,
        status: t(STATUS_KEY[row.state]),
        today,
        previous,
      }),
    };
  };
  return (
    <BottomSheet
      isOpen={isOpen}
      title={t('muscleMap.player.setsTitle')}
      subtitle={name}
      closeLabel={t('common.close')}
      onClose={onClose}
      testID="sets-sheet"
    >
      <SetTable
        rows={setTableRows(item, currentSet, logged, earlier).map(toRow)}
        headers={{
          set: t('muscleMap.player.setsHeaderSet'),
          previous: t('muscleMap.player.setsHeaderLast'),
          today: t('muscleMap.player.setsHeaderToday'),
        }}
      />
    </BottomSheet>
  );
}
