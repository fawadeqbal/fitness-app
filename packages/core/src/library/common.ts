import type { LibraryExercise } from './exercises';
import type { KitItem } from './taxonomy';

/**
 * The common gym library: the ~40 moves that make up nearly every gym session, by body area.
 * Everything else in the library stays one tap away under "More exercises".
 */
export const BODY_AREAS = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core', 'cardio'] as const;
export type BodyArea = (typeof BODY_AREAS)[number];

export interface CommonExercise {
  /** A library exercise id. Ids the library does not hold (yet) are skipped. */
  readonly id: string;
  readonly area: BodyArea;
  /** One of the moves almost everyone does: shown first, with a "Popular" tag. */
  readonly isTop: boolean;
}

const top = (id: string, area: BodyArea): CommonExercise => ({ id, area, isTop: true });
const common = (id: string, area: BodyArea): CommonExercise => ({ id, area, isTop: false });

/** In the order people meet them; the top moves of each area come first on screen. */
export const COMMON_EXERCISES: readonly CommonExercise[] = [
  top('barbell-bench', 'chest'),
  common('db-bench', 'chest'),
  common('incline-db-press', 'chest'),
  common('push-up', 'chest'),
  common('pec-deck', 'chest'),
  common('cable-fly', 'chest'),
  common('chest-press-machine', 'chest'),
  common('dip', 'chest'),
  top('lat-pulldown', 'back'),
  top('seated-cable-row', 'back'),
  common('pull-up', 'back'),
  common('barbell-row', 'back'),
  common('db-row', 'back'),
  common('deadlift', 'back'),
  top('shoulder-press', 'shoulders'),
  top('lateral-raise', 'shoulders'),
  common('overhead-press', 'shoulders'),
  common('rear-delt-fly', 'shoulders'),
  common('face-pull', 'shoulders'),
  common('shrug', 'shoulders'),
  top('bicep-curl', 'arms'),
  top('tricep-pushdown', 'arms'),
  common('barbell-curl', 'arms'),
  common('hammer-curl', 'arms'),
  common('overhead-tricep-extension', 'arms'),
  common('skull-crusher', 'arms'),
  top('barbell-back-squat', 'legs'),
  top('leg-press', 'legs'),
  top('rdl', 'legs'),
  common('walking-lunge', 'legs'),
  common('leg-extension', 'legs'),
  common('leg-curl', 'legs'),
  common('calf-raise', 'legs'),
  common('hip-thrust', 'legs'),
  top('plank', 'core'),
  common('crunch', 'core'),
  common('hanging-leg-raise', 'core'),
  common('russian-twist', 'core'),
  common('cable-crunch', 'core'),
  common('incline-walk', 'cardio'),
  common('cycling', 'cardio'),
  common('elliptical', 'cardio'),
  common('rowing', 'cardio'),
  common('jump-rope', 'cardio'),
];

export type GymKitGroupId = 'freeWeights' | 'cables' | 'machines' | 'bodyweight' | 'cardio';

/** What a gym can have, in the groups people think in. Only these are asked about. */
export const GYM_KIT_GROUPS: readonly { readonly id: GymKitGroupId; kit: readonly KitItem[] }[] = [
  { id: 'freeWeights', kit: ['dumbbell', 'barbell', 'bench', 'rack'] },
  { id: 'cables', kit: ['cable'] },
  { id: 'machines', kit: ['machine', 'smithMachine'] },
  { id: 'bodyweight', kit: ['pullUpBar', 'dipBars'] },
  { id: 'cardio', kit: ['treadmill', 'bike', 'elliptical', 'rower'] },
];

export const GYM_KIT_CHOICES: readonly KitItem[] = GYM_KIT_GROUPS.flatMap((group) => group.kit);
const ASKED: ReadonlySet<KitItem> = new Set(GYM_KIT_CHOICES);

/**
 * Whether the person's gym has what a move needs. `null` means they have not said, so every move
 * shows. Only kit we asked about can hide a move: a mat, a band or a rope never does.
 */
export const hasGymKitFor = (
  exercise: Pick<LibraryExercise, 'kit'>,
  gymKit: readonly KitItem[] | null,
): boolean =>
  gymKit === null || exercise.kit.every((item) => !ASKED.has(item) || gymKit.includes(item));

export const toggleGymKit = (gymKit: readonly KitItem[], item: KitItem): KitItem[] =>
  gymKit.includes(item) ? gymKit.filter((owned) => owned !== item) : [...gymKit, item];

export interface CommonRow<T> {
  readonly exercise: T;
  readonly isTop: boolean;
}

export interface CommonLibrary<T> {
  /** Body areas in order, each with its top moves first; areas with nothing to show are left out. */
  readonly groups: readonly { readonly area: BodyArea; readonly rows: readonly CommonRow<T>[] }[];
  /** Common moves the gym's kit rules out, so the screen can say why they are missing. */
  readonly hiddenCount: number;
}

/**
 * The common moves the person's gym allows, by body area. The rest of the library is not
 * deleted: the screen offers it all under "More exercises".
 */
export const splitCommonLibrary = <T extends LibraryExercise>(
  library: readonly T[],
  gymKit: readonly KitItem[] | null,
): CommonLibrary<T> => {
  const byId = new Map(library.map((exercise) => [exercise.id, exercise]));
  const present = COMMON_EXERCISES.flatMap((entry) => {
    const exercise = byId.get(entry.id);
    return exercise ? [{ ...entry, exercise }] : [];
  });
  const allowed = present.filter(({ exercise }) => hasGymKitFor(exercise, gymKit));
  const groups = BODY_AREAS.map((area) => {
    const inArea = allowed.filter((entry) => entry.area === area);
    const rows = [
      ...inArea.filter((entry) => entry.isTop),
      ...inArea.filter((entry) => !entry.isTop),
    ].map(({ exercise, isTop }) => ({ exercise, isTop }));
    return { area, rows };
  }).filter((group) => group.rows.length > 0);
  return { groups, hiddenCount: present.length - allowed.length };
};
