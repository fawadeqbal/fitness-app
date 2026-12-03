/** Everything badge rules look at. Computed from the person's logs; never stored. */
export interface BadgeStats {
  readonly sessionsFinished: number;
  readonly weeklyStreak: number;
  readonly personalRecords: number;
  readonly earlyBirdSessions: number;
  readonly daysWithMeals: number;
  readonly waterGoalDays: number;
  readonly weighIns: number;
  readonly challengesCompleted: number;
}

export type BadgeId =
  | 'first-workout'
  | 'ten-workouts'
  | 'week-streak'
  | 'month-streak'
  | 'first-pr'
  | 'early-bird'
  | 'food-logger'
  | 'hydrated'
  | 'weigh-in'
  | 'challenger';

export interface BadgeRule {
  readonly id: BadgeId;
  readonly stat: keyof BadgeStats;
  readonly goal: number;
}

/** Rewards consistency over intensity (product plan). Order is the display order. */
export const BADGE_RULES: readonly BadgeRule[] = [
  { id: 'first-workout', stat: 'sessionsFinished', goal: 1 },
  { id: 'week-streak', stat: 'weeklyStreak', goal: 1 },
  { id: 'hydrated', stat: 'waterGoalDays', goal: 3 },
  { id: 'food-logger', stat: 'daysWithMeals', goal: 7 },
  { id: 'first-pr', stat: 'personalRecords', goal: 1 },
  { id: 'early-bird', stat: 'earlyBirdSessions', goal: 1 },
  { id: 'weigh-in', stat: 'weighIns', goal: 4 },
  { id: 'ten-workouts', stat: 'sessionsFinished', goal: 10 },
  { id: 'month-streak', stat: 'weeklyStreak', goal: 4 },
  { id: 'challenger', stat: 'challengesCompleted', goal: 1 },
];

export interface BadgeStatus {
  readonly id: BadgeId;
  readonly isEarned: boolean;
  /** 0 to 1, for "2 of 3" progress on locked badges. */
  readonly progress: number;
  readonly current: number;
  readonly goal: number;
}

/** Display-only status. Granting (and XP for badges) happens on the server (rulebook). */
export const badgeStatuses = (stats: BadgeStats): BadgeStatus[] =>
  BADGE_RULES.map((rule) => {
    const current = Math.min(stats[rule.stat], rule.goal);
    return {
      id: rule.id,
      isEarned: current >= rule.goal,
      progress: current / rule.goal,
      current,
      goal: rule.goal,
    };
  });

/** Sessions started before this local hour count as early-bird sessions. */
export const EARLY_BIRD_BEFORE_HOUR = 8;
