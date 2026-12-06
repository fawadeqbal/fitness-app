// Hands and kit for library motions (see library/README.md). A pose may place each hand
// relative to its own shoulder, in the torso's frame, and aim the hand; the arm reaches it with
// two-bone IK, the fingers take the motion's grip, and any load sits exactly in the hand.
// Static kit (mat, box, bench, bar) is placed from the motion's own numbers.
//
// Hand keys in a pose (all numbers, so poses blend; add L or R for one side):
//   hOut, hUp, hFwd  grip point from the shoulder in metres: out to the side, up, forward
//   fPitch           where the fingers point: 0 down, 90 forward, 180 up
//   fYaw             turns the fingers out to the side (+) or across the body (-)
//   palm             0 palm back (overhand at the sides), 90 palms in (neutral), 180 palm forward
// The palm turns with the fingers: palm 0 faces back when hanging, down when reaching forward
// and forward overhead, as an overhand grip does. A motion's `frame: 'world'` measures the hand
// from the shoulder in the room instead of the torso (rows, carries, anything that hangs).
import { SIZES } from './props.js';
import { createGymKit } from './gym-kit.js';

const DEG = Math.PI / 180;
const SIDES = [['L', 1], ['R', -1]];
// Elbow directions in the torso frame (x out to the side, y up, z forward).
const POLES = {
  back: [0.25, -0.4, -1], // curls, rows, presses from the sides
  out: [1, -0.3, -0.2], // presses, pull-ups, flies
  tucked: [0.85, -0.55, -0.3], // bench presses: elbows about 45-60 degrees from the sides, not flared to a T
  down: [0.3, -1, 0.1], // overhead work, elbows under the hands
  forward: [0.2, -0.3, 1], // front raises, hugging a load
  up: [0.2, 1, 0.3], // overhead extensions, elbows pointing at the ceiling
  wide: [1, 0.3, 0.6], // hands behind the head, elbows opened wide to the sides
};
const RADIUS = { dumbbells: SIZES.dumbbell.handleR, dumbbell: SIZES.dumbbell.handleR, kettlebell: SIZES.bell.handleR, barbell: SIZES.bar.r, bar: 0.016, handle: 0.017,
  handles: 0.017, cableBar: 0.014, ropeGrip: 0.02, abWheel: 0.014, medBall: 0.07, cupped: 0.004 };
const PULL_UP_BAR_R = 0.016;
/** How far behind the bar its uprights stand (m). */
const PULL_UP_POST_BACK_M = 0.45;
/** A cupped dumbbell's handle centre sits this far under the palms: half its handle. */
const CUPPED_DROP_M = SIZES.dumbbell.handleLen / 2;
/** Loads held in both hands (or one): placed at the middle of the grips, along the line between them. */
const BETWEEN_HANDS = new Set(['barbell', 'kettlebell', 'cableBar', 'ropeGrip', 'medBall', 'abWheel']);

