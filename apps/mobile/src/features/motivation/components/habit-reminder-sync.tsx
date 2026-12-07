import { useEffect } from 'react';

import {
  useReminderSettings,
  useRescheduleReminders,
  useUsualTrainingTime,
} from '../hooks/use-reminders';

/**
 * Keeps a habit-timed workout nudge on the person's usual time: when the learned time changes
 * (or on launch), the phone's reminders are scheduled again from the saved settings. Renders
 * nothing.
 */
export function HabitReminderSync() {
  const settings = useReminderSettings();
  const usual = useUsualTrainingTime();
  const { mutate } = useRescheduleReminders();
  const followsHabit =
    settings.data?.some((setting) => setting.isEnabled && setting.isHabitTimed) ?? false;
  const usualKey = usual === null ? null : `${usual.hour}:${usual.minute}`;

  // Scheduling notifications is a side effect on the device, not derived data.
  useEffect(() => {
    if (followsHabit && usualKey !== null) mutate();
  }, [followsHabit, usualKey, mutate]);
  return null;
}
