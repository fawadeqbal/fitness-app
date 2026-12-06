import { movesFromPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { BottomSheet, ListRow, Skeleton } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { newWorkout, useQuickPlans, useSaveEntry } from '@/features/plan';

interface AddSheetProps {
  /** The day to add to ("Tuesday 8 Dec"), or null when closed. */
  day: string | null;
  dayLabel: string;
  onWorkoutCreated: (entryId: string) => void;
  onActivity: () => void;
  onClose: () => void;
}

/** What can go on a day: a workout you build, a ready quick workout, or any other activity. */
export function AddSheet({ day, dayLabel, onWorkoutCreated, onActivity, onClose }: AddSheetProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const [isPickingQuick, setPickingQuick] = useState(false);
  const quick = useQuickPlans();
  const saveEntry = useSaveEntry();
  const close = () => {
    setPickingQuick(false);
    onClose();
  };

  const build = () => {
    if (!day) return;
    const workout = newWorkout(day);
    saveEntry.mutate(workout);
    close();
    onWorkoutCreated(workout.id);
  };

  return (
    <BottomSheet
      isOpen={day !== null}
      title={isPickingQuick ? t('planner.quickTitle') : t('planner.addTitle', { day: dayLabel })}
      closeLabel={t('common.close')}
      onClose={close}
    >
      {isPickingQuick ? (
        <>
          {quick.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={3} /> : null}
          {quick.workouts.map(({ focus, plan }) => (
            <ListRow
              key={focus}
              icon="bolt"
              title={plan.name[locale]}
              subtitle={t('play.quick.meta', {
                count: plan.items.length,
                minutes: plan.estimatedMinutes,
              })}
              testID={`add-quick-${focus}`}
              onPress={() => {
                if (!day) return;
                saveEntry.mutate({
                  ...newWorkout(day, plan.name[locale]),
                  moves: movesFromPlan(plan),
                });
                close();
              }}
            />
          ))}
        </>
      ) : (
        <>
          <ListRow
            icon="train"
            title={t('planner.addWorkout')}
            subtitle={t('planner.addWorkoutBody')}
            testID="add-workout"
            onPress={build}
          />
          <ListRow
            icon="bolt"
            title={t('planner.addQuick')}
            subtitle={t('planner.addQuickBody')}
            testID="add-quick"
            onPress={() => setPickingQuick(true)}
          />
          <ListRow
            icon="walk"
            title={t('planner.addActivity')}
            subtitle={t('planner.addActivityBody')}
            testID="add-activity"
            onPress={() => {
              close();
              onActivity();
            }}
          />
        </>
      )}
    </BottomSheet>
  );
}
