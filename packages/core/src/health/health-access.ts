import { HEALTH_METRICS, type HealthMetric } from './daily-health';
import { HEALTH_CATEGORIES, metricsInCategory, type HealthCategory } from './health-history';

/** How much of one category the person shared, for the "You're connected" summary. */
export interface CategoryShare {
  category: HealthCategory;
  shared: number;
  total: number;
}

/** What one request to Health Connect ended with, shown on the result sheet. */
export type ConnectOutcome =
  | { kind: 'connected'; shared: number; total: number; categories: CategoryShare[] }
  | { kind: 'nothingShared' }
  | { kind: 'couldNotOpen' };

/** Every category in display order, with how many of its types were shared. */
export const sharedByCategory = (granted: readonly HealthMetric[]): CategoryShare[] =>
  HEALTH_CATEGORIES.map((category) => ({
    category,
    shared: metricsInCategory(category, granted).length,
    total: metricsInCategory(category, HEALTH_METRICS).length,
  }));

/** Turns what Health Connect granted into the result to show. Only known types are counted. */
export const toConnectOutcome = (granted: readonly HealthMetric[]): ConnectOutcome => {
  const known = HEALTH_METRICS.filter((metric) => granted.includes(metric));
  if (known.length === 0) return { kind: 'nothingShared' };
  return {
    kind: 'connected',
    shared: known.length,
    total: HEALTH_METRICS.length,
    categories: sharedByCategory(known),
  };
};
