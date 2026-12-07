// Presses, pulls, arm isolation and carries.
import { motion, ARC, CYCLE, STAND, HIPS, torso, plank, seated, sides, racked, overhead, reachForward } from './patterns.js';

const lying = { pelvis: -90, spine: -88, chest: -86, head: -90, thigh: -68, shin: 10, foot: 0 };
const benchKit = [['bench', 0.45, -0.95, 0.35]];
/** A flat bench with rack uprights at its head end, the bar's hooks just behind its start. */
const benchRackKit = [...benchKit, ['uprights', 0.55, 1.03, -0.36]];
const ON_BENCH = { point: 'back', at: [0, 0.47, 0.25] };
const hangBar = (y, palm, out) => ({ hOut: out, hUp: y, hFwd: 0.04, fPitch: 180, palm });
const PULL_BAR_Y = 2.15;
/** Cable fly pulleys at chest height, so the handles travel level with the chest. */
const FLY_PULLEY_Y = 1.32;
/** Bent over a bench: left knee and left hand on it, right foot on the floor. */
const oneArmRow = { ...torso(80), thighR: -8, shinR: 8, thighL: -4, shinL: 86, footL: 150, uarmL: 4, farmL: 4 };
/** Reclined on a 30-degree bench, back flat on the pad and feet flat on the floor. */
const onIncline = { pelvis: -56, spine: -58, chest: -60, head: -46, thigh: -70, shin: 0, foot: 0 };
/** A bench with its back raised, for incline and seated presses: seat height, back z, tilt. */
const inclineSeat = (tilt) => [['machineSeat', 0.48, -0.22, tilt]];
const hanging = { thigh: -12, shin: 40, foot: 30 };
const walk = (s, k = 1) => {
  const o = s === 'L' ? 'R' : 'L';
  return { [`thigh${s}`]: -24 * k, [`shin${s}`]: 6 * k, [`thigh${o}`]: 14 * k, [`shin${o}`]: 30 * k, [`foot${o}`]: 18 * k };
};
const pushUp = (id, lean, extra = {}) =>
  motion(id, {
    repSeconds: 3.4, view: 'side', hands: 'both', plant: true, anchor: { point: 'toes', at: [0, 0.02, -0.72] }, framing: [0, 0.35, 0.05],
    kit: [['mat', -0.9, 0.9]],
    poses: { start: { d: 0, ...plank(lean[0]), hOut: 0.08, hFwd: 0.04 }, end: { d: 1, ...plank(lean[1]), hOut: 0.08, hFwd: 0.04 } },
    ...extra,
  });