export function createReach(THREE, scene, body, props, machines) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const B = body.B;
  const gym = createGymKit(THREE, scene, body, props.kitParts);
  const loads = { dumbbellL: props.dumbbell(), dumbbellR: props.dumbbell(), kettlebell: props.kettlebell(), barbell: props.barbell() };
  Object.values(loads).forEach((o) => {
    o.visible = false;
    scene.add(o);
  });
  Object.assign(loads, gym.makeLoads());
  const statics = new Map();
  let current = null;

  const q = new THREE.Quaternion(), sh = V(), along = V();
  const grips = { L: {}, R: {} };
  const key = (pose, k, s) => pose[k + s] ?? pose[k] ?? 0;

  /** Grip point and hand directions for one side, in world space. */
  function gripFor(pose, s, sg, motion) {
    B['uarm' + s].getWorldPosition(sh);
    // Torso frame follows the chest; world frame only turns with the body (hands that hang or
    // reach for the floor); room frame is fixed in the room (bars, handles, the floor).
    if (motion.frame === 'torso') B.chest.getWorldQuaternion(q);
    else q.setFromAxisAngle(V(0, 1, 0), (pose.turn ?? 0) * DEG);
    const offset = V(sg * key(pose, 'hOut', s), key(pose, 'hUp', s), key(pose, 'hFwd', s));
    const at = motion.frame === 'room' ? offset : offset.applyQuaternion(q).add(sh);
    const pitch = key(pose, 'fPitch', s) * DEG, roll = key(pose, 'palm', s) * DEG, yaw = sg * key(pose, 'fYaw', s) * DEG;
    const fingers = V(0, -Math.cos(pitch), Math.sin(pitch));
    const base = V(0, -Math.sin(pitch), -Math.cos(pitch));
    const palm = base.multiplyScalar(Math.cos(roll)).add(V(-sg * Math.sin(roll), 0, 0));
    const turn = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
    fingers.applyQuaternion(turn).applyQuaternion(q);
    palm.applyQuaternion(turn).applyQuaternion(q);
    const pole = V(...(POLES[motion.elbows] || POLES.back));
    pole.x *= sg;
    pole.normalize().applyQuaternion(q);
    return { grip: { at, fingers, palm, curl: motion.grip || 'power', radius: RADIUS[motion.load] ?? RADIUS.handle }, pole };
  }

  /** Points a load's long (x) axis along `dir`, keeping its up as close to world up as it can. */
  function aim(obj, dir, up = V(0, 1, 0)) {
    const xAxis = dir.clone().normalize(), z = V().crossVectors(xAxis, up);
    if (z.lengthSq() < 1e-6) z.set(0, 0, 1);
    z.normalize();
    const y = V().crossVectors(z, xAxis);
    obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, y, z));
  }

  /** Builds (once) the static kit a motion names. */
  function staticsFor(motion) {
    if (!motion.kit?.length) return [];
    if (statics.has(motion.id)) return statics.get(motion.id);
    const made = motion.kit.map((piece) => {
      const [name, a = 0, b = 0, c = 0, e = 0] = piece;
      if (name === 'mat') return props.mat({ fromZ: a, toZ: b }).group;
      if (name === 'box') return props.plyoBox({ centre: V(0, a, b) }).group;
      if (name === 'bench') return machines.bench({ top: a, fromZ: b, toZ: c, x: e }).group;
      if (name === 'bar') return pullUpBar(a, b);
      if (name === 'dipBars') return dipBars(a, b);
      return gym.build(piece);
    }).filter(Boolean);
    made.forEach((g) => scene.add(g));
    statics.set(motion.id, made);
    return made;
  }

  /**
   * A fixed overhead bar at height `y`, `z` metres in front of the body's line. Its uprights stand
   * behind the body, joined to the bar's ends by arms, so no post hides the body from the side.
   */
  function pullUpBar(y, z) {
    const g = new THREE.Group(), { part, cyl, alongX } = props.kitParts, postZ = z - PULL_UP_POST_BACK_M;
    part(g, alongX(cyl(PULL_UP_BAR_R, 1.3)), 'steel', 0, y, z, 0);
    for (const sg of [1, -1]) {
      part(g, cyl(0.03, y + 0.1), 'frame', sg * 0.65, (y + 0.1) / 2, postZ, sg);
      part(g, cyl(0.025, PULL_UP_POST_BACK_M).rotateX(Math.PI / 2), 'frame', sg * 0.65, y, (z + postZ) / 2, sg);
    }
    return g;
  }

  /** Parallel bars at height `y`, `half` metres either side of the body. */
  function dipBars(y, half) {
    const g = new THREE.Group(), { part, cyl } = props.kitParts;
    for (const sg of [1, -1]) {
      part(g, cyl(0.02, 0.9).rotateX(Math.PI / 2), 'steel', sg * half, y, 0.05, sg);
      for (const z of [-0.35, 0.45]) part(g, cyl(0.025, y), 'frame', sg * half, y / 2, z, sg);
    }
    return g;
  }

  /** Shows a library motion's kit and hides everything else (null hides all). */
  function setMotion(motion) {
    if (current) staticsFor(current).forEach((g) => (g.visible = false));
    current = motion;
    planted.clear();
    for (const k in loads) loads[k].visible = false;
    gym.updateLinks([], grips, 0);
    if (!motion) return;
    staticsFor(motion).forEach((g) => (g.visible = true));
  }

  /**
   * Hands planted on the floor (or a box) stay where they first landed: under the shoulders at
   * the start of the rep, `hOut`/`hFwd` from there, palms flat at `surface` metres.
   */
  const planted = new Map();
  function plantFor(pose, s, sg, motion) {
    const id = motion.id + s;
    if (!planted.has(id)) {
      B['uarm' + s].getWorldPosition(sh);
      const at = V(sh.x + sg * key(pose, 'hOut', s), (motion.surface ?? 0) + 0.02, sh.z + key(pose, 'hFwd', s));
      planted.set(id, at);
    }
    const yaw = (sg * key(pose, 'fYaw', s) + (pose.turn ?? 0)) * DEG;
    const fingers = V(Math.sin(yaw), 0, Math.cos(yaw)), pole = V(sg * 0.5, 0.6, -0.6).normalize();
    return { grip: { at: planted.get(id), fingers, palm: V(0, -1, 0), curl: 'flat', radius: 0.004 }, pole };
  }

  /** Puts the hands (and the load in them) where the pose says, then the moving kit. Call after applyPose. */
  function update(pose, t = 0) {
    const motion = current;
    if (!motion) return;
    // Kit that moves through the rep (a stair machine's steps).
    for (const g of staticsFor(motion)) g.userData.animate?.(t);
    if (!motion.hands) {
      body.root.updateMatrixWorld(true);
      gym.updateLinks(motion.links, grips, t);
      return;
    }
    const sides = motion.hands === 'both' ? SIDES : SIDES.filter(([s]) => s === motion.hands);
    body.root.updateMatrixWorld(true);
    for (const [s, sg] of sides) {
      const { grip, pole } = motion.plant ? plantFor(pose, s, sg, motion) : gripFor(pose, s, sg, motion);
      Object.assign(grips[s], grip);
      body.reachArm(s, grips[s], pole);
    }
    placeLoad(motion, sides);
    gym.updateLinks(motion.links, grips, t);
  }

  /** The middle of the two shoulders, in the room. */
  function shoulderMid() {
    const a = B.uarmL.getWorldPosition(V()), b = B.uarmR.getWorldPosition(V());
    return a.add(b).multiplyScalar(0.5);
  }

  function placeLoad(motion, sides) {
    const { load } = motion;
    if (load === 'dumbbells' || load === 'dumbbell' || load === 'handles') {
      for (const [s] of sides) {
        const obj = loads[(load === 'handles' ? 'handle' : 'dumbbell') + s], g = grips[s];
        obj.visible = true;
        obj.position.copy(g.at);
        // The handle runs across the palm.
        aim(obj, along.crossVectors(g.fingers, g.palm), g.fingers.clone().negate());
      }
    } else if (load === 'cupped') {
      // One dumbbell hanging upright from both palms, which hold it under its top head.
      const obj = loads.dumbbellL;
      obj.visible = true;
      obj.position.copy(grips.L.at).add(grips.R.at).multiplyScalar(0.5);
      obj.position.y -= CUPPED_DROP_M;
      aim(obj, V(0, 1, 0), V(0, 0, 1));
    } else if (BETWEEN_HANDS.has(load)) {
      const obj = loads[load];
      obj.visible = true;
      const both = sides.length === 2, one = grips[sides[0][0]];
      obj.position.copy(both ? grips.L.at.clone().add(grips.R.at).multiplyScalar(0.5) : one.at);
      // A swung load (a kettlebell swing) floats in line with the arms, away from the shoulders;
      // everything else hangs straight down from the hands.
      const up = motion.loadAlongArms ? shoulderMid().sub(obj.position) : V(0, 1, 0);
      // Held in both hands it runs from hand to hand; in one hand, across the palm.
      aim(obj, both ? along.subVectors(grips.L.at, grips.R.at) : along.crossVectors(one.fingers, one.palm), up);
    }
  }

  return { setMotion, update };
}
