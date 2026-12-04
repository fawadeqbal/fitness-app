import {
  GYM_ONLY_KIT,
  type ExerciseCategory,
  type KitItem,
  type MovementPattern,
} from '@fitness/core';
import type { IconBadgeTone, IconName } from '@fitness/ui';

/** The prototype's icon and tint for each type of exercise. */
export const CATEGORY_ART: Readonly<
  Record<ExerciseCategory, { icon: IconName; tone: IconBadgeTone }>
> = {
  strength: { icon: 'train', tone: 'brand' },
  cardio: { icon: 'move', tone: 'drink' },
  hiit: { icon: 'streak', tone: 'move' },
  plyometric: { icon: 'bolt', tone: 'xp' },
  mobility: { icon: 'mobility', tone: 'drink' },
  stretching: { icon: 'stretch', tone: 'eat' },
  yoga: { icon: 'yoga', tone: 'success' },
  pilates: { icon: 'pilates', tone: 'brand' },
  balance: { icon: 'body', tone: 'drink' },
};

export const PATTERN_ICON: Readonly<Record<MovementPattern, IconName>> = {
  squat: 'squat',
  hinge: 'hinge',
  lunge: 'walk',
  pushHorizontal: 'pushForward',
  pushVertical: 'pushUp',
  pullHorizontal: 'row',
  pullVertical: 'pullDown',
  arms: 'arms',
  legsIsolation: 'walk',
  core: 'core',
  rotation: 'rotate',
  carry: 'carry',
  locomotion: 'move',
  jump: 'bolt',
  fullBody: 'body',
  stretch: 'stretch',
  flow: 'flow',
  balance: 'body',
};

export const NO_KIT_ICON: IconName = 'body';
/** Gym kit shows a dumbbell; kit that fits in a flat shows a house. */
export const KIT_ICON = (kit: KitItem): IconName => (GYM_ONLY_KIT.has(kit) ? 'train' : 'today');
