// Puts an exercise variation's equipment in the scene and the hands on it.
// A variation describes its kit as data (see exercises/README.md):
//   hold:  how the load is held: 'barBack' | 'goblet' | 'barHang' | 'dumbbellsHang' | 'bellHang' | 'handsDown'
//          | 'pulldown' (cable bar overhead) | 'press' (dumbbells pressed from the chest) | none
//   scene: 'rack' | 'smith' | 'seatBox' | 'handBox' | 'mat' | 'pulldown' | 'legPress' | 'bench'
// Static pieces are sized from measurements of the variation's own start and end poses.
import { createProps, SIZES } from './props.js';
import { createMachines } from './machines.js';

// Where loads sit on the body in the rest pose (world metres).
const TRAPS_REST = [0, 1.35, -0.105], HORNS_REST = [0, 1.33, 0.2], UPPER_CHEST_REST = [0, 1.31, 0.2];
const GRIP_ALONG_M = 0.085, GRIP_OUT_M = 0.03, SEAT_SINK_M = 0.02, REACH_SLACK = 0.995;
const OVERHEAD_REACH = 1.08, HAND_SPREAD_M = 0.07, PALM_ON_SURFACE_M = 0.02, PALM_AHEAD_M = 0.06, MAT_MARGIN_M = 0.25;

