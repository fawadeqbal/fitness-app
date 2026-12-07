/**
 * The typed analytics catalogue (rulebook: events from a typed catalogue, `object_action`,
 * past tense). Properties are coarse counts and ids only: never health values, never names.
 */
export type RetentionDay = 1 | 7 | 30;
export const RETENTION_DAYS: readonly RetentionDay[] = [1, 7, 30];

export type AnalyticsEvent =
  | { readonly name: 'app_opened'; readonly properties: { readonly days_since_first_open: number } }
  | { readonly name: 'retention_day_reached'; readonly properties: { readonly day: RetentionDay } };

export type AnalyticsEventName = AnalyticsEvent['name'];
