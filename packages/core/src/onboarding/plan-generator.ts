import type { LibraryExercise, ExerciseLevel } from '../library/exercises';
import { GYM_ONLY_KIT, type KitItem } from '../library/taxonomy';
import type { Equipment, MuscleId, PlannedExercise, WorkoutPlan } from '../workout/types';
import type {
  ExperienceLevel,
  FitnessGoal,
  OwnedEquipment,
  TrainingProfile,
  TrainingSpot,
  Weekday,
} from './profile';

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
const ISO_DATE_LENGTH = 10;
/** Programs run in 4-week blocks, then start again a little heavier. */
export const PROGRAM_WEEKS = 4;
export const AUTO_PLAN_PREFIX = 'auto-';
export const STARTER_PLAN_ID = 'starter';

/** YYYY-MM-DD -> days since the epoch (calendar arithmetic, no time zone). */
export const isoDayNumber = (isoDate: string): number =>
  Math.floor(Date.parse(`${isoDate.slice(0, ISO_DATE_LENGTH)}T00:00:00Z`) / MS_PER_DAY);

export const isoFromDayNumber = (day: number): string =>
  new Date(day * MS_PER_DAY).toISOString().slice(0, ISO_DATE_LENGTH);

export const addDays = (isoDate: string, days: number): string =>
  isoFromDayNumber(isoDayNumber(isoDate) + days);

/** getUTCDay() is 0 on Sunday; our weeks start on Monday. */
export const weekdayOf = (isoDate: string): Weekday =>
  ((new Date(isoDayNumber(isoDate) * MS_PER_DAY).getUTCDay() + 6) % DAYS_PER_WEEK) as Weekday;

/** Separates the date from the place picked for that day: `auto-2026-12-05@home`. */
const SPOT_SEPARATOR = '@';
const SPOTS: readonly TrainingSpot[] = ['home', 'gym'];

export const autoPlanId = (isoDate: string, spot: TrainingSpot | null = null): string =>
  `${AUTO_PLAN_PREFIX}${isoDate}${spot ? `${SPOT_SEPARATOR}${spot}` : ''}`;

/** The date a generated plan was made for, or null for any other plan id. */
export const dateOfAutoPlan = (planId: string): string | null =>
  planId.startsWith(AUTO_PLAN_PREFIX)
    ? (planId.slice(AUTO_PLAN_PREFIX.length).split(SPOT_SEPARATOR)[0] ?? null)
    : null;

/** Where the person said they would train for a generated plan, or null for their usual place. */
export const spotOfAutoPlan = (planId: string): TrainingSpot | null => {
  const spot = planId.startsWith(AUTO_PLAN_PREFIX) ? planId.split(SPOT_SEPARATOR)[1] : undefined;
  return SPOTS.find((candidate) => candidate === spot) ?? null;
};

/** Where a person trains on a day they have not chosen for: 'both' counts as the gym. */
export const usualSpot = (profile: Pick<TrainingProfile, 'place'>): TrainingSpot =>
  profile.place === 'home' ? 'home' : 'gym';

interface Template {
  readonly name: { readonly en: string; readonly ur: string };
  /** Muscles in priority order; one move each until the session is full. */
  readonly slots: readonly MuscleId[];
}

/** Three full-body sessions that rotate, so every muscle gets work across the week. */
const TEMPLATES: readonly Template[] = [
  {
    name: { en: 'Full body A', ur: 'فل باڈی A' },
    slots: ['quads', 'chest', 'lats', 'glutes', 'abs', 'shoulders', 'calves'],
  },
  {
    name: { en: 'Full body B', ur: 'فل باڈی B' },
    slots: ['hamstrings', 'shoulders', 'lats', 'quads', 'obliques', 'triceps', 'traps'],
  },
  {
    name: { en: 'Full body C', ur: 'فل باڈی C' },
    slots: ['glutes', 'chest', 'biceps', 'lowerBack', 'abs', 'forearms', 'triceps'],
  },
];

const ALLOWED_LEVELS: Readonly<Record<ExperienceLevel, readonly ExerciseLevel[]>> = {
  new: ['beginner'],
  some: ['beginner', 'intermediate'],
  regular: ['beginner', 'intermediate', 'advanced'],
};
const SETS: Readonly<Record<ExperienceLevel, number>> = { new: 3, some: 3, regular: 4 };
const REPS: Readonly<Record<FitnessGoal, number>> = {
  loseFat: 12,
  buildMuscle: 10,
  getFit: 12,
  feelBetter: 10,
  event: 12,
};
const HOLD_SEC: Readonly<Record<ExperienceLevel, number>> = { new: 30, some: 40, regular: 45 };
const REST_SEC: Readonly<Record<FitnessGoal, number>> = {
  loseFat: 45,
  buildMuscle: 75,
  getFit: 45,
  feelBetter: 45,
  event: 60,
};
/** Starting load per hand (dumbbells) or on the stack (machines), before weekly progression. */
const START_KG: Readonly<Record<ExperienceLevel, Partial<Record<Equipment, number>>>> = {
  new: { dumbbells: 6, gym: 25 },
  some: { dumbbells: 8, gym: 35 },
  regular: { dumbbells: 12, gym: 45 },
};
const KG_PER_WEEK: Partial<Record<Equipment, number>> = { dumbbells: 1, gym: 2.5 };
const MINUTES_PER_MOVE = 6;
const MIN_MOVES = 3;
const MAX_MOVES = 7;
const SHORT_SESSION_MIN = 20;
const WORK_SEC_PER_SET = 40;
const SEC_PER_MIN = 60;