export const UPPER = [
  motion('bicep-curl', {
    repSeconds: 3.4, hands: 'both', load: 'dumbbells', timeline: ARC,
    poses: {
      start: { ...STAND, ...sides(180) },
      mid: { d: 0.6, ...sides(180, { hUp: -0.42, hFwd: 0.3, fPitch: 80 }) },
      end: { d: 1, ...sides(180, { hUp: -0.12, hFwd: 0.2, fPitch: 150 }) },
    },
    mistakes: [
      { id: 'swing', view: 'side', delta: { pelvis: -10, spine: -17, chest: -23, head: -8 } },
      { id: 'elbows', view: 'side', delta: { hUp: 0.1, hFwd: 0.14 } },
    ],
  }),
  motion('barbell-curl', {
    repSeconds: 3.4, hands: 'both', load: 'barbell', timeline: ARC,
    poses: {
      start: { ...STAND, ...sides(180, { hOut: 0.06, hFwd: 0.08 }) },
      mid: { d: 0.6, ...sides(180, { hOut: 0.06, hUp: -0.42, hFwd: 0.3, fPitch: 80 }) },
      end: { d: 1, ...sides(180, { hOut: 0.06, hUp: -0.12, hFwd: 0.2, fPitch: 150 }) },
    },
  }),
  motion('lateral-raise', {
    repSeconds: 3.4, hands: 'both', load: 'dumbbells', elbows: 'out', timeline: ARC, view: 'front',
    poses: {
      start: { ...STAND, ...sides(90) },
      mid: { d: 0.5, hOut: 0.32, hUp: -0.42, hFwd: 0.06, fPitch: 40, fYaw: 70, palm: 90 },
      end: { d: 1, hOut: 0.56, hUp: -0.04, hFwd: 0.06, fPitch: 90, fYaw: 90, palm: 0 },
    },
  }),
  motion('db-row', {
    repSeconds: 3.4, hands: 'R', load: 'dumbbell', frame: 'world', view: 'three', framing: [0, 0.7, 0.2], armGrip: 'flat',
    anchor: { point: 'hips', at: [0, 0.86, 0] }, kit: [['bench', 0.46, -0.45, 0.85, 0.16]],
    poses: {
      start: { d: 0, ...oneArmRow, hOut: 0.02, hUp: -0.58, hFwd: 0.04, fPitch: 0, palm: 90 },
      end: { d: 1, ...oneArmRow, twist: -8, hOut: 0.04, hUp: -0.22, hFwd: -0.12, fPitch: 0, palm: 90 },
    },
  }),
  // Feet on a 45 cm box: arms locked out puts the shoulders about level with the feet, so the
  // body only tilts head-down as the chest lowers.
  pushUp('decline-push-up', [90, 101], { anchor: { point: 'toes', at: [0, 0.47, -0.78] }, kit: [['box', 0.45, -0.85]] }),
  pushUp('clap-push-up', [71, 83], { repSeconds: 1.6 }),
  pushUp('diamond-push-up', [71, 83], {
    poses: { start: { d: 0, ...plank(71), hOut: -0.12, hFwd: 0.06, fYaw: -35 }, end: { d: 1, ...plank(83), hOut: -0.12, hFwd: 0.06, fYaw: -35 } },
  }),
  // Bench press: the bar starts over the shoulders and lowers on a slight diagonal to the lower chest,
  // elbows tucked about 45-60 degrees from the sides so the forearms stay vertical under the bar.
  motion('barbell-bench', {
    repSeconds: 3.6, view: 'three', anchor: ON_BENCH, framing: [0, 0.75, -0.2], kit: benchRackKit, hands: 'both', load: 'barbell', elbows: 'tucked',
    poses: {
      start: { d: 0, ...lying, hOut: 0.2, hUp: -0.06, hFwd: 0.58, fPitch: 90, palm: 0 },
      end: { d: 1, ...lying, hOut: 0.2, hUp: -0.17, hFwd: 0.13, fPitch: 90, palm: 0 },
    },
    mistakes: [
      { id: 'neck', view: 'three', delta: { hUp: 0.16 } },
      { id: 'short', view: 'three', delta: { hFwd: 0.18 } },
    ],
  }),
  // Incline dumbbell press: the bench set to about 30 degrees and the feet flat on the floor. The
  // dumbbells lower to the upper chest with the elbows about 45-60 degrees from the sides, then press
  // back up over the upper chest.
  motion('incline-db-press', {
    repSeconds: 3.6, anchor: { point: 'seat', at: [0, 0.505, 0] }, framing: [0, 0.85, -0.1], kit: [['adjustableBench', 0.48, -0.1, 30]],
    hands: 'both', load: 'dumbbells', elbows: 'tucked',
    poses: {
      start: { d: 0, ...onIncline, hOut: 0.08, hUp: 0.2, hFwd: 0.56, fPitch: 90, palm: 0 },
      end: { d: 1, ...onIncline, hOut: 0.2, hUp: -0.08, hFwd: 0.1, fPitch: 90, palm: 0 },
    },
  }),
  motion('chest-press-machine', {
    repSeconds: 3.4, anchor: { point: 'seat', at: [0, 0.5, 0] }, kit: [['machineSeat', 0.5, -0.2, 6]], hands: 'both', elbows: 'out',
    load: 'handles', view: 'three', framing: [0, 1, 0.2],
    links: [['lever', [0.32, 1.6, -0.15], 'L'], ['lever', [-0.32, 1.6, -0.15], 'R']],
    poses: {
      start: { d: 0, ...torso(-6), thigh: -88, shin: 4, hOut: 0.18, hUp: -0.12, hFwd: 0.1, fPitch: 90, palm: 90 },
      end: { d: 1, ...torso(-6), thigh: -88, shin: 4, hOut: 0.08, hUp: -0.1, hFwd: 0.6, fPitch: 90, palm: 90 },
    },
  }),
  motion('cable-fly', {
    repSeconds: 3.6, timeline: ARC, hands: 'both', elbows: 'out', grip: 'wide', load: 'handles', view: 'three', framing: [0, 1.1, 0],
    kit: [['cableTower', 0.95, FLY_PULLEY_Y, -0.15], ['cableTower', -0.95, FLY_PULLEY_Y, -0.15]],
    links: [['cable', [0.95, FLY_PULLEY_Y, -0.15], 'L'], ['cable', [-0.95, FLY_PULLEY_Y, -0.15], 'R']],
    poses: {
      start: { d: 0, ...torso(14), thighL: -14, thighR: 10, hOut: 0.6, hUp: 0.02, hFwd: 0.12, fPitch: 90, fYaw: 70, palm: 90 },
      mid: { d: 0.6, ...torso(14), thighL: -14, thighR: 10, hOut: 0.34, hUp: -0.08, hFwd: 0.42, fPitch: 90, fYaw: 30, palm: 90 },
      end: { d: 1, ...torso(14), thighL: -14, thighR: 10, hOut: -0.1, hUp: -0.16, hFwd: 0.5, fPitch: 90, fYaw: -10, palm: 90 },
    },
  }),
  motion('pec-deck', {
    repSeconds: 3.6, timeline: ARC, anchor: { point: 'seat', at: [0, 0.5, 0] }, kit: inclineSeat(4), hands: 'both', elbows: 'out',
    load: 'handles', view: 'three', framing: [0, 1, 0.1],
    links: [['lever', [0.2, 1.62, -0.05], 'L'], ['lever', [-0.2, 1.62, -0.05], 'R']],
    poses: {
      start: { d: 0, ...seated(torso(-4)), hOut: 0.5, hUp: -0.06, hFwd: 0.1, fPitch: 90, fYaw: 70, palm: 90 },
      mid: { d: 0.6, ...seated(torso(-4)), hOut: 0.3, hUp: -0.08, hFwd: 0.4, fPitch: 90, fYaw: 30, palm: 90 },
      end: { d: 1, ...seated(torso(-4)), hOut: -0.06, hUp: -0.1, hFwd: 0.46, fPitch: 90, fYaw: -10, palm: 90 },
    },
  }),
  motion('dip', {
    repSeconds: 3.4, view: 'side', anchor: HIPS, hands: 'both', frame: 'room', framing: [0, 1.2, 0], kit: [['dipBars', 1.16, 0.26]],
    poses: {
      start: { d: 0, ...hanging, lift: 0.5, hOut: 0.26, hUp: 1.18, hFwd: 0.05, fPitch: 90, palm: 90 },
      end: { d: 1, ...torso(24), ...hanging, lift: 0.18, hOut: 0.26, hUp: 1.18, hFwd: 0.05, fPitch: 90, palm: 90 },
    },
  }),
  // Bench dip: hands on the box edge behind you, fingers forward, legs out in front. The hips
  // stay close to the box and drop straight down until the elbows reach about 90 degrees.
  motion('tricep-dip', {
    repSeconds: 3.2, view: 'side', anchor: { point: 'heels', at: [0, 0.02, 0.62] }, hands: 'both', frame: 'room', framing: [0, 0.6, 0], kit: [['box', 0.44, -0.4]],
    poses: {
      start: { d: 0, thigh: -66, shin: -50, foot: -10, ...torso(2), hOut: 0.2, hUp: 0.46, hFwd: -0.2, fPitch: 90, palm: 0 },
      end: { d: 1, thigh: -92, shin: -50, foot: -10, ...torso(8), hOut: 0.2, hUp: 0.46, hFwd: -0.2, fPitch: 90, palm: 0 },
    },
  }),
  motion('shoulder-press', {
    repSeconds: 3.4, anchor: { point: 'seat', at: [0, 0.5, 0] }, framing: [0, 1, 0], kit: inclineSeat(6), hands: 'both', load: 'dumbbells', elbows: 'out',
    poses: {
      start: { d: 0, ...seated(torso(-5)), ...racked(0, { hOut: 0.2 }) },
      end: { d: 1, ...seated(torso(-5)), ...overhead(0, { hOut: 0.12 }) },
    },
    mistakes: [
      { id: 'arch', view: 'side', delta: { pelvis: -10, spine: -14, chest: -18, head: -6 } },
      { id: 'short', view: 'front', delta: { hUp: -0.24, hOut: 0.06 } },
    ],
  }),
  motion('overhead-press', {
    repSeconds: 3.6, framing: [0, 1.1, 0], hands: 'both', load: 'barbell', elbows: 'down',
    poses: { start: { d: 0, ...racked(0, { hOut: 0.06, hFwd: 0.16 }) }, end: { d: 1, ...overhead(0, { hOut: 0.08 }) } },
  }),
  motion('arnold-press', {
    repSeconds: 4, framing: [0, 1.1, 0], timeline: ARC, hands: 'both', load: 'dumbbells', elbows: 'forward',
    poses: {
      start: { d: 0, ...racked(180, { hOut: 0.0, hFwd: 0.16 }) },
      mid: { d: 0.5, ...racked(90, { hOut: 0.16, hUp: 0.22, hFwd: 0.08 }) },
      end: { d: 1, ...overhead(0, { hOut: 0.12 }) },
    },
  }),
  motion('pike-push-up', {
    repSeconds: 3.4, view: 'side', hands: 'both', plant: true, anchor: { point: 'toes', at: [0, 0.02, -0.6] }, framing: [0, 0.5, 0.1], kit: [['mat', -0.9, 0.9]],
    poses: {
      start: { d: 0, pelvis: 128, spine: 128, chest: 128, head: 140, thigh: 40, shin: 40, foot: 50, hOut: 0.06, hFwd: 0.12 },
      end: { d: 1, pelvis: 118, spine: 124, chest: 134, head: 150, thigh: 34, shin: 34, foot: 44, hOut: 0.06, hFwd: 0.12 },
    },
  }),
  motion('handstand-push-up', {
    repSeconds: 3.6, view: 'side', anchor: { point: 'hips', at: [0, 1.16, 0] }, hands: 'both', frame: 'room', framing: [0, 0.9, 0], kit: [['wall', 0.12]],
    poses: {
      start: { d: 0, pelvis: 180, spine: 180, chest: 180, head: 186, thigh: 180, shin: 180, foot: 180, hOut: 0.26, hUp: 0.02, hFwd: 0.04, fPitch: 90, palm: 0 },
      end: { d: 1, pelvis: 176, spine: 172, chest: 168, head: 176, thigh: 182, shin: 182, foot: 182, lift: -0.3, hOut: 0.26, hUp: 0.02, hFwd: 0.04, fPitch: 90, palm: 0 },
    },
  }),
  motion('barbell-row', {
    repSeconds: 3.4, hands: 'both', load: 'barbell', frame: 'world', view: 'side', framing: [0, 0.8, 0.15],
    poses: {
      start: { d: 0, ...torso(58), thigh: -24, shin: 14, hOut: 0.12, hUp: -0.58, hFwd: 0.16, fPitch: 0, palm: 0 },
      end: { d: 1, ...torso(58), thigh: -24, shin: 14, hOut: 0.14, hUp: -0.3, hFwd: -0.06, fPitch: 0, palm: 0 },
    },
  }),
  motion('seated-cable-row', {
    repSeconds: 3.4, anchor: { point: 'seat', at: [0, 0.1, 0] }, view: 'side', hands: 'both', framing: [0, 0.5, 0.4], load: 'ropeGrip',
    kit: [['mat', -0.6, 1], ['cableTower', 0, 0.35, 1.3]], links: [['cable', [0, 0.35, 1.3], 'hands']],
    poses: {
      start: { d: 0, pelvis: 6, spine: 14, chest: 18, head: 10, thigh: -84, shin: -64, foot: -60, hOut: 0.04, hUp: -0.12, hFwd: 0.58, fPitch: 90, palm: 90 },
      end: { d: 1, pelvis: -8, spine: -8, chest: -6, head: 0, thigh: -84, shin: -64, foot: -60, hOut: 0.1, hUp: -0.34, hFwd: 0.1, fPitch: 90, palm: 90 },
    },
  }),
  motion('inverted-row', {
    repSeconds: 3.4, view: 'side', anchor: { point: 'heels', at: [0, 0.02, 0.85] }, hands: 'both', frame: 'room', framing: [0, 0.75, 0], kit: [['bar', 1.05, -0.22], ['mat', -0.9, 1]],
    poses: {
      start: { d: 0, pelvis: -66, spine: -66, chest: -66, head: -62, thigh: -66, shin: -66, foot: -90, hOut: 0.26, hUp: 1.05, hFwd: -0.22, fPitch: 150, palm: 0 },
      end: { d: 1, pelvis: -50, spine: -50, chest: -48, head: -40, thigh: -50, shin: -50, foot: -80, hOut: 0.26, hUp: 1.05, hFwd: -0.22, fPitch: 150, palm: 0 },
    },
  }),
  motion('band-row', {
    repSeconds: 3, hands: 'both', load: 'handles', view: 'three', framing: [0, 1, 0.4],
    kit: [['anchorPost', 0, 1.05, 1.2]], links: [['band', [0, 1.05, 1.16], 'L'], ['band', [0, 1.05, 1.16], 'R']],
    poses: {
      start: { d: 0, ...torso(4), thighL: -12, thighR: 8, hOut: 0.04, hUp: -0.24, hFwd: 0.56, fPitch: 90, palm: 90 },
      end: { d: 1, ...torso(0), thighL: -12, thighR: 8, hOut: 0.12, hUp: -0.36, hFwd: 0.06, fPitch: 90, palm: 90 },
    },
  }),
  motion('face-pull', {
    repSeconds: 3, hands: 'both', elbows: 'out', load: 'ropeGrip', view: 'three', framing: [0, 1.2, 0.4],
    kit: [['cableTower', 0, 1.6, 1.25]], links: [['cable', [0, 1.6, 1.25], 'hands']],
    poses: {
      start: { d: 0, hOut: 0.04, hUp: 0.06, hFwd: 0.58, fPitch: 90, palm: 90 },
      end: { d: 1, hOut: 0.26, hUp: 0.16, hFwd: 0.02, fPitch: 160, palm: 90 },
    },
  }),
  motion('band-pull-apart', {
    repSeconds: 2.8, hands: 'both', elbows: 'out', view: 'front', links: [['band', 'L', 'R']],
    poses: {
      start: { d: 0, hOut: 0.06, hUp: -0.02, hFwd: 0.6, fPitch: 90, palm: 0 },
      end: { d: 1, hOut: 0.56, hUp: -0.02, hFwd: 0.08, fPitch: 90, fYaw: 75, palm: 0 },
    },
  }),
  ...[['pull-up', 0, 0.32], ['chin-up', 180, 0.18], ['assisted-pull-up', 0, 0.3]].map(([id, palm, out]) =>
    motion(id, {
      repSeconds: 3.6, view: 'three', anchor: { point: 'hips', at: [0, 1.05, 0] }, hands: 'both', frame: 'room', elbows: 'out',
      framing: [0, 1.5, 0], kit: [['bar', PULL_BAR_Y, 0.04]],
      ...(id === 'assisted-pull-up' ? { links: [['band', [0.06, PULL_BAR_Y, 0.04], ['off', 'ankleL', [0, -0.04, 0.03]]], ['band', [-0.06, PULL_BAR_Y, 0.04], ['off', 'ankleL', [0, -0.04, 0.03]]]] } : {}),
      poses: {
        start: { d: 0, ...hanging, ...hangBar(PULL_BAR_Y, palm, out) },
        end: { d: 1, ...hanging, ...torso(-8), lift: 0.48, ...hangBar(PULL_BAR_Y, palm, out) },
      },
    }),
  ),
  motion('straight-arm-pulldown', {
    repSeconds: 3.4, timeline: ARC, hands: 'both', view: 'side', load: 'cableBar', framing: [0, 1.1, 0.4],
    kit: [['cableTower', 0, 2.05, 1.05]], links: [['cable', [0, 2.05, 1.05], 'hands']],
    poses: {
      start: { d: 0, ...torso(20), hOut: 0.12, hUp: 0.26, hFwd: 0.5, fPitch: 120, palm: 0 },
      mid: { d: 0.6, ...torso(20), hOut: 0.12, hUp: -0.2, hFwd: 0.56, fPitch: 80, palm: 0 },
      end: { d: 1, ...torso(20), hOut: 0.12, hUp: -0.56, hFwd: 0.14, fPitch: 10, palm: 0 },
    },
  }),
  ...[['hammer-curl', 90, 'dumbbells'], ['band-curl', 180, null]].map(([id, palm, load]) =>
    motion(id, {
      repSeconds: 3.4, hands: 'both', load: load ?? 'handles', timeline: ARC,
      ...(load ? {} : { links: ['L', 'R'].map((s) => ['band', ['floor', ['mix', 'ankle' + s, 'toe' + s, 0.5], 0.02], s]) }),
      poses: {
        start: { ...STAND, ...sides(palm) },
        mid: { d: 0.6, ...sides(palm, { hUp: -0.42, hFwd: 0.3, fPitch: 80 }) },
        end: { d: 1, ...sides(palm, { hUp: -0.12, hFwd: 0.2, fPitch: 150 }) },
      },
    }),
  ),
  // One dumbbell held upright in both hands, palms under its top head. The elbows point at the
  // ceiling beside the head while the forearms lower it behind the head, then straighten.
  motion('overhead-tricep-extension', {
    repSeconds: 3.4, framing: [0, 1.1, 0], hands: 'both', load: 'cupped', grip: 'soft', elbows: 'up', view: 'side',
    poses: {
      start: { d: 0, hOut: -0.13, hUp: 0.56, hFwd: 0.05, fPitch: 270, palm: 0 },
      end: { d: 1, hOut: -0.13, hUp: 0.1, hFwd: -0.14, fPitch: 270, palm: 0 },
    },
    mistakes: [
      { id: 'arch', view: 'side', delta: { pelvis: -9, spine: -17, chest: -23, head: -6 } },
      { id: 'short', view: 'side', delta: { hUp: 0.2, hFwd: 0.08 } },
    ],
  }),
  motion('skull-crusher', {
    repSeconds: 3.4, view: 'three', anchor: ON_BENCH, framing: [0, 0.75, -0.2], kit: benchKit, hands: 'both', load: 'barbell', elbows: 'forward',
    poses: {
      start: { d: 0, ...lying, hOut: 0.06, hUp: 0.06, hFwd: 0.58, fPitch: 100, palm: 0 },
      end: { d: 1, ...lying, hOut: 0.06, hUp: 0.3, hFwd: 0.2, fPitch: 200, palm: 0 },
    },
  }),
  motion('tricep-pushdown', {
    repSeconds: 3, hands: 'both', view: 'side', load: 'cableBar', framing: [0, 1.15, 0.2],
    kit: [['cableTower', 0, 2.05, 0.5]], links: [['cable', [0, 2.05, 0.5], 'hands']],
    poses: {
      start: { d: 0, ...torso(10), hOut: 0.06, hUp: -0.26, hFwd: 0.28, fPitch: 100, palm: 0 },
      end: { d: 1, ...torso(10), hOut: 0.08, hUp: -0.56, hFwd: 0.12, fPitch: 10, palm: 0 },
    },
  }),
  motion('rear-delt-fly', {
    repSeconds: 3.2, hands: 'both', load: 'dumbbells', frame: 'world', elbows: 'out', view: 'three',
    poses: {
      start: { d: 0, ...torso(70), thigh: -20, shin: 12, hOut: 0.04, hUp: -0.55, hFwd: 0.06, fPitch: 0, palm: 90 },
      end: { d: 1, ...torso(70), thigh: -20, shin: 12, hOut: 0.54, hUp: -0.12, hFwd: 0.02, fPitch: 0, fYaw: 80, palm: 0 },
    },
  }),
  motion('shrug', {
    repSeconds: 2.6, hands: 'both', load: 'dumbbells', frame: 'world',
    // The shoulders rise straight up towards the ears; the arms stay long, so the hands ride up with them.
    poses: { start: { d: 0, ...sides(90) }, end: { d: 1, ...sides(90), shrug: 0.06 } },
  }),
  motion('farmer-carry', {
    repSeconds: 1.2, timeline: CYCLE, anchor: HIPS, hands: 'both', load: 'dumbbells', frame: 'world', view: 'side',
    poses: { a: { d: 0.8, ...walk('L'), ...sides(90) }, b: { d: 0.8, ...walk('R'), ...sides(90) } },
  }),
  motion('suitcase-carry', {
    repSeconds: 1.2, timeline: CYCLE, anchor: HIPS, hands: 'R', load: 'kettlebell', frame: 'world', view: 'front',
    poses: {
      a: { d: 0.8, ...walk('L'), bend: 4, uarmL: -14, farmL: -24, ...sides(90) },
      b: { d: 0.8, ...walk('R'), bend: 4, uarmL: 12, farmL: -10, ...sides(90) },
    },
  }),
];

void reachForward;
