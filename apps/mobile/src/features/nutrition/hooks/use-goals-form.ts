import type { GoalSettings } from '@fitness/api';
import {
  ACTIVITY_LEVELS,
  goalsForProfile,
  isValidProfile,
  PROFILE_LIMITS,
  WEIGHT_GOALS,
  type BodyProfile,
} from '@fitness/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

const numberIn = (limits: { min: number; max: number }) =>
  z.coerce.number<string>().min(limits.min).max(limits.max);

export const goalsFormSchema = z.object({
  sex: z.enum(['female', 'male']),
  ageYears: numberIn(PROFILE_LIMITS.ageYears).int(),
  heightCm: numberIn(PROFILE_LIMITS.heightCm),
  weightKg: numberIn(PROFILE_LIMITS.weightKg),
  activity: z.enum(ACTIVITY_LEVELS as [BodyProfile['activity'], ...BodyProfile['activity'][]]),
  goal: z.enum(WEIGHT_GOALS as [BodyProfile['goal'], ...BodyProfile['goal'][]]),
});

export type GoalsFormInput = z.input<typeof goalsFormSchema>;

const text = (value: number | null | undefined) => (value == null ? '' : String(value));

/** The goals form: prefilled from saved settings and the latest weigh-in. */
export function useGoalsForm(settings: GoalSettings | null, latestWeightKg: number | null) {
  const form = useForm<GoalsFormInput, unknown, BodyProfile>({
    resolver: zodResolver(goalsFormSchema),
    mode: 'onBlur',
    defaultValues: {
      sex: settings?.profile.sex ?? 'female',
      ageYears: text(settings?.profile.ageYears),
      heightCm: text(settings?.profile.heightCm),
      weightKg: text(latestWeightKg),
      activity: settings?.profile.activity ?? 'light',
      goal: settings?.profile.goal ?? 'maintain',
    },
  });
  // Derived on every render from the live values (no stored copy).
  const values = useWatch({ control: form.control });
  const parsed = goalsFormSchema.safeParse(values);
  const preview =
    parsed.success && isValidProfile(parsed.data) ? goalsForProfile(parsed.data) : null;
  return { form, preview };
}
