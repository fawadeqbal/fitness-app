// Squats, hinges, lunges and leg isolation moves.
import { motion, ARC, BURST, CYCLE, HOLD, STAND, HIPS, BACK, FRONT, torso, squatBottom, split, supine, prone, seated, sides, racked, temples } from './patterns.js';

const softKnees = { thigh: -24, shin: 14 };
const bridge = (lift) => ({ pelvis: -90 - 20 * lift, spine: -90 - 18 * lift, chest: -90 - 8 * lift, head: -86, thigh: -130 + 20 * lift, shin: -30 + 20 * lift, foot: 0, uarm: -90, farm: -90 });

export const LOWER = [
  motion('front-squat', {
    repSeconds: 4.2, hands: 'both', load: 'barbell', elbows: 'forward', grip: 'hook',
    poses: {
      start: { ...STAND, ...racked(180, { hOut: 0.14, hUp: 0.02, hFwd: 0.1 }) },
      end: { ...squatBottom(22), ...racked(180, { hOut: 0.14, hUp: 0.02, hFwd: 0.1 }) },
    },
  }),
  motion('hack-squat', {
    repSeconds: 4.2, hands: 'both', grip: 'power', view: 'side', kit: [['hackSquat', 4, 0.12]],
    links: [
      ['pad', ['off', ['mix', 'hipL', 'hipR', 0.5], [0, 0.05, -0.15]], ['off', ['mix', 'shoulderL', 'shoulderR', 0.5], [0, -0.05, -0.15]]],
      ['pad', ['off', 'shoulderL', [0.02, 0.07, 0.08]], ['off', 'shoulderL', [0.02, 0.07, -0.12]]],
      ['pad', ['off', 'shoulderR', [-0.02, 0.07, 0.08]], ['off', 'shoulderR', [-0.02, 0.07, -0.12]]],
    ],
    poses: {
      start: { ...STAND, ...torso(-8), ...sides(90, { hUp: -0.5, hFwd: 0.08 }) },
      end: { ...squatBottom(4), ...sides(90, { hUp: -0.5, hFwd: 0.08 }) },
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
  motion('deadlift', {
    repSeconds: 4.4, hands: 'both', load: 'barbell', frame: 'room', view: 'side',
    poses: {
      start: { d: 0, hOut: 0.24, hUp: 0.72, hFwd: 0.07, fPitch: 0, palm: 0 },
      end: { d: 1, thigh: -70, shin: 24, ...torso(58), hOut: 0.24, hUp: 0.24, hFwd: 0.07, fPitch: 0, palm: 0 },
    },
  }),
  motion('single-leg-rdl', {
    repSeconds: 4.4, hands: 'R', load: 'dumbbell', frame: 'world', view: 'side',
    poses: {
      start: { d: 0, thighL: -6, shinL: 6, thighR: -4, ...sides(0) },
      end: { d: 1, ...torso(78), thighL: -14, shinL: 10, thighR: 76, shinR: 78, footR: 100, ...sides(0, { hUp: -0.62, hFwd: 0.06 }) },
    },
  }),
  motion('kettlebell-swing', {
    repSeconds: 1.6, timeline: BURST, hands: 'both', load: 'kettlebell', frame: 'room', grip: 'hook', view: 'side',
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
      start: { d: 0, pelvis: -40, spine: -44, chest: -48, head: -40, thigh: -140, shin: -30, foot: 0, hOut: 0.3, hUp: -0.5, hFwd: 0.16, fPitch: 90, palm: 0 },
      end: { d: 1, pelvis: -94, spine: -94, chest: -90, head: -60, thigh: -96, shin: -2, foot: 0, hOut: 0.3, hUp: -0.5, hFwd: 0.16, fPitch: 90, palm: 0 },
    },
  }),
  motion('good-morning', {
    repSeconds: 4.2, hands: 'both', load: 'barbell', view: 'side',
    poses: {
      start: { d: 0, hOut: 0.34, hUp: 0.06, hFwd: -0.12, fPitch: 150, palm: 180 },
      end: { d: 1, ...softKnees, ...torso(74), hOut: 0.34, hUp: 0.06, hFwd: -0.12, fPitch: 150, palm: 180 },
    },
  }),
  motion('back-extension', {
    repSeconds: 3.4, view: 'side', anchor: { point: 'front', at: [0, 0.92, 0] }, framing: [0, 0.7, 0.2], kit: [['hyperBench', [0.86, 0.04], [0.68, -0.8]]],
    poses: {
      start: { d: 0.2, pelvis: 150, spine: 162, chest: 168, head: 170, thigh: 70, shin: 66, foot: 160, uarm: 175, farm: 175 },
      end: { d: 1, pelvis: 92, spine: 88, chest: 84, head: 74, thigh: 70, shin: 66, foot: 160, uarm: 160, farm: 20 },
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
    repSeconds: 4.2, hands: 'both', load: 'dumbbells', frame: 'world', view: 'side', kit: [['box', 0.45, -0.72]],
    anchor: { point: 'toes', at: [0.094, 0.02, 0.15] },
    poses: {
      start: { d: 0, ...torso(6), thighL: -28, shinL: 6, thighR: 34, shinR: 104, footR: 150, ...sides(90) },
      end: { d: 1, ...torso(12), thighL: -88, shinL: 16, thighR: 8, shinR: 118, footR: 160, ...sides(90) },
    },
  }),
  motion('step-up', {
    repSeconds: 3.6, view: 'side', anchor: { point: 'toes', at: [0.094, 0.47, 0.3] }, kit: [['box', 0.45, 0.2]],
    poses: {
      start: { d: 0.3, ...torso(14), thighL: -78, shinL: 10, thighR: 14, shinR: 22, footR: 30, uarm: -10, farm: -20 },
      end: { d: 1, thighL: 0, shinL: 0, thighR: -86, shinR: 2, uarmL: 20, farmL: -60, uarmR: -30, farmR: -90 },
    },
  }),
  motion('lateral-lunge', {
    repSeconds: 3.8, anchor: HIPS, view: 'front',
    poses: {
      start: { d: 0, hipOutL: 18, hipOutR: 18, uarm: -6, farm: -10 },
      end: { d: 1, ...torso(32), hipOutL: 26, thighL: -74, shinL: 22, hipOutR: 32, uarm: -60, farm: -80, lift: -0.3, side: 0.18 },
    },
  }),
  motion('calf-raise', {
    repSeconds: 2.6, view: 'side',
    poses: { start: { ...STAND }, end: { d: 1, foot: 48, uarm: -6, farm: -10 } },
  }),
  motion('seated-calf-raise', {
    repSeconds: 2.6, view: 'side', kit: [['machineSeat', 0.42, -0.2, 0]],
    links: [
      ['roller', ['off', ['mix', 'hipL', 'kneeL', 0.85], [0.12, 0.1, 0]], ['off', ['mix', 'hipR', 'kneeR', 0.85], [-0.12, 0.1, 0]]],
      ['lever', ['off', ['mix', 'hipL', 'kneeL', 0.85], [0.2, 0.1, 0]], ['floor', ['off', 'kneeL', [0.2, 0, 0.1]], 0.05]],
    ],
    poses: {
      start: { d: 0, ...seated(), uarm: -30, farm: -70 },
      end: { d: 1, ...seated({ foot: 40 }), uarm: -30, farm: -70 },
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