export function createEquipment(THREE, scene, body) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const props = createProps(THREE), machines = createMachines(THREE, props.kitParts), B = body.B;
  const anchorAt = rest => { const o = new THREE.Object3D(); B.chest.add(o); o.position.set(...rest).sub(body.joints.thorax); return o; };
  const traps = anchorAt(TRAPS_REST), horns = anchorAt(HORNS_REST), upperChest = anchorAt(UPPER_CHEST_REST);
  const world = o => o.getWorldPosition(V());

  // Moving loads, shared by every variation.
  const load = { barbell: props.barbell(), kettlebell: props.kettlebell(), dumbbellL: props.dumbbell(), dumbbellR: props.dumbbell(), latBar: machines.latBar() };
  Object.values(load).forEach(o => { o.visible = false; scene.add(o); });
  const LOADS_FOR = { barBack: ['barbell'], barHang: ['barbell'], goblet: ['kettlebell'], bellHang: ['kettlebell'], dumbbellsHang: ['dumbbellL', 'dumbbellR'], press: ['dumbbellL', 'dumbbellR'], pulldown: ['latBar'] };

  function lowestGlutePoint() {
    const glutes = body.meshes.glutes, n = glutes.geometry.attributes.position.count, hipZ = world(B.pelvis).z, p = V();
    let seat = null;
    for (let i = 0; i < n; i++) {
      glutes.getVertexPosition(i, p);
      if (Math.abs(p.x) < 0.12 && p.z < hipZ && (!seat || p.y < seat.y)) seat = p.clone();
    }
    return seat;
  }

  /** Measures the variation's start and end poses. `applyAt(name)` poses the body. */
  function measure(kit, applyAt) {
    const feet = () => world(B.footL).add(world(B.footR)).multiplyScalar(0.5);
    const endPose = applyAt('end');
    const m = { bottom: world(traps), seat: kit.scene?.includes('seatBox') ? lowestGlutePoint() : null, chestEnd: world(upperChest), footEnd: feet(), torsoDeg: endPose.chest };
    applyAt('start');
    Object.assign(m, { top: world(traps), shoulderL: world(B.uarmL), shoulderR: world(B.uarmR), head: world(B.head), toe: world(B.footL), knee: world(B.shinL),
      hip: world(B.thighL), footStart: feet(), seatAt: body.anchorWorld('seat'), backAt: body.anchorWorld('back') });
    const shoulderY = (m.shoulderL.y + m.shoulderR.y) / 2;
    m.barTop = V(0, shoulderY + body.armLen.L * OVERHEAD_REACH, m.shoulderL.z + 0.08);
    m.barBottom = V(0, m.chestEnd.y, m.barTop.z + (m.chestEnd.z - m.barTop.z) * 0.6);
    return m;
  }

  function build(kit, applyAt) {
    const m = measure(kit, applyAt), built = { kit, statics: [], targets: null };
    const surfaceY = kit.scene?.includes('handBox') ? kit.handBoxM : 0;
    if (kit.hold === 'handsDown') {
      const at = (sh, sg) => V(sh.x + sg * HAND_SPREAD_M, surfaceY + PALM_ON_SURFACE_M, sh.z + PALM_AHEAD_M);
      built.targets = { L: at(m.shoulderL, 1), R: at(m.shoulderR, -1) };
    }
    for (const piece of kit.scene || []) {
      let made;
      if (piece === 'rack') made = props.rack(m);
      if (piece === 'smith') { made = props.smith(m); built.slide = made.slide; }
      if (piece === 'seatBox') made = props.plyoBox({ centre: V(0, m.seat.y - SEAT_SINK_M, m.seat.z + 0.12 - SIZES.box.d / 2) });
      if (piece === 'handBox') made = props.plyoBox({ centre: V(0, kit.handBoxM, built.targets.L.z + 0.05) });
      if (piece === 'mat') made = props.mat({ fromZ: Math.min(m.toe.z, m.knee.z) - MAT_MARGIN_M, toZ: m.head.z + MAT_MARGIN_M });
      if (piece === 'pulldown') { made = machines.pulldown({ ...m, seat: m.seatAt }); built.barAt = made.barAt; }
      if (piece === 'legPress') made = machines.legPress({ ...m, seat: m.seatAt });
      if (piece === 'bench') made = machines.bench({ top: m.backAt.y, fromZ: m.head.z - 0.2, toZ: m.backAt.z + 0.2 });
      if (made.update) (built.dynamic ||= []).push(made.update);
      made.group.visible = false; scene.add(made.group); built.statics.push(made.group);
    }
    return built;
  }

  const cache = new Map();
  let cur = null;
  /** Shows the kit for one variation; builds it the first time (applyAt is only used then). */
  function setVariant(key, kit, applyAt) {
    cur?.statics.forEach(g => { g.visible = false; });
    if (!cache.has(key)) cache.set(key, build(kit || {}, applyAt));
    cur = cache.get(key);
    cur.statics.forEach(g => { g.visible = true; });
    const shown = LOADS_FOR[cur.kit.hold] || [];
    for (const k in load) load[k].visible = shown.includes(k);
  }

  const grips = { L: {}, R: {} }, p = V(), sh = V();
  const POLES = {
    bar: { L: V(0.35, -1, -0.5).normalize(), R: V(-0.35, -1, -0.5).normalize() },
    bell: { L: V(0.3, -1, 0.05).normalize(), R: V(-0.3, -1, 0.05).normalize() },
    hang: { L: V(0.25, 0, -1).normalize(), R: V(-0.25, 0, -1).normalize() },
    push: { L: V(0.5, 0.6, -0.6).normalize(), R: V(-0.5, 0.6, -0.6).normalize() },
    pull: { L: V(1, -0.6, 0.1).normalize(), R: V(-1, -0.6, 0.1).normalize() },
    // Elbows out and towards the feet (about 45-60 degrees from the sides), not flared into a T.
    press: { L: V(1, -0.7, 0.75).normalize(), R: V(-1, -0.7, 0.75).normalize() },
  };
  // Hand directions per hold: where the fingers point and which way the palm faces.
  const UP = V(0, 1, 0), DOWN = V(0, -1, 0), FWD = V(0, 0, 1), BACK = V(0, 0, -1);
  const bothSides = fn => { fn('L', 1); fn('R', -1); };
  const set = (s, at, fingers, palm, curl, radius) => Object.assign(grips[s], { at, fingers, palm, curl, radius });

  /** Places the moving load for the current pose and puts the hands on it. Call after applyPose. */
  function update(d = 0) {
    const kit = cur?.kit;
    if (cur?.dynamic) { body.root.updateMatrixWorld(true); const state = { d, feet: world(B.footL).add(world(B.footR)).multiplyScalar(0.5), barAt: cur.barAt?.(d) }; cur.dynamic.forEach(fn => fn(state)); }
    if (!kit?.hold) return false;
    if (kit.hold === 'pulldown') {
      // Overhand on the lat bar, palms forward, elbows down and out.
      p.copy(cur.barAt(d)); load.latBar.position.copy(p);
      bothSides((s, sg) => set(s, V(sg * kit.gripX, p.y, p.z), V(0, 1, -0.2), FWD, 'power', 0.019));
      body.reachArms(grips, POLES.pull);
      return true;
    }
    if (kit.hold === 'press') {
      // Dumbbells over the shoulders, palms towards the feet, lowered to the sides of the lower chest.
      bothSides((s, sg) => {
        B['uarm' + s].getWorldPosition(sh);
        set(s, sh.clone().add(V(sg * (0.03 + 0.15 * d), 0.6 - 0.39 * d, 0.03 + 0.09 * d)), UP, FWD, 'power', SIZES.dumbbell.handleR);
      });
      body.reachArms(grips, POLES.press);
      load.dumbbellL.position.copy(grips.L.at); load.dumbbellR.position.copy(grips.R.at);
      return true;
    }
    if (kit.hold === 'barBack') {
      // Palms face forward on the bar behind the neck, fingers wrap over the top.
      traps.getWorldPosition(p); cur.slide?.(p);
      load.barbell.position.copy(p);
      bothSides((s, sg) => set(s, V(p.x + sg * kit.gripX, p.y, p.z), V(0, 1, -0.25), FWD, 'power', SIZES.bar.r));
      body.reachArms(grips, POLES.bar);
    } else if (kit.hold === 'goblet') {
      // Palms face each other on the horns, fingers wrap round the front.
      horns.getWorldPosition(p); load.kettlebell.position.copy(p);
      bothSides((s, sg) => set(s, V(p.x + sg * SIZES.bell.hornX, p.y - 0.02, p.z), V(0, 0.35, 1), V(-sg, 0, 0), 'hook', SIZES.bell.handleR));
      body.reachArms(grips, POLES.bell);
    } else if (kit.hold === 'handsDown') {
      // Palms flat, fingers forward and a little out.
      bothSides((s, sg) => set(s, cur.targets[s], V(sg * 0.15, 0, 1), DOWN, 'flat', 0.004));
      body.reachArms(grips, POLES.push);
    } else {
      // Hanging loads, overhand: arms straight, palms towards the body, load over the midfoot.
      const radius = kit.hold === 'bellHang' ? SIZES.bell.handleR : kit.hold === 'barHang' ? SIZES.bar.r : SIZES.dumbbell.handleR;
      bothSides((s, sg) => {
        B['uarm' + s].getWorldPosition(sh);
        const wristZ = kit.lineZ + GRIP_OUT_M, dx = sg * kit.gripX - sh.x, dz = wristZ - sh.z, reach = body.armLen[s] * REACH_SLACK;
        const wristY = sh.y - Math.sqrt(Math.max(reach * reach - dx * dx - dz * dz, 1e-4));
        set(s, V(sg * kit.gripX, wristY - GRIP_ALONG_M, kit.lineZ), DOWN, BACK, 'power', radius);
      });
      body.reachArms(grips, POLES.hang);
      const y = (grips.L.at.y + grips.R.at.y) / 2;
      if (kit.hold === 'dumbbellsHang') { load.dumbbellL.position.copy(grips.L.at); load.dumbbellR.position.copy(grips.R.at); }
      else load[kit.hold === 'barHang' ? 'barbell' : 'kettlebell'].position.set(0, y, kit.lineZ);
    }
    return true;
  }

  return { setVariant, update, fadeNear: props.fadeNear, setTheme: props.setFrameColour };
}
