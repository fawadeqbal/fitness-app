import type { ActivityType } from '@fitness/core';
import type { IconName } from '@fitness/ui';

/** The icon each activity wears on the calendar and in the pickers. */
export const ACTIVITY_ICON: Readonly<Record<ActivityType, IconName>> = {
  walk: 'walk',
  run: 'move',
  cycle: 'bolt',
  swim: 'flow',
  yoga: 'yoga',
  stretch: 'stretch',
  hike: 'outdoor',
  sport: 'trophy',
  dance: 'sparkles',
  other: 'heart',
};
