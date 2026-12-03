/** Kind, rare nudges (product plan): never more than two a day. */
export const MAX_REMINDERS_PER_DAY = 2;

export type ReminderKind = 'workout' | 'water' | 'meals';
export const REMINDER_KINDS: readonly ReminderKind[] = ['workout', 'water', 'meals'];

export interface ReminderSetting {
  readonly kind: ReminderKind;
  readonly isEnabled: boolean;
  /** Local time of day. */
  readonly hour: number;
  readonly minute: number;
}

export const DEFAULT_REMINDERS: readonly ReminderSetting[] = [
  { kind: 'workout', isEnabled: false, hour: 18, minute: 0 },
  { kind: 'water', isEnabled: false, hour: 11, minute: 0 },
  { kind: 'meals', isEnabled: false, hour: 20, minute: 30 },
];

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;

export const isValidTime = (hour: number, minute: number): boolean =>
  Number.isInteger(hour) &&
  Number.isInteger(minute) &&
  hour >= 0 &&
  hour < HOURS_PER_DAY &&
  minute >= 0 &&
  minute < MINUTES_PER_HOUR;

export const enabledCount = (settings: readonly ReminderSetting[]): number =>
  settings.filter((setting) => setting.isEnabled).length;

/** Whether turning `kind` on would keep the day within the limit. */
export const canEnable = (settings: readonly ReminderSetting[], kind: ReminderKind): boolean =>
  settings.some((setting) => setting.kind === kind && setting.isEnabled) ||
  enabledCount(settings) < MAX_REMINDERS_PER_DAY;

/** The reminders to schedule: enabled, valid, earliest first, and at most two. */
export const remindersToSchedule = (settings: readonly ReminderSetting[]): ReminderSetting[] =>
  settings
    .filter((setting) => setting.isEnabled && isValidTime(setting.hour, setting.minute))
    .sort((a, b) => a.hour * MINUTES_PER_HOUR + a.minute - (b.hour * MINUTES_PER_HOUR + b.minute))
    .slice(0, MAX_REMINDERS_PER_DAY);

/** Steps a time by `deltaMinutes`, wrapping around midnight. */
export const shiftTime = (
  hour: number,
  minute: number,
  deltaMinutes: number,
): { hour: number; minute: number } => {
  const minutesPerDay = HOURS_PER_DAY * MINUTES_PER_HOUR;
  const total =
    (((hour * MINUTES_PER_HOUR + minute + deltaMinutes) % minutesPerDay) + minutesPerDay) %
    minutesPerDay;
  return { hour: Math.floor(total / MINUTES_PER_HOUR), minute: total % MINUTES_PER_HOUR };
};
