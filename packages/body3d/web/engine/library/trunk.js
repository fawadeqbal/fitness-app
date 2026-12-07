// Core: planks, crunches, leg raises, rotations and anti-rotation.
import { motion, CYCLE, CYCLE4, HOLD, BACK, HIPS, plank, supine, allFours, torso, temples } from './patterns.js';

const mat = [['mat', -0.95, 0.95]];
/** On all fours: palms flat on the mat under the shoulders, fingers forward (room frame). */
const floorHands = { hOut: 0.17, hUp: 0.01, hFwd: 0.59, fPitch: 90, palm: 0 };
const onBack = { anchor: BACK, view: 'side', framing: [0, 0.3, -0.14], zoom: 1.1, kit: mat };
const kneesUp = { thigh: -135, shin: -40, foot: 0 };
const tabletop = { thigh: -180, shin: -90, foot: -60 };
const extended = { thigh: -104, shin: -104, foot: -80 };
/** The top of a crunch: the shoulder blades curl off the mat while the lower back stays down. */
const crunchTop = { spine: -87, chest: -60, head: -46 };
const PULL_BAR_Y = 2.25;
/** Kneeling tall: hips over the knees, shins along the floor. */
const kneeling = { thigh: -6, shin: 90, foot: 160 };
/** Rope ends held beside the head. */
const ropeByHead = { hOut: -0.08, hUp: 0.1, hFwd: 0.14, fPitch: 170, palm: 90 };

