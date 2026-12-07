// Builds the app's body file (models/free-anatomy@2.json) from the Heatsy Body Model
// (https://github.com/heatsy-app/heatsy-body-model, CC BY-SA 4.0).
//
//   node scripts/build-heatsy-body.mjs <heatsy-body-model checkout> [out.json]
//
// What it does (the change list the licence asks for is in models/README.md):
// - splits the one skinned mesh into a mesh per muscle part and side, named and grouped the way the
//   player paints and names muscles; surfaces with no muscle (mannequin head, hands, feet, bones and
//   tendon-only surfaces) become the 'frame' group;
// - keeps Heatsy's skin weights, moved from its 56 bones onto the player's skeleton;
// - keeps its per-vertex fibre directions and tendon weights;
// - writes the joint centres, finger joints and contact points the player needs;
// - adds the BodyParts3D / Z-Anatomy skeleton of free-anatomy@1.json, refitted to this body
//   (scripts/refit-skeleton.mjs), for the skeleton and x-ray styles.
// The output is deterministic: the same checkout gives the same bytes.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { refitSkeleton } from './refit-skeleton.mjs';

const [heatsyDir, outFile = new URL('../models/free-anatomy@2.json', import.meta.url).pathname] =
  process.argv.slice(2);
if (!heatsyDir) {
  console.error(
    'Usage: node scripts/build-heatsy-body.mjs <heatsy-body-model checkout> [out.json]',
  );
  process.exit(1);
}
const GLB = join(heatsyDir, 'model/body_superficial.app5m.glb');
const VOCAB = join(heatsyDir, 'data/muscles.json');
const SKELETON_FROM = new URL('../models/free-anatomy@1.json', import.meta.url).pathname;
const EXPECTED_GLB_SHA256 = 'ce9859de013c2ee9713dbe3158275208b57be1b4ff31957eca87195b991c0ab1';

// ---- glTF reading ----------------------------------------------------------------------
const glbBytes = readFileSync(GLB);
{
  const { createHash } = await import('node:crypto');
  const sha = createHash('sha256').update(glbBytes).digest('hex');
  if (sha !== EXPECTED_GLB_SHA256)
    throw new Error(
      `Unexpected glb (sha256 ${sha}); update EXPECTED_GLB_SHA256 after checking the new model`,
    );
}
const jsonLen = glbBytes.readUInt32LE(12);
const gltf = JSON.parse(glbBytes.subarray(20, 20 + jsonLen).toString('utf8'));
const binStart = 20 + jsonLen + 8;
const glbBin = glbBytes.buffer.slice(
  glbBytes.byteOffset + binStart,
  glbBytes.byteOffset + glbBytes.length,
);
const TYPES = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
};
const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function accessor(i) {
  const a = gltf.accessors[i],
    view = gltf.bufferViews[a.bufferView],
    T = TYPES[a.componentType],
    n = SIZES[a.type];
  const start = (view.byteOffset || 0) + (a.byteOffset || 0),
    size = T.BYTES_PER_ELEMENT * n,
    stride = view.byteStride || size;
  // Rows can be padded (a 6-byte SHORT VEC3 sits in 8 bytes): copy each row out.
  const data = new T(a.count * n),
    bytes = new Uint8Array(data.buffer);
  for (let r = 0; r < a.count; r++)
    bytes.set(new Uint8Array(glbBin, start + r * stride, size), r * size);
  return { data, n, count: a.count, normalized: !!a.normalized };
}
const prim = gltf.meshes[0].primitives[0];
const A = Object.fromEntries(Object.entries(prim.attributes).map(([k, v]) => [k, accessor(v)]));
const index = accessor(prim.indices).data;
const unit = gltf.extras.app_model.position_unit_m;
const nv = A.POSITION.count;
const pos = Float64Array.from(A.POSITION.data, (v) => v * unit);
const skinJoints = gltf.skins[0].joints.map((i) => gltf.nodes[i].name);

