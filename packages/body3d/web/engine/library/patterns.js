// Building blocks for library motions: shared timelines, body positions and hand positions,
// so each move in the library is a few lines of numbers. Angles follow core.js; hand keys
// follow reach.js. Nothing here touches three.js.
import { STANDARD_TIMELINE } from '../core.js';

/** Fills in a motion's defaults. */
export function motion(id, def) {
  return {
    id,
    repSeconds: 3.6,
    anchor: { point: 'toes', at: null },
    framing: [0, 0.9, 0],
    // How far back the camera stands: 1 is the usual distance, more fits a long body in view.
    zoom: 1,
    view: 'three',
    timeline: STANDARD_TIMELINE,
    hands: null,
    frame: 'torso',
    grip: 'power',
    armGrip: 'soft',
    elbows: 'back',
    load: null,
    kit: [],
    ...def,
  };
}

const at = (t, pose) => ({ t, pose });

/** Lower, pause, return: the usual rep (core.js). */
export { STANDARD_TIMELINE as REP };
/** Through a middle position on the way out and back, so hands travel in an arc. */
export const ARC = [at(0, 'start'), at(0.1, 'start'), at(0.3, 'mid'), at(0.5, 'end'), at(0.6, 'end'), at(0.75, 'mid'), at(0.92, 'start'), at(1, 'start')];
/** Explosive up, controlled down: jumps, swings, throws. */
export const BURST = [at(0, 'start'), at(0.18, 'load'), at(0.38, 'end'), at(0.62, 'load'), at(0.8, 'start'), at(1, 'start')];
/** Left then right, for gaits and alternating moves. */
export const CYCLE = [at(0, 'a'), at(0.5, 'b'), at(1, 'a')];
/** Four beats: a, between, b, between. */
export const CYCLE4 = [at(0, 'a'), at(0.25, 'mid'), at(0.5, 'b'), at(0.75, 'mid'), at(1, 'a')];
/** Get into position, then hold it and breathe. */
export const HOLD = [at(0, 'start'), at(0.2, 'end'), at(0.55, 'hold'), at(0.85, 'end'), at(1, 'end')];
/** Out to one side, back, out to the other. */
export const SIDES = [at(0, 'start'), at(0.2, 'left'), at(0.35, 'left'), at(0.5, 'start'), at(0.7, 'right'), at(0.85, 'right'), at(1, 'start')];
/** A sequence of named poses, evenly spaced, that loops back to the first. */
export const FLOW = (...names) => [...names.map((n, i) => at(i / names.length, n)), at(1, names[0])];
/** Like FLOW, but at a steady speed with no pause at each pose: pedalling, a crank, a wheel. */
export const SPIN = (...names) => FLOW(...names).map((k) => ({ ...k, linear: true }));

// Bodies. `d` is effort: 0 at rest, 1 at the hardest point.
export const STAND = { d: 0, uarm: -6, farm: -10 };
/** Upright, arms hanging; `lean` tips the whole torso forward (degrees). */
export const torso = (lean, extra = {}) => ({ pelvis: lean * 0.7, spine: lean * 0.9, chest: lean, head: lean * 0.5, ...extra });
/** A straight line from head to heels, `lean` degrees from vertical (90 = flat, face down). */
export const plank = (lean, extra = {}) => ({ pelvis: lean, spine: lean, chest: lean, head: lean - 6, thigh: lean, shin: lean, foot: lean + 8, ...extra });
/** Lying on the back, legs along the floor. */
export const supine = (extra = {}) => ({ pelvis: -90, spine: -90, chest: -90, head: -84, thigh: -90, shin: -90, foot: -70, uarm: -90, farm: -90, ...extra });
/** Lying face down. */
export const prone = (extra = {}) => ({ pelvis: 90, spine: 90, chest: 90, head: 80, thigh: 90, shin: 90, foot: 170, uarm: 90, farm: 90, ...extra });
/** On hands and knees. */
export const allFours = (extra = {}) => ({ pelvis: 90, spine: 90, chest: 88, head: 75, thigh: 0, shin: 90, foot: 160, uarm: 0, farm: 0, ...extra });
/** Sitting on the floor, legs out in front. */
export const longSit = (extra = {}) => ({ pelvis: -10, spine: -6, chest: -4, head: 0, thigh: -90, shin: -90, foot: -170, ...extra });
/** Sitting on a bench or box: thighs level, shins down. */
export const seated = (extra = {}) => ({ thigh: -90, shin: 0, foot: 0, ...extra });
/** Squatting, with `lean` degrees of torso lean at the bottom. */
export const squatBottom = (lean = 38, extra = {}) => ({ d: 1, shin: 32, thigh: -98, ...torso(lean), ...extra });
/** A split stance: `front` side forward. */
export const split = (front, depth = 1, extra = {}) => {
  const back = front === 'L' ? 'R' : 'L';
  return { [`thigh${front}`]: -20 - 70 * depth, [`shin${front}`]: 5 + 15 * depth, [`foot${front}`]: 0, [`thigh${back}`]: 20 + 5 * depth, [`shin${back}`]: 30 + 60 * depth, [`foot${back}`]: 60 + 30 * depth, ...extra };
};

// Hands, from the shoulder (reach.js).
/** Hanging at the sides: overhand (0), neutral (90) or underhand (180). */
export const sides = (palm = 90, extra = {}) => ({ hOut: 0.11, hUp: -0.6, hFwd: 0.04, fPitch: 0, palm, ...extra });
/** At the front of the shoulders, ready to press. */
export const racked = (palm = 0, extra = {}) => ({ hOut: 0.08, hUp: 0.04, hFwd: 0.14, fPitch: 170, palm, ...extra });
/** Locked out overhead. */
export const overhead = (palm = 0, extra = {}) => ({ hOut: 0.1, hUp: 0.6, hFwd: 0.02, fPitch: 180, palm, ...extra });
/** Straight out in front at shoulder height. */
export const reachForward = (palm = 0, extra = {}) => ({ hOut: 0.06, hUp: -0.02, hFwd: 0.62, fPitch: 90, palm, ...extra });
/** Held at the chest. */
export const atChest = (palm = 90, extra = {}) => ({ hOut: -0.06, hUp: -0.18, hFwd: 0.24, fPitch: 120, palm, ...extra });
/** Hands by the temples, elbows out (crunches, sit-ups). */
export const temples = (extra = {}) => ({ hOut: 0.02, hUp: 0.2, hFwd: 0.06, fPitch: 180, palm: 90, ...extra });
/** A standing body anchored at the hips, for moves done in place. */
export const HIPS = { point: 'hips', at: [0, 0.83, 0] };
/** Lying on the back with the pelvis on the floor. */
export const BACK = { point: 'back', at: [0, 0.03, 0] };
/** Lying face down with the front of the hips on the floor. */
export const FRONT = { point: 'front', at: [0, 0.03, 0] };
/** Guarding the chin, fists up. */
export const guard = (extra = {}) => ({ hOut: -0.02, hUp: 0.0, hFwd: 0.22, fPitch: 160, palm: 90, ...extra });
