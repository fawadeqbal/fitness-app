// Our own gym kit for library motions, built from simple shapes so the bundle stays small.
//
// Static pieces come from a motion's `kit` tuples (see build). Moving pieces come from its
// `links`: each one is drawn every frame between two points, so cables, bands, ropes, straps,
// machine pads and levers follow the body. A link is [kind, from, to, opts?] where a point is
//   [x, y, z]                      a fixed point in the room (metres)
//   'L' | 'R' | 'hands'            a grip point, or the middle of both grips
//   'kneeL', 'ankleR', 'toeL' ...  a joint (hip, knee, ankle, toe, shoulder, elbow, wrist)
//   ['mix', a, b, f]               f of the way from point a to point b
//   ['off', a, [dx, dy, dz]]       point a moved in the room
//   ['floor', a, y]                point a dropped (or raised) to height y
// opts: { wave: metres } ripples a rope along its length as the rep plays (battle ropes);
//       { swing: metres } turns a rope round the line between its ends (a skipping rope).
import { equipment as EQ } from './tokens.js';

const DEG = Math.PI / 180;
/** Radius (m) and finish of each kind of link. */
const LINKS = {
  cable: [0.004, 'steel'], band: [0.009, 'accent'], rope: [0.016, 'rubber'], strap: [0.012, 'frame'],
  skip: [0.004, 'rubber'], pad: [0.05, 'pad'], roller: [0.075, 'pad'], wheel: [0.11, 'rubber'], lever: [0.02, 'frame'], post: [0.03, 'frame'],
};
const JOINT_BONE = { hip: 'pelvis', knee: 'shin', ankle: 'foot', toe: 'foot', shoulder: 'chest', elbow: 'farm', wrist: 'hand' };
const SEGMENTS = 10;
/** Where a treadmill's deck ends behind the body (m). */
const TREADMILL_BACK_Z = -1.1;
/** Length of an adjustable bench's back pad (m). */
const BENCH_BACK_LEN_M = 0.8;

