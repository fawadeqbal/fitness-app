// Cardio, HIIT and jumps: gaits and explosive moves, done in place so the body stays in view.
import { motion, BURST, CYCLE, CYCLE4, FLOW, SPIN, STAND, HIPS, torso, plank, squatBottom, split, racked, overhead, guard } from './patterns.js';

/** One stride of a gait: `s` leg forward. `k` scales it (walk 0.5, run 1, sprint 1.3). */
const stride = (s, k) => {
  const o = s === 'L' ? 'R' : 'L';
  return {
    [`thigh${s}`]: -50 * k, [`shin${s}`]: 12 * k, [`foot${s}`]: -6 * k,
    [`thigh${o}`]: 24 * k, [`shin${o}`]: 80 * k, [`foot${o}`]: 40 * k,
    [`uarm${s}`]: 34 * k, [`farm${s}`]: -50 * k, [`uarm${o}`]: -36 * k, [`farm${o}`]: -110 * k,
  };
};
const gait = (id, k, repSeconds, extra = {}) =>
  motion(id, {
    repSeconds, timeline: CYCLE, anchor: HIPS, view: 'side', armGrip: k > 0.7 ? 'soft' : 'relaxed',
    poses: {
      a: { d: 0.5 + 0.3 * k, ...torso(6 * k), ...stride('L', k), lift: 0.03 * k - 0.02, ...(extra.a || {}) },
      b: { d: 0.5 + 0.3 * k, ...torso(6 * k), ...stride('R', k), lift: 0.03 * k - 0.02, ...(extra.b || {}) },
    },
    ...(extra.motion || {}),
  });
/** Hands on a bike's bars (room metres). */
const BARS = { hOut: 0.2, hUp: 1.06, hFwd: 0.58, fPitch: 90, palm: 0 };
/**
 * One turn of the cranks in eight steps from the top (12 o'clock) forwards: [thigh, shin, foot] for a
 * leg whose pedal is at that point, solved for the bike below. The other leg is half a turn behind.
 */
const PEDAL = [[-73, 45, 18], [-77, 23, 20], [-64, 7, 25], [-44, 0, 30], [-32, 7, 32], [-34, 29, 30], [-41, 51, 25], [-55, 59, 20]];
const pedal = (i) => {
  const [tL, sL, fL] = PEDAL[i], [tR, sR, fR] = PEDAL[(i + PEDAL.length / 2) % PEDAL.length];
  return { thighL: tL, shinL: sL, footL: fL, thighR: tR, shinR: sR, footR: fR };
};
/** Elliptical stride: `f` foot forward and low (k 1) or passing on the way up (k 0). */
const ellipse = (f, b, k) => ({
  [`thigh${f}`]: -10 - 18 * k, [`shin${f}`]: 26 - 18 * k, [`foot${f}`]: 0,
  [`thigh${b}`]: 4 + 12 * k, [`shin${b}`]: 18 + 10 * k, [`foot${b}`]: 14 + 14 * k,
});
/** Hands on the moving arms: `fwd` hand pushed forward, `back` pulled back; `f` 0.5 is halfway. */
const poles = (fwd, back, f = 1) => {
  const grip = { hOut: 0.16, hUp: -0.28, fPitch: 90, fYaw: -60, palm: 90 };
  return Object.fromEntries([...Object.entries(grip).flatMap(([k, v]) => [[k + fwd, v], [k + back, v]]),
    [`hFwd${fwd}`, 0.25 + 0.15 * f], [`hFwd${back}`, 0.25 - 0.13 * f]]);
};
/** Heel-to-toe: `f` heel just landed on the line in front of `b`'s toes, both legs drawn in to one line. */
const tandem = (f, b) => ({
  [`thigh${f}`]: -11, [`shin${f}`]: 0, [`foot${f}`]: -10, [`thigh${b}`]: 6, [`shin${b}`]: 14, [`foot${b}`]: 16,
  hipOut: -5.5, armOut: 40, uarm: -4, farm: -8,
});
/** Heel-to-toe, mid-stride: `s` swings past the straight standing leg `st`, just outside it. */
const tandemPass = (s, st) => ({
  [`thigh${st}`]: 0, [`shin${st}`]: 0, [`foot${st}`]: 0, [`hipOut${st}`]: -5.5,
  [`thigh${s}`]: -6, [`shin${s}`]: 26, [`foot${s}`]: 8, [`hipOut${s}`]: 1, armOut: 40, uarm: -4, farm: -8,
});
/**
 * Stair climbing with the hips at 0.99 m (stairMachine steps of 0.18 by 0.28): `f` foot flat on the
 * step at knee height, `b` foot pushing off the step below on its toes; arms swing opposite the legs.
 */
