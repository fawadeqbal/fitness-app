/**
 * Motions the 3D body can play today, keyed `<move>-<variant>`. Exercises name a motion
 * (`motionId`), never a model file, so a richer body (the Pro model) only has to ship more keys.
 * Kept in step with the player's clip table (apps/mobile/assets/body3d/player.js).
 */
export const BODY_MOTION_IDS = [
  'squat-bodyweight',
  'squat-box',
  'squat-goblet',
  'squat-barbell',
  'squat-smith',
  'leg-press',
  'rdl-dumbbells',
  'rdl-barbell',
  'push-up',
  'push-up-knees',
  'push-up-incline',
  'dumbbell-bench-press',
  'lat-pulldown-wide',
] as const;

export type BodyMotionId = (typeof BODY_MOTION_IDS)[number];

const MOTIONS: ReadonlySet<string> = new Set(BODY_MOTION_IDS);

export const isBodyMotionId = (value: string): value is BodyMotionId => MOTIONS.has(value);

/** The motion an exercise plays, or null when the body can only show its muscles. */
export const motionFor = (exercise: {
  readonly id: string;
  /** Plan and workout exercises may not carry it; then the id is the motion. */
  readonly motionId?: string | null;
}): BodyMotionId | null => {
  const id = exercise.motionId ?? exercise.id;
  return isBodyMotionId(id) ? id : null;
};
