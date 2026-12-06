import type { ExerciseEntry } from '../catalog/types';
import {
  compareLevel,
  filterExercises,
  groupByCategory,
  groupByPattern,
  needsNoKit,
  variationsOf,
  withEnglishFallback,
} from '../library/exercises';
import { toLibraryExercise } from '../library/from-entry';
import { motionFor } from '../library/motions';
import { equipmentClassOf, placesForKit } from '../library/taxonomy';
import { libraryExercise } from './fixtures';

const squat = libraryExercise('goblet-squat', {
  name: { en: 'Goblet squat', ur: '' },
  primaryMuscles: ['quads'],
  kit: ['dumbbell'],
  family: 'squat',
  level: 'beginner',
});
const backSquat = libraryExercise('back-squat', {
  name: { en: 'Back squat', ur: '' },
  primaryMuscles: ['quads'],
  kit: ['barbell', 'rack'],
  places: ['gym'],
  family: 'squat',
  level: 'intermediate',
});
const run = libraryExercise('running', {
  name: { en: 'Running', ur: '' },
  category: 'cardio',
  pattern: 'locomotion',
  primaryMuscles: ['calves'],
  places: ['outdoor', 'gym'],
  setKind: 'timed',
});
const stretch = libraryExercise('cobra', {
  name: { en: 'Cobra', ur: '' },
  category: 'yoga',
  pattern: 'stretch',
  primaryMuscles: ['lowerBack'],
  kit: ['mat'],
});
const library = [squat, backSquat, run, stretch];
const ids = (list: readonly { id: string }[]) => list.map((e) => e.id);

describe('kit rules', () => {
  it('derives the coarse class the planner uses from the detailed kit', () => {
    expect(equipmentClassOf([])).toBe('none');
    expect(equipmentClassOf(['mat', 'box'])).toBe('none');
    expect(equipmentClassOf(['band'])).toBe('bands');
    expect(equipmentClassOf(['kettlebell', 'band'])).toBe('dumbbells');
    expect(equipmentClassOf(['dumbbell', 'bench', 'cable'])).toBe('gym');
  });

  it('suggests places from kit and treats a mat as no kit', () => {
    expect(placesForKit(['dumbbell'])).toEqual(['home', 'gym']);
    expect(placesForKit(['treadmill'])).toEqual(['gym']);
    expect(needsNoKit(stretch)).toBe(true);
    expect(needsNoKit(squat)).toBe(false);
  });
});

describe('library filters and sections', () => {
  it('filters by every facet', () => {
    expect(ids(filterExercises(library, { category: 'cardio' }, 'en'))).toEqual(['running']);
    expect(ids(filterExercises(library, { pattern: 'squat' }, 'en'))).toEqual([
      'back-squat',
      'goblet-squat',
    ]);
    expect(ids(filterExercises(library, { kit: 'none' }, 'en'))).toEqual(['cobra', 'running']);
    expect(ids(filterExercises(library, { kit: 'barbell' }, 'en'))).toEqual(['back-squat']);
    expect(ids(filterExercises(library, { place: 'outdoor' }, 'en'))).toEqual(['running']);
    expect(ids(filterExercises(library, { place: 'home', level: 'beginner' }, 'en'))).toEqual([
      'cobra',
      'goblet-squat',
    ]);
  });

  it('groups in the taxonomy order and drops empty sections', () => {
    expect(groupByCategory(library).map((g) => [g.key, ids(g.exercises)])).toEqual([
      ['strength', ['goblet-squat', 'back-squat']],
      ['cardio', ['running']],
      ['yoga', ['cobra']],
    ]);
    expect(groupByPattern(library).map((g) => g.key)).toEqual(['squat', 'locomotion', 'stretch']);
  });

  it('lists other versions of a move, easiest first, and compares levels', () => {
    expect(ids(variationsOf(backSquat, library))).toEqual(['goblet-squat']);
    expect(variationsOf(run, library)).toEqual([]);
    expect(compareLevel(squat, backSquat)).toBe(1);
    expect(compareLevel(backSquat, squat)).toBe(-1);
    expect(compareLevel(squat, squat)).toBe(0);
  });
});

describe('admin entries in the app', () => {
  const entry: ExerciseEntry = {
    id: 'step-up',
    name: { en: 'Step-up', ur: '' },
    tip: { en: 'Drive through the top foot.', ur: 'اوپر والے پاؤں سے زور لگائیں۔' },
    primaryMuscles: ['quads'],
    secondaryMuscles: ['glutes'],
    category: 'strength',
    pattern: 'lunge',
    kit: ['box', 'dumbbell'],
    places: ['home', 'gym'],
    level: 'beginner',
    setKind: 'reps',
    steps: { en: ['Foot on the box.', 'Stand up.'], ur: ['باکس پر پاؤں رکھیں۔'] },
    mistakes: [
      { title: { en: 'Pushing off the back foot', ur: '' }, fix: { en: 'Lift it.', ur: '' } },
    ],
    family: 'lunge',
    motionId: null,
    isPublished: true,
  };

  it('falls back to English for untranslated text and derives the kit class', () => {
    const exercise = toLibraryExercise(entry);
    expect(exercise.name).toEqual({ en: 'Step-up', ur: 'Step-up' });
    expect(exercise.tip.ur).toBe('اوپر والے پاؤں سے زور لگائیں۔');
    expect(exercise.steps).toEqual([
      { en: 'Foot on the box.', ur: 'باکس پر پاؤں رکھیں۔' },
      { en: 'Stand up.', ur: 'Stand up.' },
    ]);
    expect(exercise.mistakes[0]?.fix).toEqual({ en: 'Lift it.', ur: 'Lift it.' });
    expect(exercise.equipment).toBe('dumbbells');
    expect(withEnglishFallback({ en: 'a', ur: '  ' })).toEqual({ en: 'a', ur: 'a' });
  });
});

describe('motionFor', () => {
  it('uses the motion id, then the exercise id, and null when the body has no clip', () => {
    expect(motionFor({ id: 'goblet-squat', motionId: 'squat-goblet' })).toBe('squat-goblet');
    expect(motionFor({ id: 'push-up', motionId: null })).toBe('push-up');
    expect(motionFor({ id: 'plank', motionId: null })).toBe('plank');
    expect(motionFor({ id: 'new-move', motionId: null })).toBeNull();
    expect(motionFor({ id: 'plank', motionId: 'pro-only-plank' })).toBeNull();
  });

  it('holds back the moves the body cannot shape yet, so they show the muscles instead', () => {
    for (const id of ['hip-90-90', 'figure-four', 'pigeon', 'tree-pose']) {
      expect(motionFor({ id, motionId: null })).toBeNull();
    }
    expect(motionFor({ id: 'warrior-two', motionId: null })).toBe('warrior-two');
  });
});
