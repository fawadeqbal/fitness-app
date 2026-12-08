import type { ImageSourcePropType } from 'react-native';

import { EXERCISE_PICTURES } from './exercise-pictures';

/**
 * The still picture of a move, rendered from the 3D body on the dark stage, or undefined when
 * there is none (a custom exercise): callers then fall back to the 2D body.
 */
export const pictureFor = (exercise: {
  readonly id: string;
  readonly motionId?: string | null;
}): ImageSourcePropType | undefined =>
  EXERCISE_PICTURES[exercise.id] ??
  (exercise.motionId ? EXERCISE_PICTURES[exercise.motionId] : undefined);