// World position of every node's origin (the bones' heads), in metres.
const parent = {};
gltf.nodes.forEach((n, i) =>
  (n.children || []).forEach((c) => {
    parent[c] = i;
  }),
);
function localMatrix(n) {
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1],
    [sx, sy, sz] = n.scale || [1, 1, 1],
    t = n.translation || [0, 0, 0];
  return [
    [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y - z * w) * sy, 2 * (x * z + y * w) * sz, t[0]],
    [2 * (x * y + z * w) * sx, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z - x * w) * sz, t[1]],
    [2 * (x * z - y * w) * sx, 2 * (y * z + x * w) * sy, (1 - 2 * (x * x + y * y)) * sz, t[2]],
    [0, 0, 0, 1],
  ];
}
const mul = (a, b) =>
  a.map((r, i) => b[0].map((_, j) => r.reduce((s, _v, k) => s + a[i][k] * b[k][j], 0)));
const worldCache = {};
function worldMatrix(i) {
  if (worldCache[i]) return worldCache[i];
  const m = localMatrix(gltf.nodes[i]);
  return (worldCache[i] = i in parent ? mul(worldMatrix(parent[i]), m) : m);
}
const head = {};
gltf.nodes.forEach((n, i) => {
  const m = worldMatrix(i);
  head[n.name] = [m[0][3], m[1][3], m[2][3]];
});

// ---- Heatsy bones -> the player's skeleton -------------------------------------------------
const SIDE = { L: 'L', R: 'R' };
const FINGER = { thumb: 'thumb', index: 'index', middle: 'middle', ring: 'ring', pinky: 'little' };
function playerBone(name) {
  const [base, sfx] = name.split('.');
  const s = SIDE[sfx] || '';
  if (base === 'pelvis') return 'pelvis';
  if (base === 'spine_01') return 'spine';
  if (base === 'spine_02' || base === 'spine_03' || base === 'clavicle' || base === 'scapula')
    return 'chest';
  if (base === 'neck' || base === 'head') return 'head';
  if (base === 'upperarm') return 'uarm' + s;
  if (base === 'forearm' || base === 'forearm_twist') return 'farm' + s;
  if (base === 'hand') return 'hand' + s;
  if (base === 'thigh') return 'thigh' + s;
  if (base === 'shin') return 'shin' + s;
  if (base === 'foot' || base === 'toes') return 'foot' + s;
  const f = /^(thumb|index|middle|ring|pinky)_0([123])$/.exec(base);
  if (f) return `${FINGER[f[1]]}${Number(f[2]) - 1}${s}`;
  throw new Error(`No player bone for Heatsy bone ${name}`);
}
const BONES = ['pelvis', 'spine', 'chest', 'head'];
for (const s of ['L', 'R'])
  BONES.push(...['uarm', 'farm', 'hand', 'thigh', 'shin', 'foot'].map((b) => b + s));
for (const s of ['L', 'R'])
  for (const f of Object.values(FINGER)) for (let k = 0; k < 3; k++) BONES.push(`${f}${k}${s}`);
const boneIndex = Object.fromEntries(BONES.map((b, i) => [b, i]));
const jointToBone = skinJoints.map((n) => boneIndex[playerBone(n)]);

// Per vertex: up to 4 player bones with weights in 1/255ths that sum to exactly 255.
const skinIdx = new Uint8Array(nv * 4),
  skinW = new Uint8Array(nv * 4);
const J0 = A.JOINTS_0.data,
  W0 = A.WEIGHTS_0.data;
