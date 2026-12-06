// Mobility, stretching, yoga, Pilates and balance: slow flows and held positions.
import { motion, ARC, CYCLE, CYCLE4, FLOW, HOLD, STAND, HIPS, BACK, FRONT, torso, plank, prone, supine, allFours, squatBottom, sides } from './patterns.js';

const mat = [['mat', -0.95, 0.95]];
const onBack = { anchor: BACK, view: 'side', framing: [0, 0.3, 0.2], kit: mat };
const hold = (id, start, end, extra = {}) =>
  motion(id, { repSeconds: 8, timeline: HOLD, poses: { start: { d: 0.3, ...start }, end: { d: 0.8, ...end }, hold: { d: 0.8, ...end, ...(extra.breathe || {}) } }, ...extra });
const KNEEL = { point: 'knees', at: [0.074, 0.05, 0] };
const dog = { pelvis: 132, spine: 134, chest: 136, head: 136, thigh: 42, shin: 42, foot: 40, uarm: -48, farm: -48 };
const fold = { ...torso(0), pelvis: 74, spine: 100, chest: 118, head: 130, uarm: 4, farm: 4 };
const sitBack = { thigh: -62, shin: 90, foot: 170 };
/** Planted hands (reach.js plantFor): a little wider than the shoulders and a hand ahead of them. */
const dogHands = { hOut: 0.06, hFwd: 0.2 };
/** Planted hands right under the shoulders. */
const underShoulders = { hOut: 0.06, hFwd: 0 };
/** A long lunge, left foot forward and right knee just off the floor (toes on the mat), chest low. */
const longLunge = { thighL: -95, shinL: 22, footL: 0, thighR: 50, shinR: 86, footR: 23, pelvis: 60, spine: 78, chest: 85, head: 60 };
/** Both hands flat on the floor inside the front foot, in the room (metres). */
const lungeHands = { hOutL: 0, hOutR: 0.28, hUp: 0.02, hFwdL: 0.15, hFwdR: 0.17, fPitch: 90, palm: 0 };
/**
 * Lying on the right side, hips bent about 45 and knees about 90 degrees, knees stacked, the head
 * on the outstretched bottom arm; the chest is lifted so the bottom shoulder rests on the mat.
 */
const sideLyingBent = { turn: 90, roll: 90, bend: -10, thigh: -46, shin: 46, foot: 30, armOutR: 160, uarmL: -6, farmL: -20 };
/** Left heel on a low step in front, the leg straight and the toes pulled up; right leg standing. */
const heelOnStep = { thighL: -45, shinL: -45, footL: -65 };
/** Hinged forward from the hips `lean` degrees with a flat back (pelvis, spine and chest together). */
const flatHinge = (lean) => ({ pelvis: lean, spine: lean + 2, chest: lean + 4, head: lean - 6 });
/** Both hands resting on top of the left thigh, just above the knee (world frame, from each shoulder). */
const handsOnThigh = { hOutL: -0.04, hOutR: -0.19, hUp: -0.55, hFwdL: -0.11, hFwdR: -0.06, fPitch: 60, palm: 0 };
/** Hands cradling the back of the head, fingers up (torso frame, metres from each shoulder). */
const behindHead = { hOut: -0.11, hUp: 0.24, hFwd: 0, fPitch: 180, palm: 0 };
/** Back level across a foam roller, chin tucked, hips lifted in line with the shoulders. */
const overRoller = { pelvis: -92, spine: -92, chest: -92, head: -70 };
/** Lying on the right side with hips and knees bent to 90 degrees, knees stacked. */
const sideLying = { turn: 90, roll: 90, thigh: -90, shin: 0, foot: -10 };