/** Loaded moves first when the person has the kit: they progress better than bodyweight. */
const EQUIPMENT_PREFERENCE: readonly Equipment[] = ['gym', 'dumbbells', 'bands', 'none'];

export const availableEquipment = (
  profile: Pick<TrainingProfile, 'place' | 'equipment'>,
): ReadonlySet<Equipment> => {
  const kit = new Set<Equipment>(['none']);
  if (profile.place !== 'home' || profile.equipment.includes('gym')) {
    kit.add('gym');
    kit.add('dumbbells');
  }
  if (profile.equipment.includes('dumbbells')) kit.add('dumbbells');
  if (profile.equipment.includes('bands')) kit.add('bands');
  return kit;
};

export interface PlanOptions {
  /** Moves logged in seconds rather than reps (plank, carries). */
  readonly isTimed: (exerciseId: string) => boolean;
}

/** Home kit a person has to own; anything else at home is a chair, a step or the floor. */
const OWNED_FOR: Partial<Record<KitItem, OwnedEquipment>> = {
  dumbbell: 'dumbbells',
  kettlebell: 'dumbbells',
  band: 'bands',
  pullUpBar: 'pullUpBar',
};

const hasKit = (
  profile: Pick<TrainingProfile, 'place' | 'equipment'>,
  kit: readonly KitItem[],
): boolean => {
  if (profile.place !== 'home' || profile.equipment.includes('gym')) return true;
  return kit.every((item) => {
    if (GYM_ONLY_KIT.has(item)) return false;
    const needs = OWNED_FOR[item];
    return needs === undefined || profile.equipment.includes(needs);
  });
};

/** Strength moves this person can do where they train, at their level, avoiding sore areas. */
export const usableExercises = (
  catalogue: readonly LibraryExercise[],
  profile: TrainingProfile,
): LibraryExercise[] => {
  const kit = availableEquipment(profile);
  const levels = ALLOWED_LEVELS[profile.experience];
  return catalogue.filter(
    (exercise) =>
      // Plans are strength sessions; cardio, mobility and the rest live in the library.
      exercise.category === 'strength' &&
      kit.has(exercise.equipment) &&
      hasKit(profile, exercise.kit) &&
      levels.includes(exercise.level) &&
      // Sore or injured areas get no direct loading (safety guardrail in code).
      !exercise.primaryMuscles.some((muscle) => profile.avoidMuscles.includes(muscle)),
  );
};

/** The preferred unused move for a muscle: machines and weights first, bodyweight last. */
export const pickFor = (
  muscle: MuscleId,
  pool: readonly LibraryExercise[],
  taken: ReadonlySet<string>,
): LibraryExercise | undefined =>
  pool
    .filter((exercise) => exercise.primaryMuscles.includes(muscle) && !taken.has(exercise.id))
    .sort(
      (a, b) =>
        EQUIPMENT_PREFERENCE.indexOf(a.equipment) - EQUIPMENT_PREFERENCE.indexOf(b.equipment),
    )[0];

const moveCount = (minutes: number): number =>
  Math.min(MAX_MOVES, Math.max(MIN_MOVES, Math.floor(minutes / MINUTES_PER_MOVE)));

/** Index of this session among all sessions since the plan started (rotates the templates). */
const sessionIndex = (profile: TrainingProfile, isoDate: string): number => {
  const days = [...profile.trainingDays].sort((a, b) => a - b);
  const weeks = Math.floor(
    (isoDayNumber(isoDate) - isoDayNumber(profile.planStartedOn)) / DAYS_PER_WEEK,
  );
  return Math.max(0, weeks) * days.length + days.indexOf(weekdayOf(isoDate));
};

export const programWeekOf = (profile: TrainingProfile, isoDate: string): number => {
  const elapsed = Math.max(0, isoDayNumber(isoDate) - isoDayNumber(profile.planStartedOn));
  return (Math.floor(elapsed / DAYS_PER_WEEK) % PROGRAM_WEEKS) + 1;
};

const roundToHalf = (kg: number): number => Math.round(kg * 2) / 2;

