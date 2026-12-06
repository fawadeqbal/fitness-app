// Gym machines and benches, sized from measurements of the lifter's own start and end
// positions. Each builder returns { group, update?(state) } where update moves the parts
// that travel with the rep (cable, weight stack, sled).
import { SIZES } from './props.js';

const STACK = { plates: 12, plateH: 0.022, gap: 0.004, w: 0.36, d: 0.16, liftM: 0.32 };
const COLUMN = { tube: 0.1, h: 2.4 };
const PAD = { t: 0.07, w: 0.34 };

export function createMachines(THREE, kp) {
  const { part, box, cyl, alongX, V } = kp;

  /** Lat pulldown: seat, thigh rollers, weight stack in front, pulley above the bar's path. */
  function pulldown({ barTop, barBottom, seat, knee, hip }) {
    const g = new THREE.Group(), t = COLUMN.tube, colZ = Math.max(knee.z + 0.32, 0.72), beamY = COLUMN.h - t / 2;
    part(g, box(0.42, PAD.t, 0.42), 'rubber', 0, seat.y - PAD.t / 2, seat.z + 0.04);
    part(g, box(0.08, seat.y - PAD.t, 0.08), 'frame', 0, (seat.y - PAD.t) / 2, seat.z + 0.04);
    const roller = hip.clone().lerp(knee, 0.85).add(V(0, 0.13, 0));
    for (const sg of [1, -1]) part(g, alongX(cyl(0.055, 0.2)), 'rubber', sg * 0.12, roller.y, roller.z, 0);
    part(g, box(0.05, roller.y, 0.05), 'frame', 0, roller.y / 2, roller.z + 0.08);
    part(g, box(0.5, 0.06, colZ - seat.z + 0.3), 'frame', 0, 0.03, (colZ + seat.z) / 2);
    for (const sg of [1, -1]) part(g, box(t, COLUMN.h, t), 'frame', sg * 0.26, COLUMN.h / 2, colZ);
    part(g, box(0.62, t, t), 'frame', 0, beamY, colZ);
    part(g, box(t, t, colZ - barTop.z + 0.1), 'frame', 0, beamY, (colZ + barTop.z) / 2);
    const pulley = V(0, beamY - 0.12, barTop.z);
    part(g, alongX(cyl(0.07, 0.03)), 'steel', 0, pulley.y, pulley.z);
    // Weight stack: the top plates lift with the bar.
    const stack = new THREE.Group(); g.add(stack);
    const moving = new THREE.Group(); stack.add(moving);
    for (let i = 0; i < STACK.plates; i++) {
      const y = 0.12 + i * (STACK.plateH + STACK.gap);
      part(i >= STACK.plates - 5 ? moving : stack, box(STACK.w, STACK.plateH, STACK.d), 'iron', 0, y, colZ - t);
    }
    for (const sg of [1, -1]) part(g, cyl(0.012, 1.7), 'steel', sg * 0.1, 0.95, colZ - t);
    const cable = part(g, cyl(0.004, 1, 8), 'steel', 0, 0, 0);
    const dir = V();
    function update({ d, barAt }) {
      moving.position.y = d * STACK.liftM;
      dir.copy(pulley).sub(barAt);
      cable.scale.y = dir.length(); cable.position.copy(barAt).addScaledVector(dir, 0.5);
      cable.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    }
    return { group: g, update, barAt: d => barTop.clone().lerp(barBottom, d) };
  }

  /** 45° leg press: seat and backrest, sled on rails laid along the feet's own path, plates on the sled. */
  function legPress({ seat, hip, torsoDeg, footStart, footEnd }) {
    const g = new THREE.Group(), u = footStart.clone().sub(footEnd).normalize();
    const rad = THREE.MathUtils.degToRad(torsoDeg), up = V(0, Math.cos(rad), Math.sin(rad)), back = V(0, Math.sin(rad), -Math.cos(rad));
    part(g, box(PAD.w + 0.1, PAD.t, 0.42), 'rubber', 0, seat.y - PAD.t / 2, seat.z + 0.06);
    const rest = part(g, box(PAD.w + 0.1, 0.75, PAD.t), 'rubber', 0, 0, 0);
    rest.position.copy(hip).addScaledVector(up, 0.36).addScaledVector(back, 0.14); rest.rotation.x = rad;
    part(g, box(0.5, seat.y - PAD.t, 0.5), 'frame', 0, (seat.y - PAD.t) / 2, seat.z - 0.05);
    // Rails behind the foot plate.
    const n = V(0, -u.z, u.y), lo = footEnd.clone().addScaledVector(u, -0.25), hi = footStart.clone().addScaledVector(u, 0.6);
    const mid = lo.clone().add(hi).multiplyScalar(0.5).addScaledVector(n, -0.12), tilt = Math.atan2(u.z, u.y);
    for (const sg of [1, -1]) { const r = part(g, cyl(0.03, lo.distanceTo(hi), 16), 'steel', sg * 0.3, mid.y, mid.z, 0); r.rotation.x = tilt; }
    const legH = Math.max(mid.y - 0.05, 0.1);
    part(g, box(0.7, 0.08, 0.08), 'frame', 0, legH, mid.z);
    part(g, box(0.08, legH, 0.08), 'frame', 0, legH / 2, mid.z);
    part(g, box(0.8, 0.06, hi.z - seat.z + 0.6), 'frame', 0, 0.03, (hi.z + seat.z) / 2);
    // Sled: foot plate facing the lifter, with plates on its horns.
    const sled = new THREE.Group(); g.add(sled);
    part(sled, box(0.72, 0.6, 0.04), 'frame', 0, 0, 0);
    part(sled, box(0.7, 0.58, 0.01), 'accent', 0, 0, -0.025);
    for (const sg of [1, -1]) {
      part(sled, cyl(0.025, 0.25), 'steel', sg * 0.48, 0, 0.12).rotation.x = Math.PI / 2;
      part(sled, cyl(SIZES.plate.r, SIZES.plate.t, 48), 'rubber', sg * 0.48, 0, 0.1).rotation.x = Math.PI / 2;
    }
    sled.quaternion.setFromUnitVectors(V(0, 0, -1), u.clone().negate());
    const p = V();
    function update({ feet }) {
      p.copy(footEnd).addScaledVector(u, feet.clone().sub(footEnd).dot(u)).addScaledVector(u, 0.05);
      sled.position.copy(p);
    }
    return { group: g, update };
  }

  /** Flat bench under the back, from the hips to past the head. */
  function bench({ top, fromZ, toZ, x = 0 }) {
    const g = new THREE.Group(), len = toZ - fromZ, zc = (fromZ + toZ) / 2;
    g.position.x = x;
    part(g, box(0.3, PAD.t, len), 'rubber', 0, top - PAD.t / 2, zc);
    for (const z of [fromZ + 0.12, toZ - 0.12]) {
      part(g, box(0.08, top - PAD.t, 0.08), 'frame', 0, (top - PAD.t) / 2, z);
      part(g, box(0.45, 0.05, 0.08), 'frame', 0, 0.025, z);
    }
    part(g, box(0.08, 0.05, len - 0.2), 'frame', 0, top - PAD.t - 0.06, zc);
    return { group: g };
  }

  /** Lat pulldown bar with rubber grips; origin at its centre. */
  function latBar() {
    const g = new THREE.Group();
    part(g, alongX(cyl(0.014, 1.2)), 'steel', 0, 0, 0, 0);
    for (const sg of [1, -1]) part(g, alongX(cyl(0.019, 0.16)), 'rubber', sg * 0.48, 0, 0, 0);
    return g;
  }

  return { pulldown, legPress, bench, latBar };
}
