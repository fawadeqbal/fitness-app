import type { PlannedActivity } from '@fitness/core';
import type { IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import type { AgendaItem, useAgendaActions } from './use-agenda-actions';

export interface SheetAction {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
  isDestructive?: boolean;
}

interface MenuOptions {
  actions: ReturnType<typeof useAgendaActions>;
  /** "Tuesday 8 Dec", for "Remove from Tuesday 8 Dec". */
  dayLabel: string;
  onEditActivity: (activity: PlannedActivity) => void;
  onMove: (item: AgendaItem) => void;
}

/** The "…" menu of a day's item: play, preview, tick off, edit, move, remove (last, in red). */
export function useItemMenu({ actions, dayLabel, onEditActivity, onMove }: MenuOptions) {
  const { t } = useTranslation();
  return (item: AgendaItem): SheetAction[] => {
    const activity = item.kind === 'entry' && item.entry.kind === 'activity' ? item.entry : null;
    const { plan } = item;
    const play: SheetAction[] = plan
      ? [
          {
            key: 'start',
            label: t('planner.start'),
            icon: 'play',
            onPress: () => actions.start(plan.id),
          },
          {
            key: 'preview',
            label: t('planner.preview'),
            icon: 'visibility',
            onPress: () => actions.preview(plan.id),
          },
        ]
      : [];
    const tick: SheetAction[] = activity
      ? [
          {
            key: 'done',
            label: t(activity.doneAt === null ? 'planner.markDone' : 'planner.markNotDone'),
            icon: 'checkCircle',
            onPress: () => actions.toggleDone(activity),
          },
        ]
      : [];
    return [
      ...play,
      ...tick,
      {
        key: 'edit',
        label: t('planner.edit'),
        icon: 'edit',
        onPress: () => (activity ? onEditActivity(activity) : actions.editWorkout(item)),
      },
      { key: 'move', label: t('planner.moveTo'), icon: 'calendar', onPress: () => onMove(item) },
      {
        key: 'remove',
        label: t('planner.remove', { day: dayLabel }),
        icon: 'delete',
        isDestructive: true,
        onPress: () => actions.remove(item),
      },
    ];
  };
}
