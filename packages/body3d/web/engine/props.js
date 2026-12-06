// Gym and home equipment built from simple shapes at real-world sizes (metres).
// Every builder returns a THREE.Group; static pieces are sized from measurements of the
// lifter's own movement, so they fit any body and any exercise that uses them.
import { equipment as EQ } from './tokens.js';

export const SIZES = {
  bar: { len: 2.2, r: 0.0145, sleeveR: 0.025, sleeveFrom: 0.66, collarR: 0.03 },
  plate: { r: 0.225, t: 0.055, hubR: 0.05, firstX: 0.72 },
  bell: { r: 0.088, hornX: 0.065, handleR: 0.012, handleTop: 0.055, drop: 0.15 },
  dumbbell: { headR: 0.06, headLen: 0.11, handleLen: 0.13, handleR: 0.016 },
  rack: { x: 0.62, tube: 0.075, h: 2.25, ahead: 0.55, armLen: 1.05, hookDrop: 0.06, safetyGap: 0.07 },
  smith: { railX: 0.62, railR: 0.02, frameX: 0.78, frameZ: 0.42, h: 2.2 },
  box: { w: 0.6, d: 0.5 },
  mat: { w: 0.61, len: 1.83, t: 0.006 },
};
const NEAR_SIDE = 0.55, FADED = 0.18;