const climb = (f, b) => ({
  d: 0.8, ...torso(8), [`thigh${f}`]: -47, [`shin${f}`]: 41, [`foot${f}`]: 0, [`thigh${b}`]: -5, [`shin${b}`]: 37, [`foot${b}`]: 29,
  [`uarm${b}`]: -24, [`farm${b}`]: -80, [`uarm${f}`]: 26, [`farm${f}`]: -40,
});
/** Half a step later: `st` rides its step down, `s` drives its knee up past it to the next step. */
const climbPass = (st, s) => ({
  d: 0.8, ...torso(8), [`thigh${st}`]: -24, [`shin${st}`]: 41, [`foot${st}`]: 0, [`thigh${s}`]: -52, [`shin${s}`]: 64, [`foot${s}`]: 10,
  uarm: 0, farm: -60,
});
const PLANK_TOES = { point: 'toes', at: [0, 0.02, -0.72] };
/** A burpee: down to the squat, jump back through a tuck to the plank, jump in, then up. */
const BURPEE = [
  { t: 0, pose: 'stand' }, { t: 0.17, pose: 'squat' }, { t: 0.21, pose: 'tuck' }, { t: 0.26, pose: 'kick' }, { t: 0.31, pose: 'plank' },
  { t: 0.43, pose: 'plank' }, { t: 0.48, pose: 'kick' }, { t: 0.53, pose: 'tuck' }, { t: 0.57, pose: 'squat' }, { t: 0.66, pose: 'squat' },
  { t: 0.82, pose: 'jump' }, { t: 1, pose: 'stand' },
];
/** A burpee's squat: chest down over the knees so the hands reach the floor in front of the feet. */
const BURPEE_SQUAT = { thigh: -98, shin: 32, pelvis: 60, spine: 76, chest: 84, head: 60 };
/** Burpee hands in the room (metres): hanging, planted a little wider than the shoulders, overhead. */
const BURPEE_HANDS = {
  sides: { hOut: 0.22, hUp: 0.8, hFwd: 0.04, fPitch: 0, palm: 90 },
  floor: { hOut: 0.2, hUp: 0.02, hFwd: 0.3, fPitch: 90, palm: 0 },
  up: { hOut: 0.2, hUp: 2.12, hFwd: 0.08, fPitch: 180, palm: 90 },
};
const mat = [['mat', -0.95, 0.95]];
/** Box height (m) and the box jump's rep: a quick load and jump, a pause on top, a slow step down. */
const BOX_M = 0.45;
const BOX_JUMP = [
  { t: 0, pose: 'stand' }, { t: 0.14, pose: 'load' }, { t: 0.24, pose: 'fly' }, { t: 0.34, pose: 'land' }, { t: 0.46, pose: 'top' },
  { t: 0.58, pose: 'top' }, { t: 0.78, pose: 'step' }, { t: 1, pose: 'stand' },
];
const crouch = (extra = {}) => ({ d: 0.7, ...squatBottom(30), thigh: -78, shin: 26, uarm: 30, farm: 20, ...extra });
const airborne = (lift, extra = {}) => ({ d: 0.4, foot: 40, uarm: -150, farm: -160, lift, ...extra });

