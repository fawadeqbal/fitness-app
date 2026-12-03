import { MS_PER_DAY } from '../progress/daily';
import type { LocalizedText } from '../workout/types';

/** What a challenge counts (matches the `challenges.metric` check in the database). */
export type ChallengeMetric = 'workouts' | 'active_minutes' | 'sets';
export const CHALLENGE_METRICS: readonly ChallengeMetric[] = ['workouts', 'active_minutes', 'sets'];

export interface Challenge {
  readonly id: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly metric: ChallengeMetric;
  readonly target: number;
  /** Epoch ms of the first day (inclusive). */
  readonly startsAt: number;
  /** Epoch ms of the last day's start (inclusive: the whole day counts). */
  readonly endsAt: number;
}

/** Timestamped amounts per metric, from the person's own logs. */
export type ActivityLog = Readonly<
  Record<ChallengeMetric, readonly { at: number; value: number }[]>
>;

export type ChallengeStatus = 'upcoming' | 'active' | 'ended';

export interface ChallengeProgress {
  readonly status: ChallengeStatus;
  readonly value: number;
  readonly target: number;
  /** 0 to 1. */
  readonly ratio: number;
  readonly isComplete: boolean;
  /** Whole days left including today; 0 once it has ended. */
  readonly daysLeft: number;
}

export const challengeStatus = (challenge: Challenge, now: number): ChallengeStatus => {
  if (now < challenge.startsAt) return 'upcoming';
  return now < challenge.endsAt + MS_PER_DAY ? 'active' : 'ended';
};

export const challengeProgress = (
  challenge: Challenge,
  activity: ActivityLog,
  now: number,
): ChallengeProgress => {
  const end = challenge.endsAt + MS_PER_DAY;
  const value = activity[challenge.metric]
    .filter((item) => item.at >= challenge.startsAt && item.at < end)
    .reduce((sum, item) => sum + item.value, 0);
  const status = challengeStatus(challenge, now);
  const target = Math.max(1, challenge.target);
  return {
    status,
    value,
    target,
    ratio: Math.min(1, value / target),
    isComplete: value >= target,
    daysLeft:
      status === 'ended' ? 0 : Math.ceil((end - Math.max(now, challenge.startsAt)) / MS_PER_DAY),
  };
};
