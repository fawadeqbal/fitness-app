import {
  HABIT_LOOKBACK_DAYS,
  MS_PER_DAY,
  remindersToSchedule,
  usualTrainingTime,
  type ReminderKind,
  type ReminderSetting,
  type TimeOfDay,
} from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { useSessionsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';
import type { DailyNotification } from '@/lib/notifications';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import { motivationKeys } from './use-challenges';

export function useReminderSettings() {
  const { reminders } = useRepositories();
  return useQuery({
    queryKey: motivationKeys.reminders(),
    queryFn: () => reminders.get(),
    networkMode: 'always',
  });
}

const MINUTES_PER_HOUR = 60;

/** The person's usual workout start, learned from the last four weeks; null until it is a habit. */
export function useUsualTrainingTime(): TimeOfDay | null {
  // Keyed by local midnight, so the query stays the same all day.
  const since = startOfLocalDay(now()) - HABIT_LOOKBACK_DAYS * MS_PER_DAY;
  const sessions = useSessionsSince(since);
  const starts = (sessions.data ?? [])
    .filter((session) => session.finishedAt !== null)
    .map((session) => {
      const date = new Date(session.startedAt);
      return date.getHours() * MINUTES_PER_HOUR + date.getMinutes();
    });
  return usualTrainingTime(starts);
}

const COPY: Readonly<Record<ReminderKind, { title: string; body: string }>> = {
  workout: { title: 'workoutTitle', body: 'workoutBody' },
  water: { title: 'waterTitle', body: 'waterBody' },
  meals: { title: 'mealsTitle', body: 'mealsBody' },
};

/** Replaces this phone's scheduled reminders with `settings` (at most two a day). */
function useScheduleReminders() {
  const { notifier } = useRepositories();
  const { t } = useTranslation();
  const usual = useUsualTrainingTime();
  const copy = (kind: ReminderKind, part: 'title' | 'body') =>
    t(
      `motivation.reminders.notifications.${COPY[kind][part]}` as 'motivation.reminders.notifications.waterTitle',
    );
  return async (settings: readonly ReminderSetting[]) => {
    const daily: DailyNotification[] = remindersToSchedule(settings, usual).map((setting) => ({
      id: `reminder-${setting.kind}`,
      title: copy(setting.kind, 'title'),
      body: copy(setting.kind, 'body'),
      hour: setting.hour,
      minute: setting.minute,
    }));
    await notifier.replaceDaily(daily, t('motivation.reminders.notifications.channel'));
  };
}

/** Saves and reschedule calls share one queue, so they always run in order. */
const REMINDERS_SCOPE = { id: 'reminders' };

/** Saves the settings and reschedules this phone's notifications. */
export function useSaveReminders() {
  const { reminders } = useRepositories();
  const queryClient = useQueryClient();
  const schedule = useScheduleReminders();
  return useMutation({
    // Saves run one at a time so a quick second change never schedules stale times.
    scope: REMINDERS_SCOPE,
    mutationFn: async (settings: readonly ReminderSetting[]) => {
      await reminders.save(settings);
      await schedule(settings);
    },
    onError: reportError,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: motivationKeys.reminders() }).catch(reportError),
  });
}

/**
 * Reschedules from the saved settings without saving anything, so it can never write back an
 * older copy of the settings over a change the person just made.
 */
export function useRescheduleReminders() {
  const { reminders } = useRepositories();
  const schedule = useScheduleReminders();
  return useMutation({
    scope: REMINDERS_SCOPE,
    mutationFn: async () => schedule(await reminders.get()),
    onError: reportError,
  });
}

/**
 * Changes one reminder, starting from the latest settings in the cache (not a render's
 * snapshot), so quick taps in a row never undo each other.
 */
export function useUpdateReminder() {
  const save = useSaveReminders();
  const queryClient = useQueryClient();
  return (kind: ReminderKind, change: (setting: ReminderSetting) => ReminderSetting) => {
    const current = queryClient.getQueryData<readonly ReminderSetting[]>(
      motivationKeys.reminders(),
    );
    if (current === undefined) return;
    // A read already in flight (say, the refetch after the last save) would land after this
    // change and put the older settings back. Cancelling happens at once; the promise is only
    // TanStack's notice that it is done.
    void queryClient.cancelQueries({ queryKey: motivationKeys.reminders() });
    const next = current.map((setting) => (setting.kind === kind ? change(setting) : setting));
    queryClient.setQueryData(motivationKeys.reminders(), next);
    save.mutate(next);
  };
}

/** Asks for notification permission only when the person turns a reminder on. */
export function useRequestNotificationPermission() {
  const { notifier } = useRepositories();
  return useMutation({ mutationFn: () => notifier.requestPermission() });
}