export const CONDITIONING = [
  gait('brisk-walk', 0.5, 1.1),
  gait('running', 1, 0.72),
  gait('sprint-intervals', 1.3, 0.56),
  // Incline walk: the treadmill deck tips up about 6 degrees (10 percent), so the body walks a little
  // higher and leans slightly into the hill from the ankles, arms swinging, hands off the rails.
  gait('incline-walk', 0.6, 1.2, {
    a: { ...torso(8), thighL: -36, footL: -10 },
    b: { ...torso(8), thighR: -36, footR: -10 },
    motion: { anchor: { point: 'hips', at: [0, 1.08, 0] }, framing: [0, 1.05, -0.1], kit: [['treadmill', 7]] },
  }),
  // Heel-to-toe walk: each heel lands right in front of the other foot's toes on one line, arms out
  // for balance, eyes ahead. The swinging foot passes just beside the standing one.
  motion('heel-to-toe-walk', {
    repSeconds: 2.4, timeline: FLOW('a', 'ma', 'b', 'mb'), anchor: HIPS, view: 'three', armGrip: 'relaxed',
    poses: {
      a: { ...tandem('L', 'R'), d: 0.4, lift: -0.012 },
      ma: { ...tandemPass('R', 'L'), d: 0.4, lift: -0.005 },
      b: { ...tandem('R', 'L'), d: 0.4, lift: -0.012 },
      mb: { ...tandemPass('L', 'R'), d: 0.4, lift: -0.005 },
    },
  }),
  // Stair climbing, in place on stairs that sink a step every stride (a stair machine): the whole front
  // foot lands on the next step and the body rises over it with an upright chest while the back foot
  // pushes off its toes, arms swinging opposite the legs. The steps keep a steady pace.
  motion('stair-climb', {
    repSeconds: 1.6, timeline: SPIN('a', 'ma', 'b', 'mb'), anchor: { point: 'hips', at: [0, 0.99, 0] }, view: 'side',
    framing: [0, 0.95, 0], kit: [['stairMachine']],
    poses: {
      a: climb('L', 'R'),
      ma: climbPass('L', 'R'),
      b: climb('R', 'L'),
      mb: climbPass('R', 'L'),
    },
  }),
  motion('high-knees', {
    repSeconds: 0.7, timeline: CYCLE, anchor: HIPS, view: 'side',
    poses: {
      a: { d: 0.9, thighL: -96, shinL: 0, footL: 30, footR: 30, uarmL: 30, farmL: -70, uarmR: -40, farmR: -120, lift: 0.03 },
      b: { d: 0.9, thighR: -96, shinR: 0, footR: 30, footL: 30, uarmR: 30, farmR: -70, uarmL: -40, farmL: -120, lift: 0.03 },
    },
  }),
  motion('jumping-jacks', {
    repSeconds: 1.0, framing: [0, 1.0, 0], timeline: CYCLE, anchor: HIPS, view: 'front',
    poses: {
      a: { d: 0.3, armOut: 8, farm: -6, uarm: -4, foot: 10 },
      b: { d: 0.9, armOut: 165, uarm: 0, farm: 0, hipOut: 14, foot: 20, lift: -0.02 },
    },
  }),
  motion('jump-rope', {
    repSeconds: 0.5, timeline: CYCLE, anchor: HIPS, hands: 'both', grip: 'power', view: 'front', load: 'handles',
    links: [['skip', 'L', 'R', { swing: 0.95 }]],
    poses: {
      a: { d: 0.6, foot: 24, shin: 6, thigh: -6, lift: 0.0, hOut: 0.2, hUp: -0.46, hFwd: 0.12, fPitch: 30, palm: 90 },
      b: { d: 0.8, foot: 36, lift: 0.06, hOut: 0.22, hUp: -0.42, hFwd: 0.06, fPitch: 50, palm: 90 },
    },
  }),
  // Cycling: sitting on the saddle, hands on the bars, the balls of the feet on the pedals going
  // round a 16.5 cm crank half a turn apart. The saddle height leaves the knee about 35 degrees
  // bent at the bottom of the stroke, and the toes point a little down all the way round.
  motion('cycling', {
    repSeconds: 1, timeline: SPIN('p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'), anchor: { point: 'hips', at: [0, 0.935, 0] }, hands: 'both', frame: 'room',
    view: 'side', framing: [0, 0.75, 0.2], kit: [['bike', 0.83, [0.33, 0.2], [1.06, 0.58]]],
    links: [
      ['lever', [0.11, 0.33, 0.2], ['mix', 'ankleL', 'toeL', 0.6]],
      ['lever', [-0.11, 0.33, 0.2], ['mix', 'ankleR', 'toeR', 0.6]],
    ],
    poses: Object.fromEntries(PEDAL.map((_, i) => [`p${i + 1}`, { d: 0.8, ...torso(40), ...pedal(i), ...BARS }])),
  }),
  motion('elliptical', {
    repSeconds: 1.4, timeline: FLOW('p1', 'p2', 'p3', 'p4'), anchor: { point: 'hips', at: [0, 1.2, 0] }, hands: 'both', load: 'handles',
    view: 'side', framing: [0, 0.95, 0.1], kit: [['elliptical']],
    links: [
      ['lever', [0.2, 0.7, 0.62], 'L'], ['lever', [-0.2, 0.7, 0.62], 'R'],
      ['lever', ['off', 'ankleL', [0, -0.08, 0.02]], [0.13, 0.36, -0.62]], ['lever', ['off', 'ankleR', [0, -0.08, 0.02]], [-0.13, 0.36, -0.62]],
    ],
    poses: {
      p1: { d: 0.7, ...torso(10), ...ellipse('L', 'R', 1), ...poles('R', 'L') },
      p2: { d: 0.7, ...torso(10), ...ellipse('L', 'R', 0), ...poles('R', 'L', 0.5) },
      p3: { d: 0.7, ...torso(10), ...ellipse('R', 'L', 1), ...poles('L', 'R') },
      p4: { d: 0.7, ...torso(10), ...ellipse('R', 'L', 0), ...poles('L', 'R', 0.5) },
    },
  }),
  motion('rowing', {
    repSeconds: 2.2, anchor: { point: 'heels', at: [0, 0.16, 0.62] }, hands: 'both', view: 'side', framing: [0, 0.6, 0.2],
    load: 'cableBar', kit: [['rower']],
    links: [
      ['cable', [0, 0.36, 0.9], 'hands'],
      ['pad', ['off', 'hipL', [0.04, -0.1, -0.03]], ['off', 'hipR', [-0.04, -0.1, -0.03]]],
    ],
    poses: {
      start: { d: 0.4, thigh: -150, shin: -30, foot: -20, ...torso(24), hOut: 0.12, hUp: -0.2, hFwd: 0.56, fPitch: 90, palm: 0 },
      end: { d: 1, thigh: -92, shin: -88, foot: -60, ...torso(-22), hOut: 0.14, hUp: -0.34, hFwd: 0.1, fPitch: 90, palm: 0 },
    },
  }),
  motion('shadow-boxing', {
    repSeconds: 1.2, timeline: CYCLE4, anchor: HIPS, hands: 'both', grip: 'fist', elbows: 'back', view: 'three',
    poses: {
      mid: { d: 0.5, thighL: -14, thighR: 10, shinR: 8, ...guard() },
      a: { d: 1, thighL: -14, thighR: 10, shinR: 8, twist: 18, ...guard(), hFwdL: 0.62, hUpL: 0.0, fPitchL: 90, palmL: 0 },
      b: { d: 1, thighL: -14, thighR: 10, shinR: 8, twist: -28, turn: -6, ...guard(), hFwdR: 0.64, hUpR: 0.0, fPitchR: 90, palmR: 0 },
    },
  }),
  motion('battle-ropes', {
    repSeconds: 0.6, timeline: CYCLE, anchor: HIPS, hands: 'both', view: 'three', load: 'handles',
    kit: [['anchorPost', 0, 0.12, 2.6]],
    links: [['rope', [0.08, 0.12, 2.55], 'L', { wave: 0.09 }], ['rope', [-0.08, 0.12, 2.55], 'R', { wave: 0.09 }]],
    poses: {
      a: { d: 1, ...torso(20), thigh: -40, shin: 22, lift: -0.08, hOut: 0.06, hFwd: 0.46, fPitch: 90, palm: 90, hUpL: -0.18, hUpR: -0.5 },
      b: { d: 1, ...torso(20), thigh: -40, shin: 22, lift: -0.08, hOut: 0.06, hFwd: 0.46, fPitch: 90, palm: 90, hUpL: -0.5, hUpR: -0.18 },
    },
  }),
  // Burpee: squat and plant the hands just in front of the feet, jump the feet back to a straight-arm
  // plank with the hands where they landed, jump the feet back in, then stand and jump, arms up.
  motion('burpee', {
    repSeconds: 3.6, timeline: BURPEE, anchor: { point: 'toes', at: null }, view: 'side', framing: [0, 0.75, 0],
    hands: 'both', frame: 'room', grip: 'flat',
    poses: {
      stand: { ...STAND, ...BURPEE_HANDS.sides },
      squat: { d: 0.6, ...BURPEE_SQUAT, ...BURPEE_HANDS.floor },
      // Mid-jump, knees tucked under the hips and the shoulders over the planted hands.
      tuck: { d: 1, pelvis: 80, spine: 85, chest: 88, head: 75, thigh: -30, shin: 100, foot: 140, shift: -0.59, lift: 0.1, ...BURPEE_HANDS.floor },
      kick: { d: 1, pelvis: 82, spine: 84, chest: 86, head: 74, thigh: 30, shin: 95, foot: 115, shift: -0.96, lift: 0.04, ...BURPEE_HANDS.floor },
      plank: { d: 1, ...plank(72), shift: -1.03, ...BURPEE_HANDS.floor },
      jump: { ...airborne(0.18), ...BURPEE_HANDS.up },
    },
  }),
  // Mountain climber: a high plank with straight arms, hands planted under the shoulders and hips
  // level at push-up height. One knee drives in under the chest with the foot hovering, returns, then
  // the other, so the support leg's toes stay on the floor and no knee touches down.
  motion('mountain-climber', {
    repSeconds: 1.2, timeline: CYCLE4, anchor: { point: 'hips', at: [0, 0.365, 0.04] }, view: 'side', framing: [0, 0.35, 0.05], kit: mat,
    hands: 'both', plant: true,
    poses: {
      a: { d: 1, ...plank(71), hOut: 0.08, hFwd: 0.04, thighL: -58, shinL: 88, footL: 125 },
      mid: { d: 0.6, ...plank(71), hOut: 0.08, hFwd: 0.04 },
      b: { d: 1, ...plank(71), hOut: 0.08, hFwd: 0.04, thighR: -58, shinR: 88, footR: 125 },
    },
  }),
  motion('plank-jack', {
    repSeconds: 1, timeline: CYCLE, anchor: { point: 'hips', at: [0, 0.365, 0.04] }, view: 'three', framing: [0, 0.35, 0.05], kit: mat,
    hands: 'both', plant: true,
    poses: {
      a: { d: 0.8, ...plank(71), hOut: 0.08, hFwd: 0.04 },
      b: { d: 1, ...plank(71), hOut: 0.08, hFwd: 0.04, hipOut: 16 },
    },
  }),
  motion('thruster', {
    repSeconds: 2.6, framing: [0, 1.05, 0], timeline: BURST, hands: 'both', load: 'dumbbells', elbows: 'out',
    poses: {
      start: { d: 0.3, ...racked(90, { hOut: 0.16 }) },
      load: { d: 1, ...squatBottom(24), ...racked(90, { hOut: 0.16 }) },
      end: { d: 0.6, ...overhead(90, { hOut: 0.12 }), foot: 10 },
    },
  }),
  motion('squat-jump', {
    repSeconds: 1.8, timeline: BURST, anchor: HIPS, view: 'side',
    poses: { start: { ...STAND }, load: { ...crouch(), lift: -0.3 }, end: { ...airborne(0.26) } },
  }),
  motion('tuck-jump', {
    repSeconds: 1.6, timeline: BURST, anchor: HIPS, view: 'side',
    poses: { start: { ...STAND }, load: { ...crouch(), lift: -0.26 }, end: { d: 0.6, thigh: -118, shin: -16, foot: 30, uarm: -60, farm: -100, lift: 0.4 } },
  }),
  // Box jump: swing the arms back as the hips load, swing them up and jump, land softly on the whole
  // foot, stand tall on the box, then step down one foot at a time (never jump down).
  motion('box-jump', {
    repSeconds: 4.4, timeline: BOX_JUMP, view: 'side', framing: [0, 1.1, 0.35], kit: [['box', BOX_M, 0.62]],
    poses: {
      stand: { ...STAND },
      load: { ...crouch(), uarm: 60, farm: 30 },
      fly: { d: 0.6, ...torso(20), thigh: -80, shin: 50, foot: 30, uarm: -150, farm: -160, lift: BOX_M + 0.14, shift: 0.3 },
      land: { ...crouch({ d: 0.5 }), uarm: -60, farm: -80, lift: BOX_M, shift: 0.5 },
      top: { ...STAND, lift: BOX_M, shift: 0.5 },
      step: { d: 0.6, thighL: -90, shinL: 45, footL: 0, ...torso(25), thighR: 25, shinR: 25, footR: 50, uarm: -20, farm: -40, lift: BOX_M, shift: 0.5 },
    },
  }),
  motion('broad-jump', {
    repSeconds: 2.4, timeline: BURST, view: 'side', framing: [0, 0.7, 0.4],
    poses: { start: { ...STAND }, load: { ...crouch(), uarm: 50, farm: 40 }, end: { ...crouch({ d: 0.5, uarm: -60, farm: -70 }), shift: 0.8 } },
  }),
  motion('skater-jump', {
    repSeconds: 1.6, timeline: CYCLE, anchor: HIPS, view: 'front',
    poses: {
      a: { d: 1, ...torso(30), thighL: -50, shinL: 26, thighR: 30, shinR: 50, hipOutR: -14, uarmL: 30, uarmR: -50, farmR: -60, lift: -0.18, side: 0.36 },
      b: { d: 1, ...torso(30), thighR: -50, shinR: 26, thighL: 30, shinL: 50, hipOutL: -14, uarmR: 30, uarmL: -50, farmL: -60, lift: -0.18, side: -0.36 },
    },
  }),
  motion('split-jump', {
    repSeconds: 1.8, timeline: CYCLE4, anchor: HIPS, view: 'side',
    poses: {
      a: { d: 1, ...torso(6), ...split('L'), lift: -0.36, uarmL: 30, uarmR: -30, farm: -60 },
      mid: { d: 0.5, thighL: -10, thighR: 10, foot: 30, lift: 0.12, uarm: -40, farm: -60 },
      b: { d: 1, ...torso(6), ...split('R'), lift: -0.36, uarmR: 30, uarmL: -30, farm: -60 },
    },
  }),
  motion('med-ball-slam', {
    repSeconds: 1.8, framing: [0, 1.0, 0], timeline: BURST, hands: 'both', view: 'side', load: 'medBall', grip: 'wide',
    poses: {
      start: { d: 0.3, foot: 20, hOut: -0.1, hUp: 0.58, hFwd: 0.1, fPitch: 180, palm: 90 },
      load: { d: 1, ...squatBottom(60), thigh: -70, shin: 24, hOut: -0.1, hUp: -0.5, hFwd: 0.34, fPitch: 30, palm: 90 },
      end: { d: 0.5, foot: 30, hOut: -0.1, hUp: 0.62, hFwd: 0.06, fPitch: 180, palm: 90, lift: 0.04 },
    },
  }),
];

void PLANK_TOES; void overhead;
