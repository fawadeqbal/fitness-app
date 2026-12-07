import { HEALTH_METRIC_SPEC, type HealthCategory, type HealthMetric } from '@fitness/core';
import type { IconName, MetricTone, RingTone } from '@fitness/ui';

export const METRIC_ICON: Readonly<Record<HealthMetric, IconName>> = {
  steps: 'walk',
  distance: 'outdoor',
  activeCalories: 'bolt',
  totalCalories: 'bolt',
  exercise: 'timer',
  floors: 'trendingUp',
  sleep: 'night',
  heartRate: 'heart',
  restingHeartRate: 'heart',
  oxygenSaturation: 'healthHub',
  respiratoryRate: 'mindful',
  bloodPressure: 'heart',
  weight: 'scale',
  bodyFat: 'body',
  nutrition: 'eat',
  hydration: 'drink',
};

/** One colour family per category, so a category reads the same in tiles and charts. */
export const CATEGORY_TONE: Readonly<Record<HealthCategory, MetricTone & RingTone>> = {
  activity: 'move',
  sleep: 'brand',
  heart: 'move',
  body: 'brand',
  nutrition: 'eat',
};

const METRIC_TONE: Readonly<Partial<Record<HealthMetric, MetricTone & RingTone>>> = {
  hydration: 'drink',
};

export const toneFor = (metric: HealthMetric): MetricTone & RingTone =>
  METRIC_TONE[metric] ?? CATEGORY_TONE[HEALTH_METRIC_SPEC[metric].category];