for (let v = 0; v < nv; v++) {
  const acc = new Map();
  for (let k = 0; k < 4; k++) {
    const w = W0[v * 4 + k];
    if (w) acc.set(jointToBone[J0[v * 4 + k]], (acc.get(jointToBone[J0[v * 4 + k]]) || 0) + w);
  }
  const top = [...acc].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 4);
  const sum = top.reduce((s, [, w]) => s + w, 0);
  let left = 255;
  top.forEach(([b, w], k) => {
    const q = k === top.length - 1 ? left : Math.round((w / sum) * 255);
    skinIdx[v * 4 + k] = b;
    skinW[v * 4 + k] = q;
    left -= q;
  });
}

// ---- Muscle parts -> the player's muscle groups ------------------------------------------
const vocab = JSON.parse(readFileSync(VOCAB, 'utf8'));
const muscleOf = Object.fromEntries(vocab.muscles.map((m) => [m.id, m]));
/** The player's groups follow the app's muscle list (see GROUP in web/player.js). */
const GROUP_OF_HEATSY = {
  neck: 'neck',
  shoulders: 'delts',
  chest: 'pecs',
  upper_back: 'traps',
  lower_back: 'erectors',
  abs: 'core',
  arms_front: 'biceps',
  arms_back: 'triceps',
  forearms: 'forearms',
  hands: 'forearms',
  glutes: 'glutes',
  hip_flexors: 'hipflex',
  quads: 'quads',
  adductors: 'adductors',
  hamstrings: 'hamstrings',
  calves: 'calves',
  shins: 'tibialis',
};
/** Parts the gym grouping puts somewhere other than their anatomical region. */
const GROUP_OF_PART = {
  levator_scapulae: 'traps',
  supraspinatus: 'lats',
  infraspinatus: 'lats',
  teres_minor: 'lats',
  subscapularis: 'lats',
  serratus_anterior: 'lats',
  latissimus_dorsi: 'lats',
  teres_major: 'lats',
  semispinalis: 'erectors',
  external_intercostals: 'core',
  internal_intercostals: 'core',
  innermost_intercostals: 'core',
  tensor_fasciae_latae: 'hipflex',
  anconeus: 'forearms',
  tibialis_posterior: 'tibialis',
  flexor_digitorum_longus: 'tibialis',
  flexor_hallucis_longus: 'tibialis',
};
function partInfo(partIndex) {
  const p = vocab.parts[partIndex],
    m = muscleOf[p.muscle];
  const name = (p.names || m.names).en.primary;
  return { group: GROUP_OF_PART[p.id] || GROUP_OF_HEATSY[m.group], name };
}

// ---- Split into one mesh per part and side ------------------------------------------------
const partId = A._PART_ID.data;
// Heatsy's superficial layer has no erector spinae: they lie under the lumbar surface and the
// latissimus' aponeurosis (the thoracolumbar fascia). The app's lower back paints that surface.
const LATS_KEYS = [1, 2].map(
  (side) => 1 + 2 * vocab.parts.findIndex((p) => p.id === 'latissimus_dorsi') + side - 1,
);
const ERECTOR_KEY = { L: 1000, R: 1001 };
const LOWER_BACK = { halfWidthM: 0.1, fromM: 0.88, toM: 1.12, behindM: -0.04 };
const LOWER_BACK_TENDON = 0.25;
function triKey(t) {
  const k = partId[index[t * 3]];
  if (partId[index[t * 3 + 1]] !== k || partId[index[t * 3 + 2]] !== k)
    throw new Error('A triangle spans two parts');
  if (k !== 0 && !LATS_KEYS.includes(k)) return k;
  const c = [0, 1, 2].map(
    (a) =>
      (pos[index[t * 3] * 3 + a] + pos[index[t * 3 + 1] * 3 + a] + pos[index[t * 3 + 2] * 3 + a]) /
      3,
  );
  const inside =
    Math.abs(c[0]) < LOWER_BACK.halfWidthM &&
    c[1] > LOWER_BACK.fromM &&
    c[1] < LOWER_BACK.toM &&
    c[2] < LOWER_BACK.behindM;
  return inside ? ERECTOR_KEY[c[0] >= 0 ? 'L' : 'R'] : k;
}
const byKey = new Map();
for (let t = 0; t < index.length / 3; t++) {
  const k = triKey(t);
  (byKey.get(k) || byKey.set(k, []).get(k)).push(t);
}

