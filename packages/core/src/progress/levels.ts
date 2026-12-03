import { predictSessionXp } from '../workout/xp';

/** Each level needs 250 XP more than the one before: 0, 250, 750, 1500 ... */
export const XP_LEVEL_STEP = 250;
export const XP_PER_MEAL_DAY = 10;
export const XP_PER_WATER_GOAL_DAY = 10;
export const XP_PER_CHECK_IN_DAY = 10;

export interface LevelProgress {
  readonly level: number;
  readonly xpIntoLevel: number;
  readonly xpForNextLevel: number;
}

const thresholdFor = (level: number): number => (XP_LEVEL_STEP * (level - 1) * level) / 2;

export const levelForXp = (totalXp: number): LevelProgress => {
  let level = 1;
  while (thresholdFor(level + 1) <= totalXp) level += 1;
  return {
    level,
    xpIntoLevel: totalXp - thresholdFor(level),
    xpForNextLevel: thresholdFor(level + 1) - thresholdFor(level),
  };
};

export interface XpActivity {
  /** Logged set counts of each finished session. */
  readonly sessionSetCounts: readonly number[];
  readonly daysWithMeals: number;
  readonly waterGoalDays: number;
  /** Days with a mood check-in. Optional so older callers keep working. */
  readonly checkInDays?: number;
}

/**
 * Client-side estimate for instant feedback; the server grants the real amount (rulebook).
 * Rewards showing up: logging any meal on a day, or meeting the water goal, earns a little.
 */
export const estimateTotalXp = (activity: XpActivity): number =>
  activity.sessionSetCounts.reduce((sum, sets) => sum + predictSessionXp(sets), 0) +
  activity.daysWithMeals * XP_PER_MEAL_DAY +
  activity.waterGoalDays * XP_PER_WATER_GOAL_DAY +
  (activity.checkInDays ?? 0) * XP_PER_CHECK_IN_DAY;
