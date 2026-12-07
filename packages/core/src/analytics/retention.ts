import { isoDayNumber } from '../onboarding/plan-generator';
import { RETENTION_DAYS, type AnalyticsEvent, type RetentionDay } from './events';

/** What the phone remembers to report each day once and each milestone once. */
export interface RetentionState {
  /** Local date (YYYY-MM-DD) of the first open of the app on this phone for this account. */
  readonly firstOpenedOn: string;
  /** Local date of the last `app_opened` sent; null before the first. */
  readonly lastOpenedOn: string | null;
  readonly reportedDays: readonly RetentionDay[];
}

export interface RetentionCheck {
  readonly state: RetentionState;
  readonly events: readonly AnalyticsEvent[];
}

/**
 * Day-N retention, classic definition: the person opened the app on day 1, 7 or 30 after the
 * first open. One `app_opened` a day carries the day count, so PostHog's retention insight
 * can also chart unbounded retention from it. Pure: the app passes today's local date.
 */
export const checkRetention = (state: RetentionState | null, today: string): RetentionCheck => {
  const current = state ?? { firstOpenedOn: today, lastOpenedOn: null, reportedDays: [] };
  if (current.lastOpenedOn === today) return { state: current, events: [] };
  const daysSinceFirstOpen = isoDayNumber(today) - isoDayNumber(current.firstOpenedOn);
  const reached = RETENTION_DAYS.filter(
    (day) => day === daysSinceFirstOpen && !current.reportedDays.includes(day),
  );
  return {
    state: {
      ...current,
      lastOpenedOn: today,
      reportedDays: [...current.reportedDays, ...reached],
    },
    events: [
      { name: 'app_opened', properties: { days_since_first_open: daysSinceFirstOpen } },
      ...reached.map((day): AnalyticsEvent => ({
        name: 'retention_day_reached',
        properties: { day },
      })),
    ],
  };
};
