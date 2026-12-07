// Checks the core exercises against reference/form-ranges.js. Pure: returns a list of problems
// (empty when every motion and mistake is in line), so tests and authors can run it anywhere.
import { loadExercises, posesFor } from '../exercises/index.js';
import { LIBRARY } from '../library/index.js';
import { CORE_FORM, REP_SECONDS, measures } from './form-ranges.js';

const VIEWS = new Set(['front', 'side', 'back', 'three']);
const MIN_MISTAKES = 2;

/** The motion a reference entry names: { poses, mistakes, repSeconds }. */
function resolve(entry) {
  if (!entry.clip) return LIBRARY[entry.motion];
  const ex = loadExercises('en').find(e => e.id === entry.clip[0]);
  const variant = ex?.variants.find(v => v.id === entry.clip[1]);
  return ex && variant ? { ...ex, poses: posesFor(ex, variant) } : undefined;
}

/** A pose with a mistake at full effect, as sampleRep shows it at that pose. */
function withMistake(pose, mistake) {
  const k = mistake.whole ? 1 : pose.d ?? 0;
  const out = { ...pose };
  for (const key in mistake.delta) out[key] = (out[key] ?? 0) + mistake.delta[key] * k;
  return out;
}

const outside = (m, ranges) => Object.keys(ranges).filter(k => m[k] < ranges[k][0] - 1e-9 || m[k] > ranges[k][1] + 1e-9);
const fmt = (m, keys) => keys.map(k => `${k} ${Math.round(m[k] * 100) / 100}`).join(', ');

export function checkCoreForm(reference = CORE_FORM) {
  const problems = [];
  for (const entry of reference) {
    const motion = resolve(entry);
    if (!motion) { problems.push(`${entry.motion}: no such motion`); continue; }
    const pose = motion.poses[entry.at];
    const m = measures(pose);
    const off = outside(m, entry.ranges);
    if (off.length) problems.push(`${entry.motion}: ${fmt(m, off)} outside the measured range`);
    if (motion.repSeconds < REP_SECONDS[0] || motion.repSeconds > REP_SECONDS[1])
      problems.push(`${entry.motion}: rep of ${motion.repSeconds} s`);
    const mistakes = motion.mistakes || [];
    if (mistakes.length < MIN_MISTAKES) problems.push(`${entry.motion}: only ${mistakes.length} mistakes`);
    for (const mistake of mistakes) {
      if (!VIEWS.has(mistake.view)) problems.push(`${entry.motion}/${mistake.id}: view ${mistake.view}`);
      if (!outside(measures(withMistake(pose, mistake)), entry.ranges).length)
        problems.push(`${entry.motion}/${mistake.id}: looks the same as good form`);
    }
  }
  return problems;
}
