import { addDays } from '@fitness/core';
import { BottomSheet, ListRow } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useDayLabels } from '../hooks/use-day-labels';

/** Today and the next two weeks: far enough to reshuffle a week, short enough to scan. */
const MOVE_DAYS = 14;

interface MoveSheetProps {
  /** The day the item is on now, or null when the sheet is closed. */
  fromDay: string | null;
  onPick: (day: string) => void;
  onClose: () => void;
}

/** Pick the day to move something to. */
export function MoveSheet({ fromDay, onPick, onClose }: MoveSheetProps) {
  const { t } = useTranslation();
  const labels = useDayLabels();
  const days = Array.from({ length: MOVE_DAYS }, (_, offset) => addDays(labels.today, offset));
  return (
    <BottomSheet
      isOpen={fromDay !== null}
      title={t('planner.moveTitle')}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      {days
        .filter((day) => day !== fromDay)
        .map((day) => (
          <ListRow
            key={day}
            icon="calendar"
            title={labels.long(day)}
            testID={`move-to-${day}`}
            onPress={() => {
              onClose();
              onPick(day);
            }}
          />
        ))}
    </BottomSheet>
  );
}
