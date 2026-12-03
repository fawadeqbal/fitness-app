import { remindersToSchedule, type ReminderKind, type ReminderSetting } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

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

const COPY: Readonly<Record<ReminderKind, { title: string; body: string }>> = {
  workout: { title: 'workoutTitle', body: 'workoutBody' },
  water: { title: 'waterTitle', body: 'waterBody' },
  meals: { title: 'mealsTitle', body: 'mealsBody' },
};

/** Saves the settings and reschedules this phone's notifications (at most two a day). */
export function useSaveReminders() {
  const { reminders, notifier } = useRepositories();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const copy = (kind: ReminderKind, part: 'title' | 'body') =>
    t(
      `motivation.reminders.notifications.${COPY[kind][part]}` as 'motivation.reminders.notifications.waterTitle',
    );
  return useMutation({
    // Saves run one at a time so a quick second change never schedules stale times.
    scope: { id: 'reminders' },
    mutationFn: async (settings: readonly ReminderSetting[]) => {
      await reminders.save(settings);
      const daily: DailyNotification[] = remindersToSchedule(settings).map((setting) => ({
        id: `reminder-${setting.kind}`,
        title: copy(setting.kind, 'title'),
        body: copy(setting.kind, 'body'),
        hour: setting.hour,
        minute: setting.minute,
      }));
      await notifier.replaceDaily(daily, t('motivation.reminders.notifications.channel'));
    },
    onMutate: (settings) => queryClient.setQueryData(motivationKeys.reminders(), settings),
    onError: reportError,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: motivationKeys.reminders() }).catch(reportError),
  });
}

/** Asks for notification permission only when the person turns a reminder on. */
export function useRequestNotificationPermission() {
  const { notifier } = useRepositories();
  return useMutation({ mutationFn: () => notifier.requestPermission() });
}
