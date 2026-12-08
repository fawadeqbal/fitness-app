import {
  AREA_MUSCLES,
  freshAreaToSuggest,
  areaHeat,
  areaOfMuscle,
  areasWorkedBy,
  isHeatEmpty,
  isStretch,
  painFreeSwapsFor,
  stretchesFor,
  swapsFor,
} from '../library/body-areas';
import { MUSCLE_IDS } from '../catalog/types';
import { libraryExercise } from './fixtures';

describe('body areas on the muscle map', () => {
  it('puts every muscle in exactly one area', () => {
    const all = Object.values(AREA_MUSCLES).flat();
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual([...MUSCLE_IDS].sort());
  });

  it('opens the area a tapped muscle belongs to', () => {
    expect(areaOfMuscle('biceps')).toBe('arms');
    expect(areaOfMuscle('lats')).toBe('back');
    expect(areaOfMuscle('glutes')).toBe('legs');
    expect(areaOfMuscle('obliques')).toBe('core');
  });

  it('lights an area by its hardest-worked muscle', () => {
    expect(areaHeat({ quads: 1, glutes: 3 }, 'legs')).toBe(3);
    expect(areaHeat({ quads: 1 }, 'chest')).toBe(0);
  });

  it('knows when nothing has been trained yet', () => {
    expect(isHeatEmpty({})).toBe(true);
    expect(isHeatEmpty({ chest: 0 })).toBe(true);
    expect(isHeatEmpty({ chest: 2 })).toBe(false);
  });
});

describe('swaps for an exercise the gym cannot do', () => {
  const pecDeck = libraryExercise('pec-deck', { kit: ['machine'], primaryMuscles: ['chest'] });
  const fly = libraryExercise('cable-fly', { kit: ['cable'], primaryMuscles: ['chest'] });
  const dbBench = libraryExercise('db-bench', {
    kit: ['dumbbell', 'bench'],
    primaryMuscles: ['chest'],
  });
  const dip = libraryExercise('dip', { kit: ['dipBars'], primaryMuscles: ['triceps'] });
  const pressMachine = libraryExercise('chest-press-machine', {
    kit: ['machine'],
    primaryMuscles: ['chest'],
  });
  const squat = libraryExercise('barbell-back-squat', {
    kit: ['barbell', 'rack'],
    primaryMuscles: ['quads'],
  });
  const library = [pecDeck, fly, dbBench, dip, pressMachine, squat];

  it('offers same-area moves the gym has, main-muscle matches first, never itself', () => {
    const swaps = swapsFor(pecDeck, library, ['cable', 'dumbbell', 'bench', 'dipBars']);
    expect(swaps.map((item) => item.id)).toEqual(['db-bench', 'cable-fly', 'dip']);
  });

  it('respects the limit and skips moves the gym lacks kit for', () => {
    const swaps = swapsFor(pecDeck, library, ['cable'], 1);
    expect(swaps.map((item) => item.id)).toEqual(['cable-fly']);
  });

  it('has nothing to offer for an exercise without a main muscle', () => {
    expect(swapsFor({ ...pecDeck, primaryMuscles: [] }, library, null)).toEqual([]);
  });
});

describe('pain-free swaps when a move hurts', () => {
  const bench = libraryExercise('db-bench', {
    kit: ['dumbbell', 'bench'],
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders', 'triceps'],
  });
  const fly = libraryExercise('cable-fly', {
    kit: ['cable'],
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders'],
  });
  const pressMachine = libraryExercise('chest-press-machine', {
    kit: ['machine'],
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps'],
  });
  const library = [bench, fly, pressMachine];

  it('lists the areas a move works, main muscles first, once each', () => {
    expect(areasWorkedBy(bench)).toEqual(['chest', 'shoulders', 'arms']);
  });

  it('never offers a move that works a sore muscle, even as a helper', () => {
    const swaps = painFreeSwapsFor(bench, library, null, ['shoulders']);
    expect(swaps.map((item) => item.id)).toEqual(['chest-press-machine']);
  });

  it('offers nothing when the sore muscle is the one the move trains', () => {
    expect(painFreeSwapsFor(bench, library, null, AREA_MUSCLES.chest)).toEqual([]);
  });
});

describe('freshAreaToSuggest', () => {
  it('names no area before anything is trained', () => {
    expect(freshAreaToSuggest({})).toBeNull();
    expect(freshAreaToSuggest({ chest: 0 })).toBeNull();
  });

  it('names the most rested area once something was trained', () => {
    expect(freshAreaToSuggest({ quads: 3, glutes: 3 })).not.toBe('legs');
  });
});

describe('stretches for a body area', () => {
  const doorway = libraryExercise('doorway-chest-stretch', {
    category: 'stretching',
    primaryMuscles: ['chest'],
  });
  const openBook = libraryExercise('open-book', {
    category: 'mobility',
    primaryMuscles: ['obliques'],
    secondaryMuscles: ['chest'],
  });
  const bench = libraryExercise('barbell-bench', { primaryMuscles: ['chest'] });
  const quadStretch = libraryExercise('quad-stretch', {
    category: 'stretching',
    primaryMuscles: ['quads'],
  });

  it('keeps only stretch, mobility and yoga moves', () => {
    expect(isStretch(doorway)).toBe(true);
    expect(isStretch(openBook)).toBe(true);
    expect(isStretch(bench)).toBe(false);
  });

  it('lists moves that target the area before ones that only reach it', () => {
    expect(stretchesFor([openBook, bench, quadStretch, doorway], 'chest').map((e) => e.id)).toEqual(
      ['doorway-chest-stretch', 'open-book'],
    );
  });

  it('finds nothing for an area no stretch reaches', () => {
    expect(stretchesFor([bench, doorway], 'legs')).toEqual([]);
  });
});
