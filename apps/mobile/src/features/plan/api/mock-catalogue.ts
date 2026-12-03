import type { Exercise, WorkoutPlan } from '@fitness/core';

/**
 * Prototype-phase content (rulebook: mock data behind the real repository interface).
 * Mirrors the clickable prototype's "Full body B" so the screens match it.
 */
const exercise = (e: Exercise): Exercise => e;

const gobletSquat = exercise({
  id: 'goblet-squat',
  name: { en: 'Goblet squat', ur: 'گوبلٹ اسکواٹ' },
  tip: { en: 'Keep your knees in line with your toes.', ur: 'گھٹنے پنجوں کی سیدھ میں رکھیں۔' },
  primaryMuscles: ['quads', 'glutes'],
  secondaryMuscles: ['abs', 'hamstrings'],
  equipment: 'dumbbells',
});

const pushUp = exercise({
  id: 'push-up',
  name: { en: 'Push-up', ur: 'پُش اپ' },
  tip: {
    en: 'Too hard? Put your knees down or hands on a bench.',
    ur: 'مشکل لگے؟ گھٹنے زمین پر یا ہاتھ بینچ پر رکھیں۔',
  },
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps', 'shoulders', 'abs'],
  equipment: 'none',
});

const dumbbellRow = exercise({
  id: 'db-row',
  name: { en: 'One-arm dumbbell row', ur: 'ایک بازو ڈمبل رو' },
  tip: { en: 'Lead with your elbow, not your hand.', ur: 'ہاتھ کے بجائے کہنی سے کھینچیں۔' },
  primaryMuscles: ['lats'],
  secondaryMuscles: ['biceps', 'traps'],
  equipment: 'dumbbells',
});

const gluteBridge = exercise({
  id: 'glute-bridge',
  name: { en: 'Glute bridge', ur: 'گلوٹ برج' },
  tip: { en: 'Push through your heels.', ur: 'ایڑیوں سے زور لگائیں۔' },
  primaryMuscles: ['glutes'],
  secondaryMuscles: ['hamstrings', 'lowerBack'],
  equipment: 'none',
});

const plank = exercise({
  id: 'plank',
  name: { en: 'Plank', ur: 'پلینک' },
  tip: {
    en: 'Squeeze your glutes to protect your lower back.',
    ur: 'کمر کے نچلے حصے کی حفاظت کے لیے کولہے کسیں۔',
  },
  primaryMuscles: ['abs'],
  secondaryMuscles: ['shoulders', 'obliques'],
  equipment: 'none',
});

const REST_SEC = 45;

export const FULL_BODY_B: WorkoutPlan = {
  id: 'beginner-full-body-w2d3',
  name: { en: 'Full body B', ur: 'فل باڈی B' },
  programWeek: 2,
  programDay: 3,
  estimatedMinutes: 28,
  items: [
    {
      exercise: gobletSquat,
      kind: 'reps',
      sets: 3,
      target: 10,
      targetWeightKg: 12,
      restSec: REST_SEC,
    },
    { exercise: pushUp, kind: 'reps', sets: 3, target: 8, targetWeightKg: null, restSec: REST_SEC },
    {
      exercise: dumbbellRow,
      kind: 'reps',
      sets: 3,
      target: 10,
      targetWeightKg: 10,
      restSec: REST_SEC,
    },
    {
      exercise: gluteBridge,
      kind: 'reps',
      sets: 2,
      target: 12,
      targetWeightKg: null,
      restSec: REST_SEC,
    },
    {
      exercise: plank,
      kind: 'timed',
      sets: 2,
      target: 30,
      targetWeightKg: null,
      restSec: REST_SEC,
    },
  ],
};
