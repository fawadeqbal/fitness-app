// Exercise library: every exercise is a data file (motion, equipment, muscles, guide steps)
// plus a copy file per language. Add an exercise by adding both and listing it here.
import squat from './squat.js';
import squatEn from './squat.en.js';
import pushUp from './push-up.js';
import pushUpEn from './push-up.en.js';
import rdl from './romanian-deadlift.js';
import rdlEn from './romanian-deadlift.en.js';
import latPulldown from './lat-pulldown.js';
import latPulldownEn from './lat-pulldown.en.js';
import legPress from './leg-press.js';
import legPressEn from './leg-press.en.js';
import dbBench from './dumbbell-bench-press.js';
import dbBenchEn from './dumbbell-bench-press.en.js';
import { STANDARD_TIMELINE } from '../core.js';

const ALL = [squat, pushUp, rdl, dbBench, latPulldown, legPress];
const COPY = { en: { squat: squatEn, 'push-up': pushUpEn, 'romanian-deadlift': rdlEn, 'dumbbell-bench-press': dbBenchEn, 'lat-pulldown': latPulldownEn, 'leg-press': legPressEn } };
const PHASE_BOUNDS = [0, 0.12, 0.52, 0.62, 0.9, 1];

/** All exercises with defaults filled in and copy for one language. */
export function loadExercises(lang = 'en') {
  return ALL.map(ex => {
    const copy = COPY[lang][ex.id];
    assertComplete(ex, copy);
    return {
      timeline: STANDARD_TIMELINE, ...ex, copy,
      phases: copy.phases.map((n, i) => ({ n, a: PHASE_BOUNDS[i], b: PHASE_BOUNDS[i + 1] })),
    };
  });
}

/** Fails loudly while authoring if a step, mistake or variation has no words. */
function assertComplete(ex, copy) {
  const missing = [
    ...ex.steps.filter(s => !copy.steps[s.id]).map(s => `step ${s.id}`),
    ...ex.mistakes.filter(m => !copy.mistakes[m.id]).map(m => `mistake ${m.id}`),
    ...ex.variants.filter(v => !copy.variants[v.id]).map(v => `variant ${v.id}`),
  ];
  if (missing.length) throw new Error(`${ex.id}: no copy for ${missing.join(', ')}`);
}

/** The pose set for one variation: its overrides merged over the exercise's poses. */
export function posesFor(ex, variant) {
  const out = {};
  for (const k in ex.poses) out[k] = { ...ex.poses[k], ...(variant.poses?.[k] || {}) };
  return out;
}
