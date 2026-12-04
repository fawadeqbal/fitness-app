// Automatic skinning for the BodyParts3D meshes: which bones may move each part,
// and smooth weights from the distance to each bone's segment.

const BLEND_M = 0.022;          // falloff distance for blending between bones
const ARM_REACH_M = 0.04;       // trunk muscles only follow the arm near the shoulder
const ARM_DROP_M = 0.12;
const GRID_CELL_M = 0.03;
const FINGER_BONE = /^(thumb|index|middle|ring|little)\d/;
export const FINGER_BLEND_M = 0.004;   // fingers sit close together: blend tightly so each tendon follows its own finger

/** Bone for a rigid skeletal part, from its anatomical label and side. */
export function boneForBone(label, side) {
  const l = label.toLowerCase();
  if (/femur/.test(l)) return 'thigh' + side;
  if (/tibia|fibula|patella/.test(l)) return 'shin' + side;
  if (/toe|talus|calcaneus|navicular|cuneiform|cuboid|metatarsal|sesamoid/.test(l)) return 'foot' + side;
  if (/humerus/.test(l)) return 'uarm' + side;
  if (/radius|ulna/.test(l)) return 'farm' + side;
  if (/finger|thumb|metacarpal|scaphoid|lunate|triquetral|pisiform|trapez|capitate|hamate/.test(l)) return 'hand' + side;
  if (/hip bone|sacrum|coccyx|fifth lumbar|fourth lumbar/.test(l)) return 'pelvis';
  if (/lumbar/.test(l)) return 'spine';
  if (/cervical|atlas|axis|frontal|parietal|occipital|temporal|sphenoid|mandible|maxilla|zygomatic|nasal|ethmoid|lacrimal|palatine|concha/.test(l)) return 'head';
  return 'chest';
}

/** Bones a muscle group may follow (a muscle spans the joints it crosses). */
export function bonesForMuscle(group, s, allBones) {
  switch (group) {
    case 'quads': case 'adductors': case 'hamstrings': case 'hipflex': return ['pelvis', 'thigh' + s, 'shin' + s];
    case 'glutes': return ['pelvis', 'thigh' + s];
    case 'calves': case 'tibialis': return ['thigh' + s, 'shin' + s, 'foot' + s];
    case 'core': case 'erectors': return ['pelvis', 'spine', 'chest'];
    case 'lats': return ['pelvis', 'spine', 'chest', 'uarm' + s];
    case 'pecs': case 'delts': return ['chest', 'uarm' + s];
    case 'traps': case 'neck': return ['chest', 'head'];
    case 'face': return ['head'];
    case 'biceps': case 'triceps': return ['chest', 'uarm' + s, 'farm' + s];
    case 'forearms': return ['uarm' + s, 'farm' + s, 'hand' + s, ...allBones.filter(n => FINGER_BONE.test(n) && n.endsWith(s))];
    default: return allBones;
  }
}

export function createWeigher(THREE, segments, boneIndex, shoulder) {
  const tmp = new THREE.Vector3(), ab = new THREE.Vector3();
  const segDist = (p, a, b) => {
    ab.copy(b).sub(a);
    const t = THREE.MathUtils.clamp(tmp.copy(p).sub(a).dot(ab) / ab.lengthSq(), 0, 1);
    return tmp.copy(a).addScaledVector(ab, t).distanceTo(p);
  };
  const sx = Math.abs(shoulder.x), sy = shoulder.y;
  /** Writes up to 4 bone indices and weights for point p into the out arrays at offset o. */
  return function weigh(p, names, limitArm, outI, outW, o, blend = BLEND_M) {
    const c = [];
    for (const n of names) {
      if (limitArm && n.startsWith('uarm') && !(Math.abs(p.x) > sx - ARM_REACH_M && p.y > sy - ARM_DROP_M)) continue;
      let d = Infinity;
      for (const [a, b] of segments[n]) d = Math.min(d, segDist(p, a, b));
      c.push([d, boneIndex[n]]);
    }
    c.sort((x, y) => x[0] - y[0]);
    const top = c.slice(0, 4).map(([d, i]) => [Math.exp(-(d - c[0][0]) / blend), i]);
    const sum = top.reduce((a, x) => a + x[0], 0);
    for (let k = 0; k < 4; k++) { outI[o + k] = top[k] ? top[k][1] : 0; outW[o + k] = top[k] ? top[k][0] / sum : 0; }
  };
}

/** Skin copies the weights of the nearest muscle or bone vertex underneath it. */
export function transferToSkin(groups, fallback) {
  const grid = new Map(), key = (x, y, z) => `${x},${y},${z}`, cell = v => Math.floor(v / GRID_CELL_M);
  for (const g in groups) {
    if (g === 'skin') continue;
    for (const e of groups[g]) for (let i = 0; i < e.m.vn; i += 2) {
      const k = key(cell(e.pos[i * 3]), cell(e.pos[i * 3 + 1]), cell(e.pos[i * 3 + 2]));
      let a = grid.get(k); if (!a) grid.set(k, (a = [])); a.push(e, i);
    }
  }
  for (const e of groups.skin || []) for (let i = 0; i < e.m.vn; i++) {
    const x = e.pos[i * 3], y = e.pos[i * 3 + 1], z = e.pos[i * 3 + 2];
    let best = null, bd = Infinity;
    for (let r = 1; r <= 3 && !best; r++)
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) {
        const a = grid.get(key(cell(x) + dx, cell(y) + dy, cell(z) + dz)); if (!a) continue;
        for (let k = 0; k < a.length; k += 2) {
          const f = a[k], j = a[k + 1];
          const d = (f.pos[j * 3] - x) ** 2 + (f.pos[j * 3 + 1] - y) ** 2 + (f.pos[j * 3 + 2] - z) ** 2;
          if (d < bd) { bd = d; best = [f, j]; }
        }
      }
    if (best) for (let k = 0; k < 4; k++) { e.si[i * 4 + k] = best[0].si[best[1] * 4 + k]; e.sw[i * 4 + k] = best[0].sw[best[1] * 4 + k]; }
    else fallback(x, y, z, e.si, e.sw, i * 4);
  }
}
