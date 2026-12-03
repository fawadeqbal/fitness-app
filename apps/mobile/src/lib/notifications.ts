import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/** One daily local notification: title and body come from i18n, never health values. */
export interface DailyNotification {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly hour: number;
  readonly minute: number;
}

/** Adapter over expo-notifications (rulebook: every SDK is wrapped in lib/). */
export interface Notifier {
  /** Asks only when the person turns a reminder on (consent in context). */
  requestPermission(): Promise<boolean>;
  /** Replaces every scheduled reminder with this list. */
  replaceDaily(notifications: readonly DailyNotification[], channelName: string): Promise<void>;
}

const CHANNEL_ID = 'reminders';

export function createDeviceNotifier(): Notifier {
  return {
    async requestPermission() {
      const current = await Notifications.getPermissionsAsync();
      if (current.granted) return true;
      if (!current.canAskAgain) return false;
      return (await Notifications.requestPermissionsAsync()).granted;
    },
    async replaceDaily(notifications, channelName) {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: channelName,
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      }
      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const notification of notifications) {
        await Notifications.scheduleNotificationAsync({
          identifier: notification.id,
          content: { title: notification.title, body: notification.body },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: notification.hour,
            minute: notification.minute,
            channelId: CHANNEL_ID,
          },
        });
      }
    },
  };
}

/** Tests and web: remembers what would be scheduled. */
export function createMemoryNotifier(isGranted = true): Notifier & {
  scheduled: readonly DailyNotification[];
} {
  const state = { scheduled: [] as readonly DailyNotification[] };
  return {
    get scheduled() {
      return state.scheduled;
    },
    requestPermission: async () => isGranted,
    replaceDaily: async (notifications) => {
      state.scheduled = notifications;
    },
  };
}
