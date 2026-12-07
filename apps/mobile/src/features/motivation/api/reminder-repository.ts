import { DEFAULT_REMINDERS, REMINDER_KINDS, type ReminderSetting } from '@fitness/core';
import { z } from 'zod';

import type { KeyValueStore } from '@/lib/key-value-store';

/** Reminder times stay on the device: they are about this phone's notifications. */
export interface ReminderRepository {
  get(): Promise<readonly ReminderSetting[]>;
  save(settings: readonly ReminderSetting[]): Promise<void>;
}

const KEY = 'reminders/settings';

const settingSchema = z.object({
  kind: z.enum(REMINDER_KINDS as [ReminderSetting['kind'], ...ReminderSetting['kind'][]]),
  isEnabled: z.boolean(),
  hour: z.int().min(0).max(23),
  minute: z.int().min(0).max(59),
  // Saved before habit timing existed: such settings take the default for their kind.
  isHabitTimed: z.boolean().optional(),
});

export function createReminderRepository(store: KeyValueStore): ReminderRepository {
  return {
    async get() {
      const raw = store.getString(KEY);
      if (raw === undefined) return DEFAULT_REMINDERS;
      const parsed = z.array(settingSchema).safeParse(JSON.parse(raw));
      if (!parsed.success) return DEFAULT_REMINDERS;
      // New kinds added in later versions start from their defaults.
      return DEFAULT_REMINDERS.map((fallback) => {
        const saved = parsed.data.find((setting) => setting.kind === fallback.kind);
        return saved === undefined
          ? fallback
          : { ...saved, isHabitTimed: saved.isHabitTimed ?? fallback.isHabitTimed };
      });
    },
    async save(settings) {
      store.set(KEY, JSON.stringify(settings));
    },
  };
}
