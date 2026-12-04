import type { IconName } from '@fitness/ui';

/**
 * Where steps, sleep and workouts can come from on Android. Health Connect is the hub (it also
 * carries Samsung Health, Google Fit, Fitbit and more); the rest connect directly.
 */
export const HEALTH_SOURCE_IDS = ['healthConnect', 'garmin', 'strava', 'huawei'] as const;
export type HealthSourceId = (typeof HEALTH_SOURCE_IDS)[number];

export interface HealthSource {
  readonly id: HealthSourceId;
  /** A product name: shown as is in every language. */
  readonly name: string;
  readonly icon: IconName;
}

export const HEALTH_HUB: HealthSource = {
  id: 'healthConnect',
  name: 'Health Connect',
  icon: 'healthHub',
};

export const DIRECT_SOURCES: readonly HealthSource[] = [
  { id: 'garmin', name: 'Garmin Connect', icon: 'watch' },
  { id: 'strava', name: 'Strava', icon: 'move' },
  { id: 'huawei', name: 'Huawei Health', icon: 'watch' },
];

/** Apps that share into Health Connect, so one connection covers them. Product names. */
export const HUB_APPS: readonly string[] = [
  'Samsung Health',
  'Google Fit',
  'Fitbit',
  'Mi Fitness',
  'Oura',
  'Withings',
];

export const toggleSource = (
  chosen: readonly HealthSourceId[],
  id: HealthSourceId,
): HealthSourceId[] => (chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);