const r4 = (x) => Math.round(x * 1e4) / 1e4;

// ---- Joints, fingers and contact points ---------------------------------------------------
const P = (name) => head[name].map(r4);
const joints = { lumbar: P('spine_01'), thorax: P('spine_02'), neck: P('neck'), head: P('head') };
for (const s of ['L', 'R']) {
  Object.assign(joints, {
    ['hip' + s]: P('thigh.' + s),
    ['knee' + s]: P('shin.' + s),
    ['ankle' + s]: P('foot.' + s),
    ['toe' + s]: P('toes.' + s),
    ['shoulder' + s]: P('upperarm.' + s),
    ['elbow' + s]: P('forearm.' + s),
    ['wrist' + s]: P('hand.' + s),
  });
}
/** The far end of a bone: the furthest skinned vertex along it, for finger tips and toes. */
function boneEnd(boneName, from) {
  const j = skinJoints.indexOf(boneName),
    [hx, hy, hz] = head[boneName];
  const d = [hx - from[0], hy - from[1], hz - from[2]],
    len = Math.hypot(...d),
    u = d.map((x) => x / len);
  let best = 0;
  for (let v = 0; v < nv; v++) {
    let w = 0;
    for (let k = 0; k < 4; k++) if (J0[v * 4 + k] === j) w += W0[v * 4 + k];
    if (w < 128) continue;
    best = Math.max(
      best,
      (pos[v * 3] - hx) * u[0] + (pos[v * 3 + 1] - hy) * u[1] + (pos[v * 3 + 2] - hz) * u[2],
    );
  }
  return [hx + u[0] * best, hy + u[1] * best, hz + u[2] * best].map(r4);
}
const fingers = {};
for (const s of ['L', 'R']) {
  fingers[s] = {};
  for (const [hf, pf] of Object.entries(FINGER)) {
    const names = [1, 2, 3].map((k) => `${hf}_0${k}.${s}`);
    fingers[s][pf] = [...names.map(P), boneEnd(names[2], head[names[1]])];
  }
}
// Surface points that touch the floor or a bench, measured on this body.
function extreme(select, coord, pickMax) {
  let best = pickMax ? -Infinity : Infinity;
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3],
      y = pos[v * 3 + 1],
      z = pos[v * 3 + 2];
    if (select(x, y, z))
      best = pickMax ? Math.max(best, pos[v * 3 + coord]) : Math.min(best, pos[v * 3 + coord]);
  }
  return best;
}
const hipY = (joints.hipL[1] + joints.hipR[1]) / 2,
  hipZ = (joints.hipL[2] + joints.hipR[2]) / 2;
const SURFACE_INSET_M = 0.008;
const heelZ = extreme((x, y) => x > 0 && y < 0.06, 2, false) + SURFACE_INSET_M;
const backZ = extreme((x, y) => Math.abs(x) < 0.12 && Math.abs(y - (hipY - 0.02)) < 0.03, 2, false);
const frontZ = extreme((x, y) => Math.abs(x) < 0.1 && Math.abs(y - (hipY - 0.02)) < 0.03, 2, true);
const shoulderY = (joints.shoulderL[1] + joints.shoulderR[1]) / 2;
const upperBackZ = extreme(
  (x, y) => Math.abs(x) < 0.03 && Math.abs(y - shoulderY) < 0.01,
  2,
  false,
);
const upperFrontZ = extreme(
  (x, y) => Math.abs(x) < 0.05 && Math.abs(y - (shoulderY - 0.027)) < 0.01,
  2,
  true,
);
// A bar on the back rests on the traps, just behind the surface; a bar on the chest stops in front of it.
const BAR_BEHIND_M = 0.028,
  CHEST_CLEAR_M = 0.08;