/** Sets, reps and load for one move, from the person's level, goal and week of the block. */
export const prescribe = (
  exercise: LibraryExercise,
  profile: TrainingProfile,
  week: number,
  options: PlanOptions,
): PlannedExercise => {
  const isFocus = exercise.primaryMuscles.some((m) => profile.focusMuscles.includes(m));
  const shortSession = profile.sessionMinutes <= SHORT_SESSION_MIN ? 1 : 0;
  const sets = SETS[profile.experience] - shortSession + (isFocus ? 1 : 0);
  const timed = options.isTimed(exercise.id);
  const start = START_KG[profile.experience][exercise.equipment];
  const step = KG_PER_WEEK[exercise.equipment] ?? 0;
  return {
    exercise,
    kind: timed ? 'timed' : 'reps',
    sets,
    target: timed ? HOLD_SEC[profile.experience] : REPS[profile.goal],
    targetWeightKg: start === undefined ? null : roundToHalf(start + step * (week - 1)),
    restSec: REST_SEC[profile.goal],
  };
};

export const estimateMinutes = (items: readonly PlannedExercise[]): number =>
  Math.max(
    1,
    Math.round(
      items.reduce((sum, item) => sum + item.sets * (WORK_SEC_PER_SET + item.restSec), 0) /
        SEC_PER_MIN,
    ),
  );

/**
 * The generated workout for a date, or null on a rest day. Pure and deterministic: the same
 * profile, date and place always give the same plan, so a plan id (`auto-<date>[@place]`) is
 * enough to rebuild it. `spot` is where the person said they will train that day (home or gym);
 * null keeps their usual place.
 */
export const planForDate = (
  baseProfile: TrainingProfile,
  catalogue: readonly LibraryExercise[],
  isoDate: string,
  options: PlanOptions,
  spot: TrainingSpot | null = null,
): WorkoutPlan | null => {
  const profile = spot ? { ...baseProfile, place: spot } : baseProfile;
  if (!profile.trainingDays.includes(weekdayOf(isoDate))) return null;
  const index = sessionIndex(profile, isoDate);
  const template = TEMPLATES[index % TEMPLATES.length] ?? TEMPLATES[0];
  if (!template) return null;
  const pool = usableExercises(catalogue, profile);
  const wanted = [...profile.focusMuscles, ...template.slots];
  const taken = new Set<string>();
  const chosen: LibraryExercise[] = [];
  const limit = moveCount(profile.sessionMinutes);
  for (const muscle of wanted) {
    if (chosen.length >= limit) break;
    const exercise = pickFor(muscle, pool, taken);
    if (!exercise) continue;
    taken.add(exercise.id);
    chosen.push(exercise);
  }
  if (chosen.length === 0) return null;
  const week = programWeekOf(profile, isoDate);
  const items = chosen.map((exercise) => prescribe(exercise, profile, week, options));
  const sessionsPerWeek = Math.max(1, profile.trainingDays.length);
  return {
    id: autoPlanId(isoDate, spot),
    name: template.name,
    programWeek: week,
    programDay: (index % sessionsPerWeek) + 1,
    estimatedMinutes: estimateMinutes(items),
    items,
  };
};

const STARTER_MOVES = [
  'bodyweight-squat',
  'push-up',
  'glute-bridge',
  'reverse-lunge',
  'plank',
] as const;
const STARTER_SETS = 1;
const STARTER_REPS = 8;
const STARTER_HOLD_SEC = 20;
const STARTER_REST_SEC = 20;

/** The 5-minute, no-equipment first win offered at the end of onboarding. */
export const starterPlan = (
  catalogue: readonly LibraryExercise[],
  options: PlanOptions,
): WorkoutPlan | null => {
  const items: PlannedExercise[] = [];
  for (const id of STARTER_MOVES) {
    const exercise = catalogue.find((entry) => entry.id === id);
    if (!exercise) continue;
    const timed = options.isTimed(id);
    items.push({
      exercise,
      kind: timed ? 'timed' : 'reps',
      sets: STARTER_SETS,
      target: timed ? STARTER_HOLD_SEC : STARTER_REPS,
      targetWeightKg: null,
      restSec: STARTER_REST_SEC,
    });
  }
  if (items.length === 0) return null;
  return {
    id: STARTER_PLAN_ID,
    name: { en: '5-minute starter', ur: '5 منٹ کا آغاز' },
    programWeek: 1,
    programDay: 1,
    estimatedMinutes: estimateMinutes(items),
    items,
  };
};

/** Training days in the next week starting at `isoDate`, for the plan reveal and Today. */
export const upcomingTrainingDates = (
  profile: Pick<TrainingProfile, 'trainingDays'>,
  isoDate: string,
  count: number,
): string[] => {
  const dates: string[] = [];
  for (let offset = 0; dates.length < count && offset < DAYS_PER_WEEK * count; offset += 1) {
    const date = addDays(isoDate, offset);
    if (profile.trainingDays.includes(weekdayOf(date))) dates.push(date);
  }
  return dates;
};
