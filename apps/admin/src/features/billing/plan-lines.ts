import type { ProGift } from '@fitness/api';
import type { PlanState } from '@fitness/core';

/** The one date a plan row leads with, and what it means. */
export type PlanDateLine = {
  readonly kind: 'renews' | 'ends' | 'ended' | 'giftUntil';
  readonly at: number;
} | null;

interface DatedPlan {
  readonly state: PlanState | null;
  readonly periodEndsAt: number | null;
  readonly graceEndsAt: number | null;
  readonly giftEndsAt: number | null;
}

/**
 * Trial and active plans renew (the database calls a plan that will not renew "cancelled");
 * cancelled ones end with the period; a failed renewal ends when its retries run out. A gift
 * beats a plan that already stopped.
 */
export function planDateLine({
  state,
  periodEndsAt,
  graceEndsAt,
  giftEndsAt,
}: DatedPlan): PlanDateLine {
  if (periodEndsAt !== null) {
    if (state === 'trial' || state === 'active') return { kind: 'renews', at: periodEndsAt };
    if (state === 'cancelled') return { kind: 'ends', at: periodEndsAt };
    if (state === 'grace') return { kind: 'ends', at: graceEndsAt ?? periodEndsAt };
  }
  if (giftEndsAt !== null) return { kind: 'giftUntil', at: giftEndsAt };
  if (periodEndsAt !== null) {
    if (state === 'on_hold') return { kind: 'ended', at: graceEndsAt ?? periodEndsAt };
    if (state === 'expired') return { kind: 'ended', at: periodEndsAt };
  }
  return null;
}

/** A gift that is running or queued, so staff can still end it. */
export const isGiftLive = (gift: ProGift, nowMs: number): boolean =>
  gift.endedEarlyAt === null && gift.endsAt > nowMs;