const points = {
  heels: [joints.ankleL[0], 0.02, r4(heelZ)],
  seat: [0, r4(hipY - 0.1), r4(hipZ - 0.02)],
  back: [0, r4(hipY - 0.02), r4(backZ - 0.003)],
  front: [0, r4(hipY - 0.02), r4(frontZ + 0.003)],
  traps: [0, r4(shoulderY + 0.0125), r4(upperBackZ - BAR_BEHIND_M)],
  horns: [0, r4(shoulderY - 0.0075), r4(upperFrontZ + CHEST_CLEAR_M)],
  upperChest: [0, r4(shoulderY - 0.0275), r4(upperFrontZ + CHEST_CLEAR_M)],
};

// The skeleton for the skeleton and x-ray styles, refitted from the first body file.
const old = JSON.parse(readFileSync(SKELETON_FROM, 'utf8'));
const oldBin = Uint8Array.from(Buffer.from(old.bin, 'base64')).buffer;
const skeletonParts = refitSkeleton({ manifest: old, bin: oldBin }, joints, fingers);

// Positions are stored as 16-bit steps over the bounding box of the body and the skeleton.
const lo = [0, 1, 2].map((c) => {
  let m = Infinity;
  for (let v = 0; v < nv; v++) m = Math.min(m, pos[v * 3 + c]);
  return m;
});
const hi = [0, 1, 2].map((c) => {
  let m = -Infinity;
  for (let v = 0; v < nv; v++) m = Math.max(m, pos[v * 3 + c]);
  return m;
});
for (const b of skeletonParts)
  for (let i = 0; i < b.pos.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3], b.pos[i]);
    hi[i % 3] = Math.max(hi[i % 3], b.pos[i]);
  }
const sc = lo.map((l, c) => (hi[c] - l) / 65535);

const chunks = [];
let offset = 0;
function put(typed) {
  const pad = (4 - (offset % 4)) % 4;
  if (pad) {
    chunks.push(new Uint8Array(pad));
    offset += pad;
  }
  const at = offset,
    bytes = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength);
  chunks.push(bytes);
  offset += bytes.length;
  return at;
}

/**
 * A part's main fibre direction: the principal axis of its vertices' fibres (sign-free, so fibres
 * pointing either way along the muscle agree). One direction per part keeps the striation texture
 * steady; per-vertex directions wobble from vertex to vertex and read as grain.
 */
function fibreAxis(verts) {
  const M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const v of verts) {
    const f = [0, 1, 2].map((c) => A._FIBER.data[v * 3 + c] / 127);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M[r * 3 + c] += f[r] * f[c];
  }
  let a = [0.3, 0.9, 0.3];
  for (let it = 0; it < 64; it++) {
    const b = [0, 1, 2].map((r) => M[r * 3] * a[0] + M[r * 3 + 1] * a[1] + M[r * 3 + 2] * a[2]);
    const len = Math.hypot(...b) || 1;
    a = b.map((x) => x / len);
  }
  if (a[1] < 0) a = a.map((x) => -x);
  return a.map(r4);
}

