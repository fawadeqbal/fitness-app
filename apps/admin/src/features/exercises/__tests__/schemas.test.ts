import { makeExercise } from '@/test-utils/fake-services';

import {
  emptyExerciseForm,
  exerciseFormSchema,
  fromExerciseForm,
  toExerciseForm,
} from '../schemas';

const valid = {
  ...emptyExerciseForm,
  id: 'goblet-squat',
  nameEn: 'Goblet squat',
  primaryMuscles: ['quads' as const],
};

describe('exercise form schema', () => {
  it('round-trips an entry through the form', () => {
    const entry = makeExercise({
      mistakes: [
        { title: { en: 'Hips sag', ur: 'کمر جھکنا' }, fix: { en: 'Brace.', ur: 'کس لیں۔' } },
      ],
      motionId: 'push-up',
    });
    expect(fromExerciseForm(toExerciseForm(entry))).toEqual(entry);
  });

  it('needs "mistake | fix" lines and at least one place', () => {
    expect(exerciseFormSchema.safeParse({ ...valid, mistakesEn: 'Hips sag' }).success).toBe(false);
    expect(exerciseFormSchema.safeParse({ ...valid, places: [] }).success).toBe(false);
    expect(
      exerciseFormSchema.safeParse({ ...valid, mistakesEn: 'Hips sag | Brace.' }).success,
    ).toBe(true);
  });

  it('keeps Urdu mistakes no longer than the English list', () => {
    const form = { ...valid, mistakesEn: 'a | b', mistakesUr: 'ا | ب\nج | د' };
    expect(exerciseFormSchema.safeParse(form).success).toBe(false);
  });

  it('caps steps and checks slugs', () => {
    const steps = Array.from({ length: 11 }, (_, i) => `Step ${i}`).join('\n');
    expect(exerciseFormSchema.safeParse({ ...valid, stepsEn: steps }).success).toBe(false);
    expect(exerciseFormSchema.safeParse({ ...valid, family: 'Not a slug' }).success).toBe(false);
    expect(fromExerciseForm({ ...valid, family: '', motionId: '' })).toMatchObject({
      family: null,
      motionId: null,
    });
  });
});