export const TRUNK = [
  motion('plank', {
    repSeconds: 6, timeline: HOLD, anchor: { point: 'toes', at: [0, 0.02, -0.72] }, framing: [0, 0.35, 0.05], view: 'side', armGrip: 'fist', kit: mat,
    poses: {
      start: { d: 0.6, ...plank(78), uarm: -2, farm: -88 },
      end: { d: 1, ...plank(80), uarm: 0, farm: -90 },
      hold: { d: 1, ...plank(79), uarm: 0, farm: -90 },
    },
    mistakes: [
      { id: 'sag', view: 'side', whole: true, delta: { thigh: 8, shin: 6, foot: 4, pelvis: -10, spine: -16, chest: -14, head: -10 } },
      { id: 'pike', view: 'side', whole: true, delta: { thigh: -12, shin: -10, foot: -8, pelvis: 10, spine: 10, chest: 10, head: 8 } },
    ],
  }),
  motion('side-plank', {
    repSeconds: 6, timeline: HOLD, anchor: { point: 'heels', at: [0.07, 0.2, -0.74] }, view: 'side', framing: [0, 0.4, 0.12], armGrip: 'fist', kit: mat,
    poses: {
      start: { d: 0.6, turn: 90, roll: 72, armOutR: 72, farmR: -90, armOutL: 20, uarmL: -4, farmL: -10 },
      end: { d: 1, turn: 90, roll: 77, armOutR: 77, farmR: -90, armOutL: 120, uarmL: 0, farmL: 0 },
      hold: { d: 1, turn: 90, roll: 76, armOutR: 76, farmR: -90, armOutL: 118, uarmL: 0, farmL: 0 },
    },
  }),
  // Dead bug: start with both arms up and knees over hips (tabletop). Lower one arm overhead and the
  // opposite leg long, both hovering, then return to the start before switching. Arms pointing
  // up are 180 (not -180), so they swing over the head and never through the floor.
  motion('dead-bug', {
    ...onBack, repSeconds: 4.4, timeline: CYCLE4,
    poses: {
      mid: { d: 0.4, ...supine(), uarm: 180, farm: 180, thigh: -180, shin: -90, foot: -60 },
      a: { d: 1, ...supine(), uarmL: 100, farmL: 100, uarmR: 180, farmR: 180, thighL: -180, shinL: -90, footL: -60, thighR: -100, shinR: -100, footR: -80 },
      b: { d: 1, ...supine(), uarmR: 100, farmR: 100, uarmL: 180, farmL: 180, thighR: -180, shinR: -90, footR: -60, thighL: -100, shinL: -100, footL: -80 },
    },
  }),
  // Bird dog: reach one arm and the opposite leg long, come back to all fours, then switch.
  // Bird dog: from all fours, reach one arm forward at shoulder height (thumb up) and the opposite
  // leg straight back at hip height, back flat, then return both to the floor and switch sides.
  // Hands are placed in the room so the support hand stays flat under its shoulder.
  motion('bird-dog', {
    repSeconds: 5, timeline: CYCLE4, anchor: { point: 'hips', at: [0, 0.5, 0] }, view: 'side', framing: [0, 0.45, 0.1], kit: mat,
    hands: 'both', frame: 'room', grip: 'flat',
    poses: {
      mid: { d: 0.3, ...allFours(), ...floorHands },
      a: { d: 1, ...allFours(), ...floorHands, hOutL: 0.13, hUpL: 0.56, hFwdL: 1.08, palmL: 90, thighR: 90, shinR: 90, footR: 170 },
      b: { d: 1, ...allFours(), ...floorHands, hOutR: 0.13, hUpR: 0.56, hFwdR: 1.08, palmR: 90, thighL: 90, shinL: 90, footL: 170 },
    },
  }),
  motion('hollow-hold', {
    ...onBack, repSeconds: 6, timeline: HOLD,
    poses: {
      start: { d: 0.5, ...supine(), ...kneesUp, uarm: -150, farm: -150 },
      end: { d: 1, ...supine({ spine: -82, chest: -68, head: -56 }), ...extended, uarm: 100, farm: 100 },
      hold: { d: 1, ...supine({ spine: -80, chest: -66, head: -54 }), ...extended, uarm: 102, farm: 102 },
    },
  }),
  motion('crunch', {
    ...onBack, repSeconds: 3, hands: 'both', grip: 'soft', elbows: 'out',
    poses: {
      start: { d: 0, ...supine(), ...kneesUp, ...temples() },
      end: { d: 1, ...supine(crunchTop), ...kneesUp, ...temples() },
    },
  }),
  motion('cable-crunch', {
    repSeconds: 3.2, view: 'side', anchor: { point: 'knees', at: [0, 0.07, 0] }, framing: [0, 0.8, 0.3], kit: [...mat, ['cableTower', 0, 2.05, 0.75]],
    hands: 'both', load: 'ropeGrip', grip: 'hook', elbows: 'forward', links: [['cable', [0, 2.05, 0.75], 'hands']],
    poses: {
      start: { d: 0, ...kneeling, ...torso(22), ...ropeByHead },
      end: { d: 1, ...kneeling, pelvis: 16, spine: 62, chest: 100, head: 108, ...ropeByHead },
    },
  }),
  motion('bicycle-crunch', {
    ...onBack, repSeconds: 2.4, timeline: CYCLE, hands: 'both', grip: 'soft', elbows: 'out',
    poses: {
      a: { d: 1, ...supine(crunchTop), twist: 28, thighL: -168, shinL: -86, footL: -60, ...{ thighR: -110, shinR: -110, footR: -80 }, ...temples() },
      b: { d: 1, ...supine(crunchTop), twist: -28, thighR: -168, shinR: -86, footR: -60, ...{ thighL: -110, shinL: -110, footL: -80 }, ...temples() },
    },
  }),
  motion('hanging-leg-raise', {
    repSeconds: 3.6, view: 'three', anchor: { point: 'hips', at: [0, 1.16, 0] }, hands: 'both', frame: 'room', framing: [0, 1.3, 0.1], kit: [['bar', PULL_BAR_Y, 0.04]],
    poses: {
      start: { d: 0, thigh: 4, shin: 4, foot: 20, hOut: 0.3, hUp: PULL_BAR_Y, hFwd: 0.04, fPitch: 180, palm: 0 },
      end: { d: 1, pelvis: -16, thigh: -96, shin: -92, foot: -70, hOut: 0.3, hUp: PULL_BAR_Y, hFwd: 0.04, fPitch: 180, palm: 0 },
    },
  }),
  motion('lying-leg-raise', {
    ...onBack, repSeconds: 3.4,
    poses: { start: { d: 0.4, ...supine(), ...extended }, end: { d: 1, ...supine(), thigh: -176, shin: -176, foot: -150 } },
  }),
  motion('ab-wheel', {
    repSeconds: 4, view: 'side', anchor: { point: 'knees', at: [0.074, 0.05, -0.1] }, framing: [0, 0.35, 0.42], zoom: 1.2, kit: mat,
    links: [
      ['wheel', ['floor', ['off', ['mix', 'wristL', 'wristR', 0.5], [0.035, 0, 0.05]], 0.11], ['floor', ['off', ['mix', 'wristL', 'wristR', 0.5], [-0.035, 0, 0.05]], 0.11]],
      ['lever', ['off', 'wristL', [0, -0.02, 0.05]], ['off', 'wristR', [0, -0.02, 0.05]]],
    ],
    poses: {
      start: { d: 0.2, thigh: 14, shin: 90, foot: 160, ...torso(70), uarm: -12, farm: -12 },
      end: { d: 1, thigh: 66, shin: 90, foot: 160, pelvis: 70, spine: 76, chest: 80, head: 70, uarm: -76, farm: -76 },
    },
  }),
  motion('russian-twist', {
    repSeconds: 2.4, timeline: CYCLE, anchor: { point: 'seat', at: [0, 0.1, 0] }, framing: [0, 0.45, 0.2], view: 'three', kit: mat, hands: 'both', load: 'kettlebell',
    poses: {
      a: { d: 1, ...torso(-40), thigh: -130, shin: -60, foot: -80, twist: 40, hOut: -0.12, hUp: -0.32, hFwd: 0.3, fPitch: 90, palm: 90 },
      b: { d: 1, ...torso(-40), thigh: -130, shin: -60, foot: -80, twist: -40, hOut: -0.12, hUp: -0.32, hFwd: 0.3, fPitch: 90, palm: 90 },
    },
  }),
  motion('pallof-press', {
    repSeconds: 3.4, hands: 'both', view: 'front', anchor: HIPS, load: 'ropeGrip',
    kit: [['anchorPost', -1.1, 1.15, 0.35]], links: [['band', [-1.06, 1.15, 0.35], 'hands']],
    poses: {
      start: { d: 0.4, thigh: -16, shin: 10, lift: -0.02, hOut: -0.12, hUp: -0.2, hFwd: 0.14, fPitch: 120, palm: 90 },
      end: { d: 1, thigh: -16, shin: 10, lift: -0.02, hOut: -0.14, hUp: -0.12, hFwd: 0.6, fPitch: 90, palm: 90 },
    },
  }),
  motion('cable-woodchop', {
    repSeconds: 3, hands: 'both', view: 'three', anchor: HIPS, load: 'ropeGrip', framing: [0, 1.1, 0],
    kit: [['cableTower', -0.95, 2.05, 0.35]], links: [['cable', [-0.95, 2.05, 0.35], 'hands']],
    poses: {
      start: { d: 0.2, twist: 44, turn: 10, hOut: -0.14, hUp: 0.28, hFwd: 0.42, fPitch: 140, palm: 90, hipOutL: 12, hipOutR: 12 },
      end: { d: 1, twist: -44, turn: -10, ...torso(18), thigh: -24, shin: 16, lift: -0.06, hOut: -0.14, hUp: -0.42, hFwd: 0.4, fPitch: 50, palm: 90, hipOutL: 12, hipOutR: 12 },
    },
  }),
];