export function createProps(THREE) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  // Materials per side so the side nearest the camera can fade out of the way.
  const finish = { steel: [EQ.steel, 1, 0.3], rubber: [EQ.rubber, 0, 0.85], iron: [EQ.iron, 0.55, 0.5], wood: [EQ.wood, 0, 0.75],
    hole: [EQ.hole, 0, 0.9], frame: [EQ.frameLight, 0.4, 0.5], accent: [EQ.accent, 0.2, 0.45], mat: [EQ.mat, 0, 0.95] };
  const mats = { L: {}, R: {}, C: {} };
  for (const side in mats) for (const k in finish) {
    const [color, metalness, roughness] = finish[k];
    mats[side][k] = new THREE.MeshStandardMaterial({ color, metalness, roughness, transparent: true });
  }
  const sideOf = x => (x > 0.3 ? 'L' : x < -0.3 ? 'R' : 'C');
  function part(group, geo, key, x = 0, y = 0, z = 0, sideX = x) {
    const m = new THREE.Mesh(geo, mats[sideOf(sideX)][key]); m.position.set(x, y, z); group.add(m); return m;
  }
  const alongX = geo => geo.rotateZ(Math.PI / 2);
  const cyl = (r, len, seg = 32) => new THREE.CylinderGeometry(r, r, len, seg);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const { bar: BAR, plate: PLATE, bell: KB, dumbbell: DB, rack: RACK, smith: SMITH, box: BOX, mat: MAT } = SIZES;

  /** Olympic barbell with a 20 kg plate each side; origin at the bar's centre. */
  function barbell() {
    const g = new THREE.Group();
    part(g, alongX(cyl(BAR.r, BAR.sleeveFrom * 2)), 'steel');
    for (const sg of [1, -1]) {
      const sleeve = BAR.len / 2 - BAR.sleeveFrom;
      part(g, alongX(cyl(BAR.sleeveR, sleeve)), 'steel', sg * (BAR.sleeveFrom + sleeve / 2), 0, 0);
      part(g, alongX(cyl(BAR.collarR, 0.03)), 'steel', sg * (BAR.sleeveFrom + 0.015), 0, 0);
      part(g, alongX(cyl(PLATE.r, PLATE.t, 64)), 'rubber', sg * (PLATE.firstX + PLATE.t / 2), 0, 0);
      part(g, alongX(cyl(PLATE.hubR, PLATE.t + 0.004)), 'steel', sg * (PLATE.firstX + PLATE.t / 2), 0, 0);
      part(g, alongX(cyl(BAR.collarR + 0.008, 0.04)), 'accent', sg * (PLATE.firstX + PLATE.t + 0.02), 0, 0);
    }
    return g;
  }

  /** Kettlebell; origin at the middle of the handle, bell hanging below. */
  function kettlebell() {
    const g = new THREE.Group(), profile = [];
    for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 16; profile.push(new THREE.Vector2(Math.max(KB.r * Math.cos(a) * (i < 2 ? 0.85 : 1), 0.001), KB.r * Math.sin(a) * 0.92)); }
    part(g, new THREE.LatheGeometry(profile, 40), 'iron', 0, -KB.drop, 0);
    const foot = -KB.drop + KB.r * 0.6;
    const handle = new THREE.CatmullRomCurve3([V(-KB.hornX, foot, 0), V(-KB.hornX - 0.008, KB.handleTop * 0.4, 0), V(-KB.hornX + 0.01, KB.handleTop, 0),
      V(KB.hornX - 0.01, KB.handleTop, 0), V(KB.hornX + 0.008, KB.handleTop * 0.4, 0), V(KB.hornX, foot, 0)]);
    part(g, new THREE.TubeGeometry(handle, 48, KB.handleR, 12), 'iron');
    return g;
  }

  /** Hex dumbbell held along the x axis; origin at the handle's centre. */
  function dumbbell() {
    const g = new THREE.Group();
    part(g, alongX(cyl(DB.handleR, DB.handleLen + 0.02, 16)), 'steel');
    for (const sg of [1, -1]) part(g, alongX(cyl(DB.headR, DB.headLen, 6)), 'rubber', sg * (DB.handleLen + DB.headLen) / 2, 0, 0, 0);
    return g;
  }

  /** Half rack in front of the bar path, J-hooks just under the start height, safety arms under the bottom. */
  function rack({ top, bottom }) {
    const g = new THREE.Group(), zf = top.z + RACK.ahead, t = RACK.tube, hookY = top.y - RACK.hookDrop, armY = bottom.y - BAR.sleeveR - RACK.safetyGap;
    for (const sg of [1, -1]) {
      const x = sg * RACK.x;
      part(g, box(t, RACK.h, t), 'frame', x, RACK.h / 2, zf);
      part(g, box(t, t * 0.6, RACK.armLen + 0.5), 'frame', x, t * 0.3, zf - (RACK.armLen + 0.5) / 2 + 0.25);
      part(g, box(t * 0.8, t * 0.8, RACK.armLen), 'frame', x, armY, zf - RACK.armLen / 2);
      const hook = part(g, box(t * 0.7, 0.03, 0.09), 'accent', x, hookY, zf - t / 2 - 0.045);
      part(g, box(t * 0.7, 0.06, 0.015), 'accent', x, hookY + 0.03, hook.position.z - 0.045);
    }
    part(g, box(RACK.x * 2 + t, t, t), 'frame', 0, RACK.h - t / 2, zf);
    return { group: g };
  }

  /** Smith machine with its rails laid along the bar's own path; `slide(p)` keeps the bar on the rails. */
  function smith({ top, bottom }) {
    const g = new THREE.Group(), u = top.clone().sub(bottom).normalize(), t = RACK.tube;
    const onRail = y => bottom.clone().addScaledVector(u, (y - bottom.y) / u.y);
    const lo = onRail(0.05), hi = onRail(SMITH.h - 0.08), mid = lo.clone().add(hi).multiplyScalar(0.5), tilt = Math.atan2(u.z, u.y), zc = mid.z;
    for (const sg of [1, -1]) {
      part(g, cyl(SMITH.railR, lo.distanceTo(hi), 20), 'steel', sg * SMITH.railX, mid.y, mid.z).rotation.x = tilt;
      const stop = onRail(bottom.y - 0.06);
      part(g, cyl(0.045, 0.05, 24), 'accent', sg * SMITH.railX, stop.y, stop.z);
      for (const dz of [-SMITH.frameZ, SMITH.frameZ]) part(g, box(t, SMITH.h, t), 'frame', sg * SMITH.frameX, SMITH.h / 2, zc + dz);
      part(g, box(t, t, SMITH.frameZ * 2 + t), 'frame', sg * SMITH.frameX, SMITH.h, zc);
      part(g, box(t, t * 0.6, SMITH.frameZ * 2 + 0.3), 'frame', sg * SMITH.frameX, t * 0.3, zc);
      part(g, box(SMITH.frameX - SMITH.railX, t * 0.6, t * 0.6), 'frame', sg * (SMITH.frameX + SMITH.railX) / 2, SMITH.h - 0.1, hi.z);
      part(g, box(SMITH.frameX - SMITH.railX, t * 0.6, t * 0.6), 'frame', sg * (SMITH.frameX + SMITH.railX) / 2, t * 0.3, lo.z);
    }
    for (const dz of [-SMITH.frameZ, SMITH.frameZ]) part(g, box(SMITH.frameX * 2 + t, t, t), 'frame', 0, SMITH.h, zc + dz);
    const carriages = [1, -1].map(sg => { const c = part(g, box(0.07, 0.12, 0.07), 'frame', sg * SMITH.railX, 0, 0); c.rotation.x = tilt; return c; });
    // Projects the traps onto the rails. Measure along the rails before moving p, or the bar
    // stays at the bottom of the squat for the whole rep.
    function slide(p) {
      const along = p.clone().sub(bottom).dot(u);
      p.copy(bottom).addScaledVector(u, along);
      carriages.forEach(c => { c.position.y = p.y; c.position.z = p.z; });
    }
    return { group: g, slide };
  }

  /** Plyo box with hand-holes; `centre` is the middle of its top face. */
  function plyoBox({ centre }) {
    const g = new THREE.Group(), h = centre.y, geo = box(BOX.w, h, BOX.d);
    part(g, geo, 'wood', 0, h / 2, centre.z);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: EQ.woodEdge }));
    edges.position.set(0, h / 2, centre.z); g.add(edges);
    for (const sg of [1, -1]) part(g, new THREE.CircleGeometry(0.05, 24).scale(1.8, 0.7, 1), 'hole', sg * (BOX.w / 2 + 0.001), h * 0.78, centre.z, sg * 0.5).rotation.y = sg * Math.PI / 2;
    return { group: g };
  }

  /** Exercise mat between two points along z. */
  function mat({ fromZ, toZ }) {
    const g = new THREE.Group(), len = Math.max(MAT.len, toZ - fromZ + 0.2);
    part(g, box(MAT.w, MAT.t, len), 'mat', 0, MAT.t / 2, (fromZ + toZ) / 2);
    return { group: g };
  }

  /** Fades the props on the camera's side so they never hide the body. */
  function fadeNear(camPos) {
    const k = camPos.x / Math.max(camPos.length(), 1e-6);
    for (const side of ['L', 'R']) {
      const near = side === 'L' ? k > NEAR_SIDE : k < -NEAR_SIDE;
      for (const key in mats[side]) { const m = mats[side][key]; m.opacity = near ? FADED : 1; m.depthWrite = !near; }
    }
  }
  const setFrameColour = c => { for (const side in mats) mats[side].frame.color.set(c); };

  return { barbell, kettlebell, dumbbell, rack, smith, plyoBox, mat, fadeNear, setFrameColour, kitParts: { part, box, cyl, alongX, V, mats } };
}
