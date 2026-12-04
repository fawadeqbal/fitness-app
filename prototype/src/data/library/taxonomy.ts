import type { MuscleId } from '../muscles';

/**
 * How the library is organised. Every exercise has one type and one movement pattern, the kit it
 * needs, where you can do it, a level and the muscles it trains. The real app keeps the same
 * facets as columns on the `exercises` table, so the admin panel can edit them.
 */
export type ExerciseType = 'strength' | 'cardio' | 'hiit' | 'plyometric' | 'mobility' | 'stretching' | 'yoga' | 'pilates' | 'balance';

export type Pattern =
  | 'squat'
  | 'hinge'
  | 'lunge'
  | 'pushH'
  | 'pushV'
  | 'pullH'
  | 'pullV'
  | 'arms'
  | 'legsIso'
  | 'core'
  | 'rotation'
  | 'carry'
  | 'locomotion'
  | 'jump'
  | 'fullBody'
  | 'stretch'
  | 'flow'
  | 'balance';

export type Kit =
  | 'dumbbell'
  | 'kettlebell'
  | 'barbell'
  | 'rack'
  | 'bench'
  | 'smith'
  | 'cable'
  | 'machine'
  | 'band'
  | 'pullupBar'
  | 'dipBars'
  | 'box'
  | 'mat'
  | 'rope'
  | 'medBall'
  | 'battleRope'
  | 'treadmill'
  | 'bike'
  | 'rower'
  | 'foamRoller'
  | 'suspension';

export type Place = 'home' | 'gym' | 'outdoor';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
/** What a set counts: reps, seconds, or metres. */
export type Measure = 'reps' | 'time' | 'distance';
/** Coarse kit class the plan generator and workout player use. */
export type Equipment = 'None' | 'Dumbbells' | 'Gym' | 'Bands';
/** Which 3D body can show this move today. */
export type Model3D = 'free' | 'pro' | 'none';

export const TYPES: Record<ExerciseType, { name: string; icon: string; note: string; tone: 'brand' | 'move' | 'eat' | 'drink' | 'xp' | 'info' | 'ok' }> = {
  strength: { name: 'Strength', icon: 'fitness_center', note: 'Build muscle and strength', tone: 'brand' },
  cardio: { name: 'Cardio', icon: 'directions_run', note: 'Heart, lungs and stamina', tone: 'drink' },
  hiit: { name: 'HIIT', icon: 'local_fire_department', note: 'Short, hard intervals', tone: 'move' },
  plyometric: { name: 'Plyometrics', icon: 'bolt', note: 'Jumps for power and speed', tone: 'xp' },
  mobility: { name: 'Mobility', icon: 'sync_alt', note: 'Move joints through their full range', tone: 'info' },
  stretching: { name: 'Stretching', icon: 'self_improvement', note: 'Loosen tight muscles', tone: 'eat' },
  yoga: { name: 'Yoga', icon: 'spa', note: 'Poses, breath and flow', tone: 'ok' },
  pilates: { name: 'Pilates', icon: 'airline_seat_flat', note: 'Core control on the mat', tone: 'brand' },
  balance: { name: 'Balance', icon: 'accessibility_new', note: 'Steady ankles, knees and hips', tone: 'info' },
};

export const PATTERNS: Record<Pattern, { name: string; icon: string }> = {
  squat: { name: 'Squat', icon: 'airline_seat_legroom_normal' },
  hinge: { name: 'Hip hinge', icon: 'accessibility' },
  lunge: { name: 'Lunge and single leg', icon: 'directions_walk' },
  pushH: { name: 'Push forward', icon: 'front_hand' },
  pushV: { name: 'Push overhead', icon: 'pan_tool' },
  pullH: { name: 'Pull to you (rows)', icon: 'rowing' },
  pullV: { name: 'Pull down (pull-ups)', icon: 'vertical_align_bottom' },
  arms: { name: 'Arms and shoulders', icon: 'sports_martial_arts' },
  legsIso: { name: 'Legs and glutes, one joint', icon: 'directions_walk' },
  core: { name: 'Core', icon: 'center_focus_strong' },
  rotation: { name: 'Twist and anti-twist', icon: 'rotate_right' },
  carry: { name: 'Carry', icon: 'luggage' },
  locomotion: { name: 'Walk, run, ride, row', icon: 'directions_run' },
  jump: { name: 'Jump and land', icon: 'bolt' },
  fullBody: { name: 'Full body', icon: 'accessibility_new' },
  stretch: { name: 'Stretch and hold', icon: 'self_improvement' },
  flow: { name: 'Flow', icon: 'waves' },
  balance: { name: 'Balance', icon: 'accessibility_new' },
};

