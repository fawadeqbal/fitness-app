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
  /** Workout only: follow the person's usual training time once it is known. */
  readonly isHabitTimed: boolean;
}

export const DEFAULT_REMINDERS: readonly ReminderSetting[] = [
  { kind: 'workout', isEnabled: false, hour: 18, minute: 0, isHabitTimed: true },
  { kind: 'water', isEnabled: false, hour: 11, minute: 0, isHabitTimed: false },
  { kind: 'meals', isEnabled: false, hour: 20, minute: 30, isHabitTimed: false },
];

export interface TimeOfDay {
  readonly hour: number;
  readonly minute: number;
}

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

/** Sessions looked at to learn the usual training time: the last four weeks. */
export const HABIT_LOOKBACK_DAYS = 28;
/** Fewer sessions than this is not a habit yet: the picked time stays. */
export const MIN_HABIT_SESSIONS = 3;
/** The nudge comes this long before the usual start, so there is time to get ready. */
export const HABIT_LEAD_MINUTES = 30;
/** Habit times are rounded to the same step as the time picker. */
export const HABIT_ROUND_MINUTES = 15;

/**
 * The usual start time of the person's workouts, from local minutes after midnight of recent
 * sessions: the median (so one late-night session does not move it), rounded to 15 minutes.
 */
export const usualTrainingTime = (startMinutesOfDay: readonly number[]): TimeOfDay | null => {
  if (startMinutesOfDay.length < MIN_HABIT_SESSIONS) return null;
  const sorted = [...startMinutesOfDay].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? (sorted[middle] ?? 0)
      : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
  const rounded = Math.round(median / HABIT_ROUND_MINUTES) * HABIT_ROUND_MINUTES;
  return shiftTime(0, 0, rounded);
};

/** When the workout nudge fires for a usual training time: half an hour before it. */
export const habitReminderTime = (usual: TimeOfDay): TimeOfDay =>
  shiftTime(usual.hour, usual.minute, -HABIT_LEAD_MINUTES);

/** A setting with its effective time: the habit time when it follows one and one is known. */
export const effectiveReminder = (
  setting: ReminderSetting,
  usual: TimeOfDay | null,
): ReminderSetting =>
  setting.isHabitTimed && usual !== null ? { ...setting, ...habitReminderTime(usual) } : setting;

/** The reminders to schedule: enabled, valid, earliest first, and at most two. */
export const remindersToSchedule = (
  settings: readonly ReminderSetting[],
  usual: TimeOfDay | null = null,
): ReminderSetting[] =>
  settings
    .map((setting) => effectiveReminder(setting, usual))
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
