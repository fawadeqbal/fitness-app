/**
 * Sets logged outside any plan ("log any exercise, any time") live in their own session, named
 * after the move, so history, streaks and the muscle heat map count them like any workout.
 */
export const FREE_LOG_PREFIX = 'log-';

export const freeLogPlanId = (exerciseId: string): string => `${FREE_LOG_PREFIX}${exerciseId}`;

/** The move a free-log session was for, or null for a planned session. */
export const exerciseOfFreeLog = (planId: string): string | null =>
  planId.startsWith(FREE_LOG_PREFIX) ? planId.slice(FREE_LOG_PREFIX.length) || null : null;
