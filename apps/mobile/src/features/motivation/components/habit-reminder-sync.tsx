import { useEffect } from 'react';

import {
  useReminderSettings,
  useSaveReminders,
  useUsualTrainingTime,
} from '../hooks/use-reminders';

/**
 * Keeps a habit-timed workout nudge on the person's usual time: when the learned time changes
 * (or on launch), the phone's reminders are scheduled again. Renders nothing.
 */
export function HabitReminderSync() {
  const settings = useReminderSettings();
  const usual = useUsualTrainingTime();
  const save = useSaveReminders();
  const followsHabit =
    settings.data?.some((setting) => setting.isEnabled && setting.isHabitTimed) ?? false;
  const usualKey = usual === null ? null : `${usual.hour}:${usual.minute}`;

  const { mutate } = save;
  const data = settings.data;
  // Scheduling notifications is a side effect on the device, not derived data.
  useEffect(() => {
    if (!followsHabit || usualKey === null || data === undefined) return;
    mutate(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-schedule only when the learned time changes
  }, [followsHabit, usualKey]);
  return null;
}