/** `gym` kit is only in gyms; `home` kit is cheap and small enough for a flat. */
export const KIT: Record<Kit, { name: string; where: 'home' | 'gym' }> = {
  dumbbell: { name: 'Dumbbells', where: 'home' },
  kettlebell: { name: 'Kettlebell', where: 'home' },
  barbell: { name: 'Barbell', where: 'gym' },
  rack: { name: 'Squat rack', where: 'gym' },
  bench: { name: 'Bench', where: 'home' },
  smith: { name: 'Smith machine', where: 'gym' },
  cable: { name: 'Cable machine', where: 'gym' },
  machine: { name: 'Machine', where: 'gym' },
  band: { name: 'Resistance band', where: 'home' },
  pullupBar: { name: 'Pull-up bar', where: 'home' },
  dipBars: { name: 'Dip bars', where: 'gym' },
  box: { name: 'Box or step', where: 'home' },
  mat: { name: 'Mat', where: 'home' },
  rope: { name: 'Jump rope', where: 'home' },
  medBall: { name: 'Medicine ball', where: 'gym' },
  battleRope: { name: 'Battle rope', where: 'gym' },
  treadmill: { name: 'Treadmill', where: 'gym' },
  bike: { name: 'Bike', where: 'gym' },
  rower: { name: 'Rowing machine', where: 'gym' },
  foamRoller: { name: 'Foam roller', where: 'home' },
  suspension: { name: 'Suspension straps', where: 'home' },
};

export const PLACES: Record<Place, { name: string; icon: string }> = {
  home: { name: 'Home', icon: 'home' },
  gym: { name: 'Gym', icon: 'fitness_center' },
  outdoor: { name: 'Outdoors', icon: 'park' },
};

export const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced'];

export interface Exercise {
  id: string;
  name: string;
  type: ExerciseType;
  pattern: Pattern;
  kit: Kit[];
  places: Place[];
  level: Level;
  measure: Measure;
  primary: MuscleId[];
  secondary: MuscleId[];
  steps: string[];
  tip: string;
  mistakes: { n: string; fix: string }[];
  /** Variations share a family: "Other ways to do it" on the detail screen. */
  family?: string;
  /** Clip id in the body-model provider. One shared body plays every clip. */
  anim?: string;
  /** Derived from `kit`, for the plan generator and the player. */
  equipment: Equipment;
  model: Model3D;
  published: boolean;
}

/** Clips the free anatomy model can play today (from the 3D prototype). */
export const FREE_CLIPS = ['squat', 'push-up', 'romanian-deadlift', 'dumbbell-bench-press', 'lat-pulldown', 'leg-press'] as const;

const GYM_CLASS: Kit[] = ['barbell', 'rack', 'smith', 'cable', 'machine', 'dipBars', 'medBall', 'battleRope', 'treadmill', 'bike', 'rower'];

export const equipmentOf = (kit: Kit[]): Equipment =>
  kit.some((k) => GYM_CLASS.includes(k)) ? 'Gym' : kit.some((k) => k === 'dumbbell' || k === 'kettlebell') ? 'Dumbbells' : kit.includes('band') ? 'Bands' : 'None';

export const placesOf = (kit: Kit[]): Place[] => (kit.some((k) => KIT[k].where === 'gym') ? ['gym'] : ['home', 'gym']);

const L = { b: 'Beginner', i: 'Intermediate', a: 'Advanced' } as const;

export interface Def {
  id: string;
  name: string;
  pattern: Pattern;
  kit?: Kit[];
  level?: keyof typeof L;
  measure?: Measure;
  primary: MuscleId[];
  secondary?: MuscleId[];
  steps: string[];
  tip: string;
  mistakes?: [string, string][];
  family?: string;
  anim?: string;
  /** Extra places, such as outdoors for running. */
  also?: Place[];
  /** Only these places (overrides the kit rule). */
  only?: Place[];
  draft?: boolean;
  /** Pro clip planned: the paid rigged pack covers it. */
  noPro?: boolean;
}

/** Fills the derived fields so content files stay short. */
export const defineAll = (type: ExerciseType, defs: Def[]): Exercise[] =>
  defs.map((d) => {
    const kit = d.kit ?? [];
    const places = d.only ?? [...new Set([...placesOf(kit), ...(d.also ?? [])])];
    return {
      id: d.id,
      name: d.name,
      type,
      pattern: d.pattern,
      kit,
      places,
      level: L[d.level ?? 'b'],
      measure: d.measure ?? 'reps',
      primary: d.primary,
      secondary: d.secondary ?? [],
      steps: d.steps,
      tip: d.tip,
      mistakes: (d.mistakes ?? []).map(([n, fix]) => ({ n, fix })),
      family: d.family,
      anim: d.anim,
      equipment: equipmentOf(kit),
      model: d.anim && (FREE_CLIPS as readonly string[]).includes(d.anim) ? 'free' : d.noPro ? 'none' : 'pro',
      published: !d.draft,
    };
  });