export function createGymKit(THREE, scene, body, kitParts) {
  const { part, box, cyl, alongX, V, mats } = kitParts;
  const pad = new THREE.MeshStandardMaterial({ color: EQ.rubber, metalness: 0, roughness: 0.7 });
  const finishOf = (k) => (k === 'pad' ? pad : mats.C[k]);
  const B = body.B, J = body.joints;
  const unitCyl = cyl(1, 1, 16);

  // ---- Points -------------------------------------------------------------------------
  const tmp = V();
  function jointAt(name) {
    const m = /^(hip|knee|ankle|toe|shoulder|elbow|wrist)([LR])$/.exec(name);
    if (!m) return null;
    const [, j, s] = m, bone = JOINT_BONE[j] === 'pelvis' || JOINT_BONE[j] === 'chest' ? B[JOINT_BONE[j]] : B[JOINT_BONE[j] + s];
    return bone.localToWorld(J[j + s].clone().sub(bone.userData.rest));
  }
  function point(spec, grips) {
    if (Array.isArray(spec)) {
      if (typeof spec[0] === 'number') return V(...spec);
      const [op, a, b, f] = spec;
      if (op === 'mix') return point(a, grips).lerp(point(b, grips), f);
      if (op === 'off') return point(a, grips).add(V(...b));
      if (op === 'floor') { const p = point(a, grips); p.y = b; return p; }
    }
    if (spec === 'hands') return grips.L.at.clone().add(grips.R.at).multiplyScalar(0.5);
    if (spec === 'L' || spec === 'R') return grips[spec].at.clone();
    return jointAt(spec) ?? tmp.set(0, 0, 0).clone();
  }

  // ---- Moving links -------------------------------------------------------------------
  const pool = [];
  let used = 0;
  function segment(a, b, r, key) {
    if (used === pool.length) { const m = new THREE.Mesh(unitCyl, pad); scene.add(m); pool.push(m); }
    const m = pool[used++], d = V().subVectors(b, a), len = d.length();
    m.visible = len > 1e-4;
    m.material = finishOf(key);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.scale.set(r, len, r);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
  /** A link as a chain of segments, so ropes can ripple or swing. */
  function link([kind, from, to, opts = {}], grips, t) {
    const [r, key] = LINKS[kind], a = point(from, grips), b = point(to, grips);
    if (!opts.wave && !opts.swing) return segment(a, b, r, key);
    const axis = V().subVectors(b, a).normalize();
    const side = V().crossVectors(axis, V(0, 1, 0)).normalize();
    const up = V().crossVectors(side, axis);
    let prev = a;
    for (let i = 1; i <= SEGMENTS; i++) {
      const f = i / SEGMENTS, p = a.clone().lerp(b, f), bow = Math.sin(Math.PI * f);
      if (opts.wave) p.addScaledVector(up, opts.wave * bow * Math.sin(2 * Math.PI * (2 * t * 2 - f * 2)));
      if (opts.swing) {
        const ang = 2 * Math.PI * t;
        p.addScaledVector(up, -opts.swing * bow * Math.cos(ang)).addScaledVector(side, opts.swing * bow * Math.sin(ang));
      }
      segment(prev, p, r, key);
      prev = p;
    }
  }
  function updateLinks(links, grips, t) {
    used = 0;
    for (const l of links || []) link(l, grips, t);
    for (let i = used; i < pool.length; i++) pool[i].visible = false;
  }

  // ---- Static kit ---------------------------------------------------------------------
  const frame = (g, w, h, d, x, y, z) => part(g, box(w, h, d), 'frame', x, y, z);
  const padBox = (g, w, h, d, x, y, z) => { const m = new THREE.Mesh(box(w, h, d), pad); m.position.set(x, y, z); g.add(m); return m; };

  /** A cable tower at `z`, `x` to the side, with its pulley at height `y`. */
  function cableTower(x, y, z) {
    const g = new THREE.Group();
    frame(g, 0.12, 2.2, 0.12, x, 1.1, z);
    frame(g, 0.5, 0.06, 0.5, x, 0.03, z);
    part(g, cyl(0.06, 0.03).rotateX(Math.PI / 2), 'steel', x, y, z);
    part(g, box(0.18, 0.5, 0.1), 'iron', x, 0.35, z + (z > 0 ? -0.12 : 0.12));
    return g;
  }
  /** A padded seat at height `y`, with a back rest leaning `tilt` degrees, behind `backZ`. */
  function machineSeat(y, backZ = -0.25, tilt = 10) {
    const g = new THREE.Group();
    padBox(g, 0.4, 0.08, 0.45, 0, y - 0.04, backZ + 0.25);
    const back = padBox(g, 0.36, 0.6, 0.08, 0, y + 0.32, backZ);
    back.rotation.x = -tilt * DEG;
    frame(g, 0.08, y - 0.08, 0.08, 0, (y - 0.08) / 2, backZ + 0.25);
    frame(g, 0.6, 0.05, 0.9, 0, 0.025, backZ + 0.3);
    return g;
  }
  /**
   * An adjustable bench: a flat seat with its top at `seatY`, hinged at `hingeZ` to a back pad
   * raised `deg` degrees from the floor behind it (incline presses).
   */
  function adjustableBench(seatY, hingeZ, deg) {
    const g = new THREE.Group(), tilt = deg * DEG, half = BENCH_BACK_LEN_M / 2, thick = 0.07;
    padBox(g, 0.3, thick, 0.42, 0, seatY - thick / 2, hingeZ + 0.21);
    // The back pad's top face runs from the hinge up and back; `normal` is the way it faces.
    const up = V(0, Math.sin(tilt), -Math.cos(tilt)), normal = V(0, Math.cos(tilt), Math.sin(tilt));
    const mid = V(0, seatY, hingeZ).addScaledVector(up, half).addScaledVector(normal, -thick / 2);
    padBox(g, 0.3, thick, BENCH_BACK_LEN_M, mid.x, mid.y, mid.z).rotation.x = tilt;
    // Frame: a rail on the floor, a post under the seat and a strut under the back pad.
    frame(g, 0.12, 0.05, 1.3, 0, 0.025, hingeZ - 0.3);
    frame(g, 0.07, seatY - thick, 0.07, 0, (seatY - thick) / 2, hingeZ + 0.2);
    const strut = mid.clone().addScaledVector(normal, -thick);
    frame(g, 0.06, strut.y, 0.06, 0, strut.y / 2, strut.z);
    return g;
  }
  /** Rack uprights `half` metres either side of the middle at `z`, with J-hooks for the bar at `hookY`. */
  function uprights(half, hookY, z) {
    const g = new THREE.Group();
    for (const sg of [1, -1]) {
      frame(g, 0.07, hookY + 0.25, 0.07, sg * half, (hookY + 0.25) / 2, z);
      frame(g, 0.05, 0.1, 0.1, sg * half, hookY - 0.05, z + 0.07);
      frame(g, 0.3, 0.04, 0.4, sg * half, 0.02, z);
    }
    return g;
  }
  /** A treadmill whose deck (and console) tips up `inclineDeg` at the front, pivoting on its back end. */
  function treadmill(inclineDeg = 0) {
    const g = new THREE.Group(), deck = new THREE.Group(), backZ = TREADMILL_BACK_Z, tilt = inclineDeg * DEG;
    frame(deck, 0.8, 0.12, 1.9, 0, 0.06, 0.95);
    part(deck, box(0.56, 0.02, 1.6), 'rubber', 0, 0.13, 0.95);
    for (const sg of [1, -1]) frame(deck, 0.05, 1.1, 0.05, sg * 0.38, 0.6, 1.82);
    frame(deck, 0.8, 0.3, 0.1, 0, 1.2, 1.82);
    deck.position.z = backZ;
    deck.rotation.x = -tilt;
    g.add(deck);
    // The lift under the front end.
    const lift = 1.9 * Math.sin(tilt);
    if (lift > 0.01) frame(g, 0.7, lift, 0.08, 0, lift / 2, backZ + 1.9 * Math.cos(tilt) - 0.1);
    return g;
  }
  /** A spin bike: seat at height `seatY`, cranks at `crank` [y, z], bars at `bars` [y, z]. */
  function bike(seatY, crank, bars, seatZ = -0.03) {
    const g = new THREE.Group();
    frame(g, 0.5, 0.05, 1.1, 0, 0.025, 0.1);
    frame(g, 0.06, seatY - 0.06, 0.06, 0, (seatY - 0.06) / 2, seatZ - 0.02);
    padBox(g, 0.18, 0.06, 0.26, 0, seatY, seatZ);
    const stem = V(0, bars[0], bars[1]), base = V(0, 0.05, 0.42);
    const len = stem.distanceTo(base), mid = stem.clone().add(base).multiplyScalar(0.5);
    const post = frame(g, 0.06, len, 0.06, mid.x, mid.y, mid.z);
    post.rotation.x = Math.atan2(stem.z - base.z, stem.y - base.y);
    part(g, alongX(cyl(0.016, 0.46)), 'steel', 0, bars[0], bars[1]);
    part(g, cyl(0.24, 0.05).rotateZ(Math.PI / 2), 'iron', 0, crank[0] + 0.06, crank[1] + 0.32);
    part(g, alongX(cyl(0.03, 0.2)), 'steel', 0, crank[0], crank[1]);
    return g;
  }
  /** An elliptical along z: console at the front, flywheel at the back; pedals and arms are links. */
  function elliptical() {
    const g = new THREE.Group();
    frame(g, 0.5, 0.06, 1.6, 0, 0.03, 0);
    frame(g, 0.1, 1.2, 0.1, 0, 0.6, 0.66);
    frame(g, 0.36, 0.2, 0.08, 0, 1.24, 0.68).rotation.x = -0.4;
    part(g, cyl(0.24, 0.14).rotateZ(Math.PI / 2), 'iron', 0, 0.36, -0.62);
    return g;
  }
  /** A rowing machine along z: flywheel at the front, rail behind. */
  function rower() {
    const g = new THREE.Group();
    frame(g, 0.12, 0.08, 2.2, 0, 0.12, -0.2);
    part(g, cyl(0.22, 0.12).rotateZ(Math.PI / 2), 'iron', 0, 0.34, 0.95);
    for (const sg of [1, -1]) part(g, box(0.12, 0.02, 0.3).rotateX(-0.9), 'rubber', sg * 0.1, 0.24, 0.66);
    return g;
  }
  /** A flat wall facing the body, its face at `z`. */
  function wall(z) {
    const g = new THREE.Group();
    part(g, box(2.4, 2.4, 0.12), 'frame', 0, 1.2, z + (z < 0 ? -0.06 : 0.06));
    return g;
  }
  /** A door frame in the plane `z`, `half` metres each side of the middle. */
  function doorway(z, half = 0.45) {
    const g = new THREE.Group();
    for (const sg of [1, -1]) part(g, box(0.12, 2.1, 0.2), 'wood', sg * (half + 0.06), 1.05, z, sg);
    part(g, box(half * 2 + 0.24, 0.12, 0.2), 'wood', 0, 2.16, z, 0);
    return g;
  }
  /**
   * Endless stairs for climbing in place: `n` steps of `rise` by `run`, the first starting `run` behind
   * the body. Like a stair machine's, they sink one step every half rep (two steps a rep), so a foot
   * standing on one rides down with it while the other foot climbs to the next.
   */
  function stairMachine(n = 5, rise = 0.18, run = 0.28) {
    const g = new THREE.Group(), steps = [];
    for (let i = 0; i < n; i++) {
      const step = new THREE.Group();
      part(step, box(0.9, 0.04, run), 'wood', 0, -0.02, run / 2);
      part(step, box(0.9, rise, 0.03), 'wood', 0, -rise / 2, 0.015);
      g.add(step);
      steps.push(step);
    }
    for (const sg of [1, -1]) frame(g, 0.05, 0.05, n * run + 0.3, sg * 0.5, 0.025, (n * run) / 2 - run);
    g.userData.animate = (t) => {
      const f = (2 * t) % 1;
      steps.forEach((step, i) => step.position.set(0, rise * (i + 1 - f), run * (i - 1 - f)));
    };
    g.userData.animate(0);
    return g;
  }
  /** A 45-degree back extension bench: hip pad at `hip` [y, z], ankle pad at `ankle` [y, z]. */
  function hyperBench(hip, ankle) {
    const g = new THREE.Group();
    const [hy, hz] = hip, [ay, az] = ankle;
    padBox(g, 0.38, 0.08, 0.3, 0, hy, hz).rotation.x = -45 * DEG;
    part(g, alongX(cyl(0.05, 0.36)), 'rubber', 0, ay, az);
    const rail = V(0, hy, hz).distanceTo(V(0, 0.05, az - 0.2));
    const r = frame(g, 0.08, rail, 0.08, 0, (hy + 0.05) / 2, (hz + az - 0.2) / 2);
    r.rotation.x = Math.atan2(hz - (az - 0.2), hy - 0.05);
    frame(g, 0.6, 0.05, 1.3, 0, 0.025, (hz + az) / 2);
    return g;
  }
  /**
   * Hack squat: two rails leaning back `deg` from vertical that meet the floor at `railZ`, and a foot
   * plate centred at [`plateY`, `plateZ`] tilted `plateTilt` degrees toes-up. The back and shoulder
   * pads are links that ride on the body.
   */
  function hackSquat(deg = 20, railZ = -0.24, plateY = 0.06, plateZ = 0.1, plateTilt = 0) {
    const g = new THREE.Group(), lean = deg * DEG, h = 1.9;
    for (const sg of [1, -1]) {
      const r = frame(g, 0.06, h, 0.06, sg * 0.3, (h / 2) * Math.cos(lean), railZ - (h / 2) * Math.sin(lean));
      r.rotation.x = -lean;
    }
    const plate = part(g, box(0.7, 0.04, 0.5), 'steel', 0, plateY, plateZ);
    plate.rotation.x = -plateTilt * DEG;
    frame(g, 0.5, plateY, 0.06, 0, plateY / 2, plateZ);
    const backZ = railZ - h * Math.sin(lean) - 0.05, frontZ = plateZ + 0.25;
    frame(g, 0.9, 0.05, frontZ - backZ, 0, 0.025, (frontZ + backZ) / 2);
    return g;
  }
  /** A post (band or rope anchor) at [x, z] up to height `y`. */
  function anchorPost(x, y, z) {
    const g = new THREE.Group();
    frame(g, 0.08, y + 0.05, 0.08, x, (y + 0.05) / 2, z);
    frame(g, 0.4, 0.04, 0.4, x, 0.02, z);
    return g;
  }

  const BUILD = { cableTower, machineSeat, adjustableBench, uprights, treadmill, bike, elliptical, rower, wall, doorway, stairMachine, hyperBench, hackSquat, anchorPost };
  /** Builds one static piece from a kit tuple, or null when the name is not ours. */
  function build([name, ...args]) {
    return BUILD[name] ? BUILD[name](...args) : null;
  }

  // ---- Hand-held kit ------------------------------------------------------------------
  /** Loads that sit between (or in) the hands; origin at the middle, long axis along x. */
  function makeLoads() {
    const g = (fn) => { const o = new THREE.Group(); fn(o); o.visible = false; scene.add(o); return o; };
    return {
      cableBar: g((o) => part(o, alongX(cyl(0.014, 0.5)), 'steel')),
      ropeGrip: g((o) => { for (const sg of [1, -1]) part(o, alongX(cyl(0.02, 0.12)), 'rubber', sg * 0.06, 0, 0); }),
      medBall: g((o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), mats.C.rubber); o.add(m); }),
      abWheel: g((o) => {
        part(o, alongX(cyl(0.012, 0.36)), 'steel');
        part(o, alongX(cyl(0.11, 0.07, 32)), 'rubber');
      }),
      handleL: g((o) => part(o, alongX(cyl(0.017, 0.13)), 'rubber')),
      handleR: g((o) => part(o, alongX(cyl(0.017, 0.13)), 'rubber')),
    };
  }

  return { build, updateLinks, makeLoads, point };
}