const meshes = [];
const keys = [...byKey.keys()].sort((a, b) => a - b);
for (const key of keys) {
  const tris = byKey.get(key);
  const local = new Map(),
    verts = [];
  const idx = new Uint32Array(tris.length * 3);
  tris.forEach((t, i) => {
    for (let c = 0; c < 3; c++) {
      const v = index[t * 3 + c];
      if (!local.has(v)) {
        local.set(v, verts.length);
        verts.push(v);
      }
      idx[i * 3 + c] = local.get(v);
    }
  });
  const n = verts.length;
  const q = new Uint16Array(n * 3),
    tendon = new Uint8Array(n),
    skin = new Uint8Array(n * 8);
  verts.forEach((v, i) => {
    for (let c = 0; c < 3; c++) q[i * 3 + c] = Math.round((pos[v * 3 + c] - lo[c]) / sc[c]);
    tendon[i] = A._TENDON.data[v];
    for (let k = 0; k < 4; k++) {
      skin[i * 8 + k] = skinIdx[v * 4 + k];
      skin[i * 8 + 4 + k] = skinW[v * 4 + k];
    }
  });
  const i32 = n > 65535;
  let label, group, side;
  if (key === 0) {
    label = 'Frame';
    group = 'frame';
    side = 'C';
  } else if (key >= ERECTOR_KEY.L) {
    side = key === ERECTOR_KEY.L ? 'L' : 'R';
    label = `Erector Spinae (${side === 'L' ? 'left' : 'right'})`;
    group = 'erectors';
  } else {
    const part = Math.floor((key - 1) / 2),
      info = partInfo(part);
    side = (key - 1) % 2 ? 'R' : 'L';
    label = `${info.name} (${side === 'L' ? 'left' : 'right'})`;
    group = info.group;
  }
  const vo = put(q);
  const mesh = { l: label, g: group, s: side, vo, vn: n };
  mesh.io = put(i32 ? idx : Uint16Array.from(idx));
  mesh.in = idx.length;
  mesh.i32 = i32;
  // The frame (mannequin, bones, tendon-only surface) has no fibres and is not tendon-tinted.
  if (key === 0) tendon.fill(0);
  if (key >= ERECTOR_KEY.L) {
    tendon.forEach((x, i) => {
      tendon[i] = Math.round(x * LOWER_BACK_TENDON);
    });
    mesh.ax = [0, 1, 0];
  } else if (key !== 0) mesh.ax = fibreAxis(verts);
  mesh.to = put(tendon);
  mesh.wo = put(skin);
  meshes.push(mesh);
}

for (const b of skeletonParts) {
  const n = b.pos.length / 3,
    i32 = n > 65535;
  const q = Uint16Array.from(b.pos, (x, i) => Math.round((x - lo[i % 3]) / sc[i % 3]));
  const skin = new Uint8Array(n * 8);
  for (let i = 0; i < n; i++) {
    skin[i * 8] = boneIndex[b.bone];
    skin[i * 8 + 4] = 255;
  }
  const mesh = { l: b.label, g: 'bone', s: b.side, vo: put(q), vn: n };
  mesh.io = put(i32 ? Uint32Array.from(b.idx) : Uint16Array.from(b.idx));
  mesh.in = b.idx.length;
  mesh.i32 = i32;
  mesh.to = put(new Uint8Array(n));
  mesh.wo = put(skin);
  meshes.push(mesh);
}

// ---- Write ----------------------------------------------------------------------------------
const bin = Buffer.concat(chunks.map((c) => Buffer.from(c.buffer, c.byteOffset, c.byteLength)));
const manifest = {
  format: 2,
  credit:
    'Body: Heatsy Body Model (DDDEV LTD), adapted from Z-Anatomy and BodyParts3D, CC BY-SA 4.0',
  license: 'CC-BY-SA-4.0',
  source:
    'https://github.com/heatsy-app/heatsy-body-model (model/body_superficial.app5m.glb), changed as listed in packages/body3d/models/README.md',
  lo: lo.map((x) => Number(x.toFixed(6))),
  sc,
  joints,
  fingers,
  points,
  bones: BONES,
  meshes,
  bin: bin.toString('base64'),
};
writeFileSync(outFile, JSON.stringify(manifest));
const groups = {};
meshes.forEach((m) => {
  groups[m.g] = (groups[m.g] || 0) + 1;
});
console.log(
  `${outFile}: ${meshes.length} meshes, ${nv} vertices, ${index.length / 3} triangles, ${(JSON.stringify(manifest).length / 1e6).toFixed(2)} MB`,
);
console.log(groups);
