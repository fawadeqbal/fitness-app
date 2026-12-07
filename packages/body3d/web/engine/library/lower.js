// Squats, hinges, lunges and leg isolation moves.
import { motion, ARC, BURST, CYCLE, HOLD, STAND, HIPS, BACK, FRONT, torso, squatBottom, split, supine, prone, seated, sides, racked, temples, atChest } from './patterns.js';

const softKnees = { thigh: -24, shin: 14 };
/** Bar on the front of the shoulders, fingers under it and palms up (front squat). */
const frontRack = { hOut: 0.14, hUp: 0.06, hFwd: 0.09, fPitch: -45, palm: 0 };
/** Back flat on a reclined pad (hack squat). */
const sled = { pelvis: -41, spine: -41, chest: -41, head: -30 };
const bridge = (lift) => ({ pelvis: -90 - 20 * lift, spine: -90 - 18 * lift, chest: -90 - 8 * lift, head: -86, thigh: -130 + 20 * lift, shin: -30 + 20 * lift, foot: 0, uarm: -90, farm: -90 });

export const LOWER = [
  // Front rack: the bar rests on the front of the shoulders with the fingers draped under it, palms
  // up, so the wrists sit high and the elbows point forward instead of dropping towards the floor.
  motion('front-squat', {
    repSeconds: 4.2, hands: 'both', load: 'barbell', elbows: 'forward', grip: 'hook',
    poses: {
      start: { ...STAND, ...frontRack },
      end: { ...squatBottom(22), ...frontRack },
    },
  }),
  // Hack squat: back flat on a pad reclined about 40 degrees, shoulders under the shoulder pads and
  // feet on an angled plate in front. The hips ride down the sled line until the knees pass 90
  // degrees, the knees travel forward over the feet, and the back never leaves the pad.
  motion('hack-squat', {
    repSeconds: 4.2, view: 'side', anchor: { point: 'toes', at: [0.094, 0.3, 0.4] }, framing: [0, 0.75, -0.25],
    hands: 'both', grip: 'power', elbows: 'down', kit: [['hackSquat', 40, 0.05, 0.226, 0.351, 30]],
    links: [
      ['pad', ['off', ['mix', 'hipL', 'hipR', 0.5], [0, -0.085, -0.094]], ['off', ['mix', 'shoulderL', 'shoulderR', 0.5], [0, -0.085, -0.094]]],
      ['pad', ['off', 'shoulderL', [0.02, -0.015, -0.121]], ['off', 'shoulderL', [0.02, 0.106, 0.012]]],
      ['pad', ['off', 'shoulderR', [-0.02, -0.015, -0.121]], ['off', 'shoulderR', [-0.02, 0.106, 0.012]]],
      ['lever', ['off', 'L', [0, -0.045, -0.05]], ['off', 'L', [0, 0.045, 0.05]]],
      ['lever', ['off', 'R', [0, -0.045, -0.05]], ['off', 'R', [0, 0.045, 0.05]]],
    ],
    poses: {
      start: { d: 0, ...sled, thigh: -62.7, shin: -50.7, foot: -30, ...sides(90, { hOut: 0.1, hUp: -0.02, hFwd: 0.16 }) },
      end: { d: 1, ...sled, thigh: -118, shin: -6, foot: -30, ...sides(90, { hOut: 0.1, hUp: -0.02, hFwd: 0.16 }) },
    },
  }),
  motion('wall-sit', {
    repSeconds: 6, timeline: HOLD, view: 'side', anchor: { point: 'toes', at: [0.094, 0.02, 0.35] }, kit: [['wall', -0.3]],
    poses: {
      start: { d: 0.6, thigh: -70, shin: 5, uarm: -4, farm: -6 },
      end: { d: 1, thigh: -90, shin: 2, uarm: -4, farm: -6 },
      hold: { d: 1, thigh: -88, shin: 2, uarm: -4, farm: -6 },
    },
  }),
  // Deadlift: each rep starts from the floor, bar over the midfoot, and stands up with the bar
  // close; it pauses at lockout, then returns to the floor.
  motion('deadlift', {
    repSeconds: 4.4, hands: 'both', load: 'barbell', frame: 'room', view: 'three',
    poses: {
      start: { d: 1, thigh: -70, shin: 24, ...torso(58), hOut: 0.24, hUp: 0.24, hFwd: 0.07, fPitch: 0, palm: 0 },
      end: { d: 0.2, hOut: 0.24, hUp: 0.72, hFwd: 0.07, fPitch: 0, palm: 0 },
    },
    // Off the floor the knees straighten first and the back angle holds until the bar passes
    // the knees; then the hips drive through. A straight blend would push the knees into the bar.
    arcs: [{ from: 0.12, delta: { shin: -10, pelvis: 10, spine: 12, chest: 14, head: 7 } }],
    mistakes: [
      { id: 'round', view: 'side', delta: { pelvis: -16, spine: 14, chest: 32, head: 16 } },
      { id: 'hips', view: 'side', delta: { thigh: 22, shin: -12, pelvis: 14, spine: 14, chest: 14, head: 8 } },
      { id: 'drift', view: 'side', delta: { hFwd: 0.14 } },
    ],
  }),
  motion('single-leg-rdl', {
    repSeconds: 4.4, hands: 'R', load: 'dumbbell', frame: 'world', view: 'side',
    poses: {
      start: { d: 0, thighL: -6, shinL: 6, thighR: -4, ...sides(0) },
      end: { d: 1, ...torso(78), thighL: -14, shinL: 10, thighR: 76, shinR: 78, footR: 100, ...sides(0, { hUp: -0.62, hFwd: 0.06 }) },
    },
  }),
  motion('kettlebell-swing', {
    repSeconds: 1.6, timeline: BURST, hands: 'both', load: 'kettlebell', loadAlongArms: true, frame: 'room', grip: 'hook', view: 'side',
    poses: {
      start: { d: 0.2, hOut: 0.03, hUp: 0.72, hFwd: 0.14, fPitch: 0, palm: 0 },
      load: { d: 1, thigh: -32, shin: 18, ...torso(62), hOut: 0.03, hUp: 0.5, hFwd: -0.12, fPitch: -30, palm: 0 },
      end: { d: 0.6, ...torso(-4), hOut: 0.03, hUp: 1.28, hFwd: 0.58, fPitch: 80, palm: 0 },
    },
  }),
  motion('glute-bridge', {
    repSeconds: 3.2, view: 'side', anchor: { point: 'heels', at: [0, 0.02, 0.4] }, framing: [0, 0.3, 0.1], kit: [['mat', -0.9, 0.7]],
    poses: { start: { d: 0, ...bridge(0) }, end: { d: 1, ...bridge(1) } },
  }),
  motion('hip-thrust', {
    repSeconds: 3.4, view: 'side', anchor: { point: 'heels', at: [0, 0.02, 0.42] }, framing: [0, 0.45, -0.1],
    hands: 'both', load: 'barbell', kit: [['bench', 0.42, -0.8, -0.2]],
    poses: {
      // Bottom: hips a hand above the floor, so the plates rest on it with the bar still in the hip crease.
      start: { d: 0, pelvis: -66, spine: -68, chest: -70, head: -50, thigh: -125, shin: -25, foot: 0, hOut: 0.3, hUp: -0.5, hFwd: 0.16, fPitch: 90, palm: 0 },
      end: { d: 1, pelvis: -94, spine: -94, chest: -90, head: -60, thigh: -96, shin: -2, foot: 0, hOut: 0.3, hUp: -0.5, hFwd: 0.16, fPitch: 90, palm: 0 },
    },
  }),
  motion('good-morning', {
    repSeconds: 4.2, hands: 'both', load: 'barbell', view: 'three',
    poses: {
      start: { d: 0, hOut: 0.34, hUp: 0.06, hFwd: -0.12, fPitch: 150, palm: 180 },
      end: { d: 1, ...softKnees, ...torso(74), hOut: 0.34, hUp: 0.06, hFwd: -0.12, fPitch: 150, palm: 180 },
    },
  }),
  // 45-degree back extension: legs locked at 45 degrees, arms crossed on the chest. Hinge down
  // until the torso hangs, then rise only until the body is one straight line with the legs.
  motion('back-extension', {
    repSeconds: 3.4, view: 'side', anchor: { point: 'front', at: [0, 0.92, 0] }, framing: [0, 0.7, -0.1], kit: [['hyperBench', [0.86, 0.04], [0.42, -0.74]]],
    hands: 'both', grip: 'flat', elbows: 'down',
    poses: {
      start: { d: 0.2, pelvis: 150, spine: 158, chest: 164, head: 166, thigh: 45, shin: 45, foot: 135, ...atChest(90, { hOut: -0.14, hFwd: 0.14 }) },
      end: { d: 1, pelvis: 45, spine: 45, chest: 45, head: 40, thigh: 45, shin: 45, foot: 135, ...atChest(90, { hOut: -0.14, hFwd: 0.14 }) },
    },
  }),
  motion('superman', {
    repSeconds: 3.2, view: 'side', anchor: FRONT, framing: [0, 0.25, 0], kit: [['mat', -1, 1]],
    poses: {
      start: { d: 0, ...prone({ uarm: -88, farm: -88 }) },
      end: { d: 1, ...prone({ spine: 82, chest: 70, head: 60, thigh: 100, shin: 100, foot: 175, uarm: -112, farm: -112 }) },
    },
  }),
  motion('nordic-curl', {
    repSeconds: 4.4, view: 'side', anchor: { point: 'knees', at: [0.074, 0.05, 0] }, framing: [0, 0.5, 0.3], kit: [['mat', -0.8, 1]],
    poses: {
      start: { d: 0.2, thigh: 0, shin: 90, foot: 160, uarm: -30, farm: -70 },
      end: { d: 1, pelvis: 62, spine: 64, chest: 66, head: 60, thigh: 62, shin: 90, foot: 160, uarm: -40, farm: -100 },
    },
  }),
  motion('reverse-lunge', {
    repSeconds: 3.8, view: 'side',
    poses: { start: { ...STAND }, end: { d: 1, ...torso(8), ...split('L'), uarm: -6, farm: -10 } },
    // UI-PRMD's incorrect lunges: the trunk tips forward, or the front knee caves in.
    mistakes: [
      { id: 'lean', view: 'side', delta: { pelvis: 18, spine: 22, chest: 26, head: 12 } },
      { id: 'valgus', view: 'front', delta: { valgusL: 14 } },
    ],
  }),
  motion('walking-lunge', {
    repSeconds: 4.4, timeline: [{ t: 0, pose: 'stand' }, { t: 0.25, pose: 'a' }, { t: 0.5, pose: 'stand' }, { t: 0.75, pose: 'b' }, { t: 1, pose: 'stand' }],
    anchor: HIPS, hands: 'both', load: 'dumbbells', frame: 'world', view: 'side',
    poses: {
      stand: { d: 0.1, ...sides(90) },
      a: { d: 1, ...torso(6), ...split('L'), lift: -0.37, ...sides(90) },
      b: { d: 1, ...torso(6), ...split('R'), lift: -0.37, ...sides(90) },
    },
  }),
  motion('bulgarian-split-squat', {
    repSeconds: 4.2, hands: 'both', load: 'dumbbells', frame: 'world', view: 'side', kit: [['bench', 0.42, -1.6, -0.52]],
    anchor: { point: 'toes', at: [0.094, 0.02, 0.15] },
    // The rear instep stays on the bench (ankle about 0.48 m up, 0.68 m behind) as the hips drop.
    poses: {
      start: { d: 0, ...torso(6), thighL: -28, shinL: 6, thighR: 31, shinR: 94, footR: 160, ...sides(90) },
      end: { d: 1, ...torso(12), thighL: -88, shinL: 16, thighR: 41, shinR: 162, footR: 160, ...sides(90) },
    },
  }),
  // Step-up: lead foot flat on a knee-height box, the other on the floor. Push through the lead foot
  // to stand tall on top, the trailing foot lifting behind the box and landing beside it; step down
  // the same way, trailing foot first.
  motion('step-up', {
    repSeconds: 4, timeline: ARC, view: 'side', anchor: { point: 'toes', at: [0.094, 0.47, 0.3] }, kit: [['box', 0.45, 0.2]],
    poses: {
      start: { d: 0.4, pelvis: 8, spine: 10, chest: 11, head: 5, thighL: -96, shinL: 22, footL: 0, thighR: 6, shinR: 10, footR: 12, uarm: -6, farm: -10 },
      mid: { d: 1, pelvis: 4, spine: 5, chest: 6, head: 3, thighL: -35, shinL: 6, footL: 0, thighR: -25, shinR: 90, footR: 60, uarm: -6, farm: -10 },
      end: { d: 0.3, uarm: -6, farm: -10 },
    },
  }),
  motion('lateral-lunge', {
    repSeconds: 3.8, anchor: HIPS, view: 'front',
    poses: {
      start: { d: 0, hipOutL: 18, hipOutR: 18, uarm: -6, farm: -10 },
      end: { d: 1, ...torso(32), hipOutL: 26, thighL: -74, shinL: 22, hipOutR: 32, uarm: -60, farm: -80, lift: -0.3, side: 0.18 },
    },
  }),
  // Standing calf raise on the edge of a step: balls of the feet on the edge, heels dropping below it
  // for the stretch, then rising as high as they go.
  motion('calf-raise', {
    repSeconds: 2.8, view: 'side', anchor: { point: 'toes', at: [0.094, 0.14, 0.1] }, kit: [['box', 0.12, 0.3]],
    poses: { start: { ...STAND, foot: -16 }, end: { d: 1, foot: 44, uarm: -6, farm: -10 } },
  }),
  // Seated calf raise: sit on the seat with the pad on the lower thighs and the balls of the
  // feet on a step, heels hanging off. The heels drop for a stretch, then rise as high as they go;
  // the knees (and the pad) ride up as the ankles extend.
  motion('seated-calf-raise', {
    repSeconds: 2.8, view: 'side', anchor: { point: 'seat', at: [0, 0.52, 0] }, framing: [0, 0.6, 0.2],
    kit: [['machineSeat', 0.52, -0.22, 0], ['box', 0.19, 0.76]],
    links: [
      ['roller', ['off', ['mix', 'hipL', 'kneeL', 0.85], [0.12, 0.1, 0]], ['off', ['mix', 'hipR', 'kneeR', 0.85], [-0.12, 0.1, 0]]],
      ['lever', ['off', ['mix', 'hipL', 'kneeL', 0.85], [0.2, 0.1, 0]], ['floor', ['off', 'kneeL', [0.2, 0, 0.1]], 0.05]],
    ],
    poses: {
      start: { d: 0, ...seated({ foot: -16 }), uarm: -14, farm: -40 },
      end: { d: 1, ...seated({ thigh: -100, shin: -2, foot: 26 }), uarm: -18, farm: -44 },
    },
  }),
  motion('leg-extension', {
    repSeconds: 3.2, view: 'side', anchor: { point: 'seat', at: [0, 0.5, 0] }, kit: [['machineSeat', 0.5, -0.2, 8]],
    links: [
      ['pad', ['off', ['mix', 'kneeL', 'ankleL', 0.85], [0.1, 0.045, 0.045]], ['off', ['mix', 'kneeR', 'ankleR', 0.85], [-0.1, 0.045, 0.045]]],
      ['lever', ['off', 'kneeL', [0.2, 0, 0]], ['off', ['mix', 'kneeL', 'ankleL', 0.85], [0.2, 0.045, 0.045]]],
    ],
    poses: {
      start: { d: 0, ...torso(-8), ...seated({ shin: 10 }), uarm: 10, farm: -10 },
      end: { d: 1, ...torso(-8), ...seated({ shin: -88, foot: -30 }), uarm: 10, farm: -10 },
    },
  }),
  motion('leg-curl', {
    repSeconds: 3.2, view: 'side', anchor: { point: 'front', at: [0, 0.56, 0] }, framing: [0, 0.6, 0], kit: [['bench', 0.5, -0.35, 0.9]],
    links: [
      ['pad', ['off', ['mix', 'kneeL', 'ankleL', 0.85], [0.1, 0.045, -0.03]], ['off', ['mix', 'kneeR', 'ankleR', 0.85], [-0.1, 0.045, -0.03]]],
      ['lever', ['off', 'kneeL', [0.2, 0, 0]], ['off', ['mix', 'kneeL', 'ankleL', 0.85], [0.2, 0.045, -0.03]]],
    ],
    poses: {
      start: { d: 0, ...prone({ uarm: 0, farm: 0 }) },
      end: { d: 1, ...prone({ uarm: 0, farm: 0, shin: 175, foot: 220 }) },
    },
  }),
  motion('banded-lateral-walk', {
    repSeconds: 1.6, timeline: CYCLE, anchor: HIPS, view: 'front',
    links: [['band', ['mix', 'hipL', 'kneeL', 0.8], ['mix', 'hipR', 'kneeR', 0.8]]],
    poses: {
      a: { d: 0.8, ...torso(20), thigh: -40, shin: 22, hipOutL: 16, hipOutR: 5, lift: -0.08, side: 0.05, uarm: -30, farm: -70 },
      b: { d: 0.8, ...torso(20), thigh: -40, shin: 22, hipOutL: 5, hipOutR: 16, lift: -0.08, side: -0.05, uarm: -30, farm: -70 },
    },
  }),
  motion('hip-abduction', {
    repSeconds: 3, view: 'three', anchor: { point: 'seat', at: [0, 0.5, 0] }, kit: [['machineSeat', 0.5, -0.27, 8]],
    links: ['L', 'R'].map((s) => ['pad', ['off', 'knee' + s, [(s === 'L' ? 1 : -1) * 0.08, -0.12, 0]], ['off', 'knee' + s, [(s === 'L' ? 1 : -1) * 0.08, 0.08, 0]]]),
    poses: {
      start: { d: 0, ...seated(), uarm: 10, farm: -10 },
      end: { d: 1, ...seated(), hipOut: 30, uarm: 10, farm: -10 },
    },
  }),
];

// Patterns kept for moves that reuse them elsewhere.
void ARC; void BACK; void supine; void temples;
