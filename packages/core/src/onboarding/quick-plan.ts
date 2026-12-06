import { AREA_MUSCLES, type MapArea } from '../library/body-areas';
import type { LibraryExercise } from '../library/exercises';
import type { MuscleId, WorkoutPlan } from '../workout/types';
import {
  estimateMinutes,
  pickFor,
  prescribe,
  programWeekOf,
  usableExercises,
  type PlanOptions,
} from './plan-generator';
import type { TrainingProfile } from './profile';

/** A quick workout targets one body area, or the whole body. */
export const QUICK_FOCUSES = [
  'full',
  'chest',
  'back',
  'shoulders',
  'arms',
  'legs',
  'core',
] as const;
export type QuickFocus = (typeof QUICK_FOCUSES)[number];

export const QUICK_PLAN_PREFIX = 'quick-';
/** Short enough to fit any day: three or four moves. */
const QUICK_MOVES = 4;
/** Big muscles first, so a full-body quick session still hits everything that matters. */
const FULL_BODY: readonly MuscleId[] = ['quads', 'chest', 'lats', 'shoulders', 'abs', 'glutes'];

const isQuickFocus = (value: string): value is QuickFocus =>
  (QUICK_FOCUSES as readonly string[]).includes(value);

export const quickPlanId = (focus: QuickFocus): string => `${QUICK_PLAN_PREFIX}${focus}`;

/** The focus a quick plan id encodes, or null for any other plan id. */
export const focusOfQuickPlan = (planId: string): QuickFocus | null => {
  if (!planId.startsWith(QUICK_PLAN_PREFIX)) return null;
  const focus = planId.slice(QUICK_PLAN_PREFIX.length);
  return isQuickFocus(focus) ? focus : null;
};

const musclesFor = (focus: QuickFocus): readonly MuscleId[] =>
  focus === 'full' ? FULL_BODY : AREA_MUSCLES[focus satisfies MapArea];

/**
 * A short, ready-to-play session for one area (or the whole body), built from the same rules as
 * the weekly plan: only kit the person has, at their level, with sore muscles left out (safety
 * guardrail). Muscles of the area take turns so one muscle never gets every move. Null when
 * nothing safe fits, e.g. every move of the area is avoided.
 */
export const quickPlan = (
  profile: TrainingProfile,
  catalogue: readonly LibraryExercise[],
  focus: QuickFocus,
  isoDate: string,
  options: PlanOptions,
): WorkoutPlan | null => {
  const pool = usableExercises(catalogue, profile);
  const muscles = musclesFor(focus);
  const chosen: LibraryExercise[] = [];
  const taken = new Set<string>();
  for (let round = 0; round < QUICK_MOVES && chosen.length < QUICK_MOVES; round += 1) {
    const before = chosen.length;
    for (const muscle of muscles) {
      if (chosen.length >= QUICK_MOVES) break;
      const pick = pickFor(muscle, pool, taken);
      if (!pick) continue;
      taken.add(pick.id);
      chosen.push(pick);
    }
    if (chosen.length === before) break;
  }
  if (chosen.length === 0) return null;
  const week = programWeekOf(profile, isoDate);
  const items = chosen.map((exercise) => prescribe(exercise, profile, week, options));
  return {
    id: quickPlanId(focus),
    name: QUICK_NAMES[focus],
    programWeek: week,
    programDay: 1,
    estimatedMinutes: estimateMinutes(items),
    items,
  };
};

const QUICK_NAMES: Readonly<Record<QuickFocus, WorkoutPlan['name']>> = {
  full: { en: 'Quick full body', ur: 'فوری مکمل جسم' },
  chest: { en: 'Quick chest', ur: 'فوری سینہ' },
  back: { en: 'Quick back', ur: 'فوری کمر' },
  shoulders: { en: 'Quick shoulders', ur: 'فوری کندھے' },
  arms: { en: 'Quick arms', ur: 'فوری بازو' },
  legs: { en: 'Quick legs', ur: 'فوری ٹانگیں' },
  core: { en: 'Quick core', ur: 'فوری پیٹ' },
};
