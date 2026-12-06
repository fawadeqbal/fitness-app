import {
  ACTIVITY_MINUTES,
  ACTIVITY_TYPES,
  clampActivityMinutes,
  type ActivityType,
  type PlannedActivity,
} from '@fitness/core';
import { BottomSheet, Button, ChipGroup, Stack, Stepper, Text, TextField } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSaveEntry } from '@/features/plan';
import { now } from '@/lib/clock';
import { newId } from '@/lib/ids';

import { ACTIVITY_ICON } from './activity-look';

export interface ActivitySheetProps {
  /** plan: add to a day; edit: change an entry; log: done just now, today. */
  mode: 'plan' | 'edit' | 'log';
  day: string;
  /** The entry being edited (edit mode). */
  activity?: PlannedActivity;
  /** Pre-picked type, e.g. from the log screen's chips. */
  initialType?: ActivityType;
  onClose: () => void;
  onSaved?: (activity: PlannedActivity) => void;
}

const TITLE = {
  plan: 'planner.activityTitle',
  edit: 'planner.activityEditTitle',
  log: 'planner.activityLogTitle',
} as const;

/**
 * Plan, edit or log anything that is not a set-and-rep workout: type, minutes and an optional
 * name. Mount it with a fresh `key` each time it opens, so the form starts from the entry.
 */
export function ActivitySheet({
  mode,
  day,
  activity,
  initialType,
  onClose,
  onSaved,
}: ActivitySheetProps) {
  const { t } = useTranslation();
  const saveEntry = useSaveEntry();
  const [type, setType] = useState<ActivityType>(activity?.activity ?? initialType ?? 'walk');
  const [minutes, setMinutes] = useState<number>(activity?.durationMin ?? ACTIVITY_MINUTES.default);
  const [name, setName] = useState(activity?.name ?? '');

  const save = () => {
    const at = now();
    const saved: PlannedActivity = {
      id: activity?.id ?? newId(),
      day: activity?.day ?? day,
      kind: 'activity',
      name: name.trim() === '' ? null : name.trim(),
      addedAt: activity?.addedAt ?? at,
      activity: type,
      durationMin: minutes,
      doneAt: mode === 'log' ? at : (activity?.doneAt ?? null),
    };
    saveEntry.mutate(saved);
    onSaved?.(saved);
    onClose();
  };
  const step = (delta: number) => setMinutes((value) => clampActivityMinutes(value + delta));

  return (
    <BottomSheet isOpen title={t(TITLE[mode])} closeLabel={t('common.close')} onClose={onClose}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Text variant="labelStrong" tone="secondary">
            {t('planner.activityType')}
          </Text>
          <ChipGroup
            label={t('planner.activityType')}
            options={ACTIVITY_TYPES.map((value) => ({
              value,
              label: t(`planner.activities.${value}`),
              icon: ACTIVITY_ICON[value],
            }))}
            value={type}
            onChange={(value) => value && setType(value)}
          />
        </Stack>
        <Stepper
          label={t('planner.activityMinutes')}
          value={String(minutes)}
          unit={t('planner.minutesUnit')}
          decreaseLabel={t('planner.fewerMinutes')}
          increaseLabel={t('planner.moreMinutes')}
          onDecrease={() => step(-ACTIVITY_MINUTES.step)}
          onIncrease={() => step(ACTIVITY_MINUTES.step)}
          isDecreaseDisabled={minutes <= ACTIVITY_MINUTES.min}
        />
        <TextField
          label={t('planner.activityName')}
          placeholder={t('planner.activityNameHint')}
          value={name}
          onChangeText={setName}
        />
        <Button
          label={t(mode === 'log' ? 'planner.saveLog' : 'planner.save')}
          size="lg"
          leadingIcon="check"
          onPress={save}
          testID="activity-save"
        />
      </Stack>
    </BottomSheet>
  );
}