export const MOBILITY = [
  // Cat-cow: hands planted under the shoulders and hips over the knees; only the spine moves. Cow
  // tips the pelvis, lets the belly drop and lifts the chest and gaze; cat tucks the pelvis, rounds the
  // mid-back towards the ceiling and drops the head. The shoulders stay over the hands throughout.
  motion('cat-cow', {
    repSeconds: 6, timeline: CYCLE4, anchor: { point: 'hips', at: [0, 0.5, 0] }, view: 'side', framing: [0, 0.45, 0.1], kit: mat,
    hands: 'both', plant: true,
    poses: {
      a: { d: 0.6, ...allFours({ pelvis: 102, spine: 106, chest: 76, head: 50 }), hOut: 0.02, hFwd: 0.085 },
      mid: { d: 0.2, ...allFours(), hOut: 0.02, hFwd: 0.085 },
      b: { d: 0.6, ...allFours({ pelvis: 74, spine: 68, chest: 104, head: 130 }), hOut: 0.02, hFwd: 0.085 },
    },
  }),
  // World's greatest stretch: a long lunge, left foot forward, back knee just off the floor and both
  // hands planted inside the front foot. The left elbow drops towards the front instep, then that arm
  // opens to the sky as the chest turns towards the front knee, eyes on the hand; the right hand stays put.
  motion('worlds-greatest-stretch', {
    repSeconds: 7, timeline: FLOW('lunge', 'elbow', 'lunge2', 'reach'), view: 'three', kit: mat,
    hands: 'both', frame: 'room', grip: 'flat',
    poses: {
      lunge: { d: 0.5, ...longLunge, ...lungeHands },
      elbow: { d: 0.7, ...longLunge, thighL: -100, shinL: 25, thighR: 55, shinR: 90, footR: 28, pelvis: 62, spine: 80, chest: 88, head: 62,
        ...lungeHands, hOutL: 0.03, hUpL: 0.22, hFwdL: 0.08 },
      lunge2: { d: 0.5, ...longLunge, ...lungeHands },
      reach: { d: 0.8, ...longLunge, pelvis: 58, spine: 72, chest: 76, twist: 62, headTurn: 45,
        ...lungeHands, hOutL: 0.22, hUpL: 1.2, hFwdL: 0.12, fPitchL: 180 },
    },
  }),
  motion('hip-90-90', {
    repSeconds: 5, timeline: CYCLE, anchor: { point: 'seat', at: [0, 0.08, 0] }, view: 'front', framing: [0, 0.4, 0.2], kit: mat,
    poses: {
      a: { d: 0.6, ...torso(-6), thigh: -84, shin: -8, foot: -20, hipOutL: 58, hipOutR: -40, uarm: 20, farm: 20 },
      b: { d: 0.6, ...torso(-6), thigh: -84, shin: -8, foot: -20, hipOutL: -40, hipOutR: 58, uarm: 20, farm: 20 },
    },
  }),
  // Open book: lying on the side, hips and knees bent to 90 degrees and stacked, arms together in front.
  // The top arm sweeps up over the body and opens to the floor behind while the knees stay stacked;
  // the head turns to follow the hand. It returns the same way, over the top.
  motion('open-book', {
    repSeconds: 6, timeline: CYCLE4, anchor: { point: 'hips', at: [0, 0.17, 0] }, view: 'three', framing: [0, 0.3, 0.1], kit: mat,
    poses: {
      a: { d: 0.4, ...sideLying, uarm: -90, farm: -90, armOut: -22, headTurn: 0 },
      mid: { d: 0.6, ...sideLying, twist: 12, armOutR: -22, uarm: -90, farm: -90, armSweepL: -90, headTurn: 25 },
      b: { d: 0.8, ...sideLying, twist: 25, armOutR: -22, uarm: -90, farm: -90, armSweepL: -190, headTurn: 50 },
    },
  }),
  // Knee-to-wall: half kneeling, front foot flat a hand-width from the wall. The knee drives forward
  // over the toes until it touches the wall with the heel still down, then eases back. The back knee
  // stays planted, so the hips travel forward with the front knee.
  motion('ankle-mobility', {
    repSeconds: 3, timeline: CYCLE, anchor: { point: 'toes', at: [0.094, 0.02, 0.2] }, view: 'side', kit: [['wall', 0.31]],
    poses: {
      a: { d: 0.7, pelvis: 3, spine: 4, chest: 4, head: 2, thighL: -79, shinL: 30, footL: 0, thighR: 21, shinR: 90, footR: 170, uarm: -20, farm: -50 },
      b: { d: 0.3, pelvis: 2, spine: 2, chest: 2, head: 0, thighL: -82, shinL: 5, footL: 0, thighR: 0, shinR: 90, footR: 170, uarm: -20, farm: -50 },
    },
  }),
  motion('shoulder-dislocate', {
    repSeconds: 4, timeline: ARC, hands: 'both', grip: 'power', view: 'side', links: [['band', 'L', 'R']],
    poses: {
      start: { d: 0.2, hOut: 0.44, hUp: -0.54, hFwd: 0.14, fPitch: 10, palm: 0 },
      mid: { d: 0.6, hOut: 0.5, hUp: 0.44, hFwd: 0.04, fPitch: 175, palm: 0 },
      end: { d: 0.8, hOut: 0.46, hUp: -0.42, hFwd: -0.22, fPitch: 345, palm: 0 },
    },
  }),
  hold('deep-squat-hold', { ...STAND }, { ...squatBottom(30), thigh: -112, shin: 38, uarm: -60, farm: -150 }),
  motion('foam-roll-quads', {
    repSeconds: 3, timeline: CYCLE, anchor: { point: 'front', at: [0, 0.2, 0] }, view: 'side', framing: [0, 0.3, 0], kit: mat,
    links: [['roller', ['floor', ['off', ['mix', 'hipL', 'kneeL', 0.5], [0.16, 0, 0]], 0.085], ['floor', ['off', ['mix', 'hipR', 'kneeR', 0.5], [-0.16, 0, 0]], 0.085]]],
    poses: {
      a: { d: 0.4, ...prone({ chest: 74, spine: 82, head: 60, uarm: 0, farm: -90 }), shift: -0.14 },
      b: { d: 0.4, ...prone({ chest: 74, spine: 82, head: 60, uarm: 0, farm: -90 }), shift: 0.14 },
    },
  }),
  // Foam roll, upper back: the roller stays put on the mat under the shoulder blades; hips lifted, feet
  // flat, hands cradling the back of the head with the elbows wide. The legs slowly move the body over
  // the roller, from the middle of the back to the top of the shoulder blades and back.
  motion('foam-roll-back', {
    repSeconds: 3, timeline: CYCLE, anchor: { point: 'hips', at: [0, 0.29, 0.027] }, view: 'side', framing: [0, 0.35, 0], kit: mat,
    hands: 'both', grip: 'soft', elbows: 'wide',
    links: [['roller', [0.2, 0.085, -0.35], [-0.2, 0.085, -0.35]]],
    poses: {
      a: { d: 0.4, ...overRoller, thigh: -112, shin: -8, foot: 3, ...behindHead },
      b: { d: 0.4, ...overRoller, thigh: -112, shin: 7, foot: 3, shift: 0.09, ...behindHead },
    },
  }),
  // Standing hamstring stretch: one heel on a low step, that leg straight with the toes up, then a
  // hinge forward from the hips with a flat back, the hands resting on the front thigh.
  hold('hamstring-stretch',
    { ...heelOnStep, ...sides(90) },
    { ...heelOnStep, ...flatHinge(45), ...handsOnThigh },
    { anchor: HIPS, view: 'side', hands: 'both', frame: 'world', grip: 'flat', kit: [['box', 0.22, 0.6]], breathe: flatHinge(49) }),
  hold('hip-flexor-stretch',
    { thighR: -80, shinR: 6, thighL: 4, shinL: 90, footL: 170, uarm: -10, farm: -20 },
    { thighR: -86, shinR: -6, thighL: 26, shinL: 92, footL: 170, pelvis: -6, spine: -8, chest: -10, uarmL: -170, farmL: -170, uarmR: -10, farmR: -20 },
    { anchor: KNEEL, view: 'side', kit: mat }),
  motion('quad-stretch', {
    repSeconds: 8, timeline: HOLD, anchor: HIPS, hands: 'L', frame: 'world', grip: 'hook', view: 'side',
    poses: {
      start: { d: 0.2, thighL: 4, shinL: 120, footL: 150, hOut: -0.04, hUp: -0.52, hFwd: -0.18, fPitch: 0, palm: 180 },
      end: { d: 0.8, thighL: 12, shinL: 168, footL: 200, armOutR: 30, hOut: -0.06, hUp: -0.54, hFwd: -0.2, fPitch: 0, palm: 180 },
      hold: { d: 0.8, thighL: 12, shinL: 168, footL: 200, armOutR: 30, hOut: -0.06, hUp: -0.54, hFwd: -0.2, fPitch: 0, palm: 180 },
    },
  }),
  motion('doorway-chest-stretch', {
    repSeconds: 8, timeline: HOLD, hands: 'both', grip: 'flat', elbows: 'out', view: 'three', kit: [['doorway', -0.06, 0.58]],
    poses: {
      start: { d: 0.2, hOut: 0.44, hUp: 0.22, hFwd: 0.06, fPitch: 180, palm: 180 },
      end: { d: 0.8, thighL: -18, thighR: 10, ...torso(12), hOut: 0.46, hUp: 0.22, hFwd: -0.12, fPitch: 180, palm: 180 },
      hold: { d: 0.8, thighL: -18, thighR: 10, ...torso(12), hOut: 0.46, hUp: 0.22, hFwd: -0.12, fPitch: 180, palm: 180 },
    },
  }),
  hold('figure-four',
    { ...supine(), thigh: -135, shin: -40, foot: 0 },
    { ...supine(), thighL: -150, shinL: -96, footL: -60, thighR: -140, hipOutR: 46, shinR: -170, footR: -80, uarm: -150, farm: -120 },
    { ...onBack }),
  // Wall calf stretch: palms on the wall at shoulder height, front knee bent, back leg straight with
  // its heel pressed down.
  hold('calf-stretch',
    { ...STAND, hOut: 0.2, hUp: 0.78, hFwd: 0.06, fPitch: 0, palm: 90 },
    { ...torso(24), thighL: -40, shinL: 22, thighR: 26, shinR: 26, footR: -26, hOut: 0.2, hUp: 1.2, hFwd: 0.565, fPitch: 180, palm: 0 },
    { view: 'side', kit: [['wall', 0.585]], hands: 'both', frame: 'room', grip: 'flat' }),
  motion('cross-body-shoulder', {
    repSeconds: 8, timeline: HOLD, hands: 'both', grip: 'soft', view: 'front',
    poses: {
      start: { d: 0.2, hOutL: -0.3, hUpL: -0.1, hFwdL: 0.34, hOutR: -0.1, hUpR: -0.26, hFwdR: 0.2, fPitch: 90, fYawL: -60, palm: 90 },
      end: { d: 0.8, hOutL: -0.5, hUpL: -0.04, hFwdL: 0.16, hOutR: -0.04, hUpR: -0.16, hFwdR: 0.26, fPitch: 90, fYawL: -90, palm: 90 },
      hold: { d: 0.8, hOutL: -0.5, hUpL: -0.04, hFwdL: 0.16, hOutR: -0.04, hUpR: -0.16, hFwdR: 0.26, fPitch: 90, fYawL: -90, palm: 90 },
    },
  }),
  hold('lat-stretch', { ...STAND }, { armOutL: 172, bend: -22, uarmR: -6, farmR: -10, hipOutL: 6 }, { view: 'front' }),
  // Downward dog from hands and knees: toes tucked, hands a little ahead of the shoulders and planted.
  // The hips lift up and back until arms and back make one long line, head between the arms, legs
  // long and heels lifting towards the floor. Angles are solved so the hands never leave the mat.
  hold('downward-dog',
    { ...allFours(), thigh: 12, foot: 8, ...dogHands },
    { pelvis: 137, spine: 137, chest: 137, head: 140, thigh: 29, shin: 29, foot: 26, ...dogHands },
    { anchor: { point: 'toes', at: [0, 0.02, -0.55] }, view: 'side', framing: [0, 0.45, 0], kit: mat, hands: 'both', plant: true }),
  // Cobra: face down with the hands planted under the shoulders. The back muscles lift the chest while
  // the hips stay down and the elbows stay bent and close to the ribs.
  hold('cobra', { ...prone(), ...underShoulders }, { ...prone({ spine: 72, chest: 50, head: 36 }), ...underShoulders },
    { anchor: FRONT, view: 'side', framing: [0, 0.3, 0.1], kit: mat, hands: 'both', plant: true }),
  // Child's pose: sitting back on the heels, the chest folds down onto the thighs, forehead towards the
  // mat, and the arms slide forward until the palms rest flat on the floor.
  hold('childs-pose',
    { ...sitBack, ...torso(10), hOut: 0.12, hUp: 0.3, hFwd: -0.12, fPitch: 90, palm: 0 },
    { ...sitBack, pelvis: 100, spine: 104, chest: 104, head: 130, hOut: 0.2, hUp: 0.01, hFwd: 0.66, fPitch: 90, palm: 0 },
    { anchor: KNEEL, view: 'side', framing: [0, 0.3, 0.2], kit: mat, hands: 'both', frame: 'room', grip: 'flat' }),
  hold('warrior-two',
    { hipOutL: 30, hipOutR: 30, uarm: -6, farm: -10 },
    { hipOutL: 40, thighL: -62, shinL: 18, hipOutR: 34, armOut: 90, headTurn: 70, lift: -0.2 },
    { anchor: HIPS, view: 'front', breathe: { armOut: 92 } }),
  motion('sun-salutation', {
    repSeconds: 12, timeline: FLOW('stand', 'reach', 'fold', 'plank', 'up', 'dog', 'fold2', 'reach2'), anchor: { point: 'toes', at: null }, view: 'side', framing: [0, 0.6, 0.3], kit: mat,
    // Open hands; on the floor the wrists bend back so the palms lie flat on the mat.
    armGrip: 'flat',
    poses: {
      stand: { ...STAND },
      reach: { d: 0.3, ...torso(-12), uarm: -176, farm: -176 },
      fold: { d: 0.5, ...fold },
      plank: { d: 0.8, ...plank(72), uarm: 0, farm: 0, wrist: -86, shift: -0.84 },
      up: { d: 0.6, ...prone({ pelvis: 66, spine: 48, chest: 30, head: 14, thigh: 80, shin: 82, foot: 140, uarm: 2, farm: 0 }), wrist: -88, shift: -0.84 },
      dog: { d: 0.7, ...dog, wrist: -42, shift: -0.7 },
      fold2: { d: 0.5, ...fold },
      reach2: { d: 0.3, ...torso(-12), uarm: -176, farm: -176 },
    },
  }),
  motion('tree-pose', {
    repSeconds: 8, framing: [0, 1.05, 0], timeline: HOLD, anchor: HIPS, hands: 'both', grip: 'flat', view: 'front',
    poses: {
      start: { d: 0.3, hOut: -0.12, hUp: -0.2, hFwd: 0.22, fPitch: 160, palm: 90 },
      end: { d: 0.8, thighL: -44, hipOutL: 62, shinL: 70, footL: 100, hOut: -0.14, hUp: 0.56, hFwd: 0.0, fPitch: 180, palm: 90 },
      hold: { d: 0.8, thighL: -44, hipOutL: 62, shinL: 70, footL: 100, hOut: -0.14, hUp: 0.58, hFwd: 0.0, fPitch: 180, palm: 90 },
    },
  }),
  hold('pigeon',
    { ...torso(0), thighL: -70, hipOutL: 30, shinL: -150, footL: -150, thighR: 96, shinR: 92, footR: 176, uarm: 0, farm: 0 },
    { pelvis: 60, spine: 76, chest: 84, head: 90, thighL: -70, hipOutL: 30, shinL: -150, footL: -150, thighR: 96, shinR: 92, footR: 176, uarm: -84, farm: -86 },
    { anchor: { point: 'seat', at: [0, 0.12, 0] }, view: 'three', framing: [0, 0.3, 0], kit: mat }),
  motion('hundred', {
    ...onBack, repSeconds: 0.6, timeline: CYCLE,
    poses: {
      a: { d: 1, ...supine({ spine: -80, chest: -62, head: -44 }), thigh: -136, shin: -136, foot: -110, uarm: -100, farm: -100 },
      b: { d: 1, ...supine({ spine: -80, chest: -62, head: -44 }), thigh: -136, shin: -136, foot: -110, uarm: -82, farm: -82 },
    },
  }),
  motion('roll-up', {
    repSeconds: 5, anchor: { point: 'heels', at: [0, 0.03, 0.7] }, view: 'side', framing: [0, 0.3, 0.2], kit: mat,
    poses: {
      start: { d: 0.3, ...supine(), uarm: 94, farm: 94 },
      end: { d: 1, pelvis: 10, spine: 50, chest: 80, head: 96, thigh: -90, shin: -90, foot: -80, uarm: -100, farm: -100 },
    },
  }),
  motion('single-leg-stretch', {
    ...onBack, repSeconds: 2, timeline: CYCLE,
    poses: {
      a: { d: 1, ...supine({ spine: -80, chest: -62, head: -44 }), thighL: -172, shinL: -50, footL: -40, thighR: -124, shinR: -124, footR: -100, uarm: -150, farm: -100 },
      b: { d: 1, ...supine({ spine: -80, chest: -62, head: -44 }), thighR: -172, shinR: -50, footR: -40, thighL: -124, shinL: -124, footL: -100, uarm: -150, farm: -100 },
    },
  }),
  // Clamshell: lying on the right side, head on the outstretched bottom arm, hips and knees bent and
  // stacked. The top knee opens about 40 degrees against the band while the feet stay together: the
  // top leg turns about the line from hip to ankle (solved for this rig, which has no thigh twist).
  motion('clamshell', {
    repSeconds: 2.6, anchor: { point: 'hips', at: [0, 0.16, 0] }, view: 'side', framing: [0, 0.3, 0.1], kit: mat,
    links: [['band', ['mix', 'hipL', 'kneeL', 0.85], ['mix', 'hipR', 'kneeR', 0.85]]],
    poses: {
      start: { d: 0, ...sideLyingBent },
      end: { d: 1, ...sideLyingBent, thighL: -39, hipOutL: 6, shinL: 52.5, valgusL: -17.5, footL: 40.5 },
    },
  }),
  motion('swimming', {
    repSeconds: 1, timeline: CYCLE, anchor: FRONT, view: 'side', framing: [0, 0.3, 0.1], kit: mat,
    poses: {
      a: { d: 1, ...prone({ spine: 84, chest: 74, head: 62 }), uarmL: -112, farmL: -112, uarmR: -94, farmR: -94, thighL: 96, shinL: 96, thighR: 108, shinR: 108 },
      b: { d: 1, ...prone({ spine: 84, chest: 74, head: 62 }), uarmR: -112, farmR: -112, uarmL: -94, farmL: -94, thighR: 96, shinR: 96, thighL: 108, shinL: 108 },
    },
  }),
  motion('single-leg-reach', {
    repSeconds: 5, view: 'side',
    poses: {
      start: { d: 0.2, thighR: -4, uarm: -10, farm: -14 },
      end: { d: 0.9, ...torso(70), thighL: -12, shinL: 10, thighR: 70, shinR: 72, footR: 100, uarm: -150, farm: -150 },
    },
  }),
  hold('single-leg-stand', { ...STAND }, { thighL: -62, shinL: 12, footL: 20, armOut: 24, farm: -14 }, { anchor: HIPS, view: 'front', breathe: { armOut: 28 } }),
];
