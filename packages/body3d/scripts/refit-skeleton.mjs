// Fits the BodyParts3D / Z-Anatomy skeleton of the first body file (free-anatomy@1.json) to a new
// body's proportions, for the skeleton and x-ray styles (the Heatsy model has no full skeleton).
// Each bone is rigid: limb and finger bones follow their segment (moved, turned and scaled from the
// old joints to the new ones); the pelvis, spine, ribs and skull follow one torso-wide fit.

/** Player bone for a skeletal part, from its anatomical label and side. */
function boneFor(label, side, fingerBone) {
  const l = label.toLowerCase();
  if (fingerBone) return fingerBone;
  if (/femur/.test(l)) return 'thigh' + side;
  if (/tibia|fibula|patella/.test(l)) return 'shin' + side;
  if (/toe|talus|calcaneus|navicular|cuneiform|cuboid|metatarsal|sesamoid/.test(l))
    return 'foot' + side;
  if (/humerus/.test(l)) return 'uarm' + side;
  if (/radius|ulna/.test(l)) return 'farm' + side;
  if (/finger|thumb|metacarpal|scaphoid|lunate|triquetral|pisiform|trapez|capitate|hamate/.test(l))
    return 'hand' + side;
  if (/hip bone|sacrum|coccyx|fifth lumbar|fourth lumbar/.test(l)) return 'pelvis';
  if (/lumbar/.test(l)) return 'spine';
  if (
    /cervical|atlas|axis|frontal|parietal|occipital|temporal|sphenoid|mandible|maxilla|zygomatic|nasal|ethmoid|lacrimal|palatine|concha/.test(
      l,
    )
  )
    return 'head';
  return 'chest';
}

const FINGERS = ['thumb', 'index', 'middle', 'ring', 'little'];
const SEGMENTS = {
  thumb: ['first metacarpal', 'proximal phalanx', 'distal phalanx'],
  other: ['proximal phalanx', 'middle phalanx', 'distal phalanx'],
};
const END_SHARE = 0.15;

const sub = (a, b) => a.map((x, i) => x - b[i]);
const add = (a, b) => a.map((x, i) => x + b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const scale = (a, k) => a.map((x) => x * k);
const len = (a) => Math.hypot(...a);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const mid = (a, b) => scale(add(a, b), 0.5);

/** Rotation (Rodrigues) that turns unit vector u onto unit vector v, applied to p. */
function turn(u, v, p) {
  const k = cross(u, v),
    s = len(k),
    c = dot(u, v);
  if (s < 1e-9) return c > 0 ? p : scale(p, -1);
  const n = scale(k, 1 / s);
  return add(add(scale(p, c), scale(cross(n, p), s)), scale(n, dot(n, p) * (1 - c)));
}

/** A rigid fit that maps segment a->b onto a2->b2: move, turn and scale uniformly. */
function segmentFit(a, b, a2, b2) {
  const d = sub(b, a),
    d2 = sub(b2, a2),
    k = len(d2) / len(d),
    u = scale(d, 1 / len(d)),
    v = scale(d2, 1 / len(d2));
  return (p) => add(a2, scale(turn(u, v, sub(p, a)), k));
}

/**
 * Refits the old skeleton. `old` is { manifest, bin } of free-anatomy@1.json; `joints` and `fingers`
 * are the new body's. Returns [{ label, side, bone, pos: number[], idx: number[] }].
 */
export function refitSkeleton(old, joints, fingers) {
  const { manifest: m, bin } = old,
    J = m.joints;
  const decode = (e) => {
    const q = new Uint16Array(bin, e.vo, e.vn * 3),
      out = [];
    for (let i = 0; i < e.vn; i++) out.push([0, 1, 2].map((c) => m.lo[c] + q[i * 3 + c] * m.sc[c]));
    return out;
  };
  const bones = m.meshes.filter((e) => e.g === 'bone');

  // Old finger joints, from the ends of each finger bone (closest end to the wrist first).
  const oldFingers = { L: {}, R: {} },
    fingerOf = new Map();
  for (const s of ['L', 'R']) {
    const word = s === 'L' ? 'left' : 'right';
    for (const f of FINGERS) {
      const names = f === 'thumb' ? SEGMENTS.thumb : SEGMENTS.other;
      const ends = names.map((n, k) => {
        const e = bones.find((b) => {
          const l = b.l.toLowerCase();
          return (
            l.includes(n) &&
            l.includes(word) &&
            (f === 'thumb' ? k === 0 || l.includes('thumb') : l.includes(`${f} finger`))
          );
        });
        fingerOf.set(e, `${f}${k}${s}`);
        const pts = decode(e),
          proj = pts.map((p) => dot(p, e.ax)),
          lo = Math.min(...proj),
          hi = Math.max(...proj),
          span = hi - lo;
        const avg = (sel) => {
          const ps = pts.filter((_, i) => sel(proj[i]));
          return scale(ps.reduce(add, [0, 0, 0]), 1 / ps.length);
        };
        const a = avg((v) => v < lo + span * END_SHARE),
          b = avg((v) => v > hi - span * END_SHARE);
        return len(sub(a, J['wrist' + s])) < len(sub(b, J['wrist' + s])) ? [a, b] : [b, a];
      });
      oldFingers[s][f] = [ends[0][0], ends[1][0], ends[2][0], ends[2][1]];
    }
  }

  // Torso: heights scale between the hips and shoulders; widths and depths scale the same way.
  const hip = mid(J.hipL, J.hipR),
    sh = mid(J.shoulderL, J.shoulderR);
  const hip2 = mid(joints.hipL, joints.hipR),
    sh2 = mid(joints.shoulderL, joints.shoulderR);
  const k = (sh2[1] - hip2[1]) / (sh[1] - hip[1]);
  const torso = (p) => {
    const t = (p[1] - hip[1]) / (sh[1] - hip[1]),
      dz = hip2[2] - hip[2] + t * (sh2[2] - sh[2] - (hip2[2] - hip[2]));
    return [p[0] * k, hip2[1] + (p[1] - hip[1]) * k, hip[2] + (p[2] - hip[2]) * k + dz];
  };
  const fits = { pelvis: torso, spine: torso, chest: torso, head: torso };
  for (const s of ['L', 'R']) {
    const seg = (a, b) => segmentFit(J[a + s], J[b + s], joints[a + s], joints[b + s]);
    Object.assign(fits, {
      ['uarm' + s]: seg('shoulder', 'elbow'),
      ['farm' + s]: seg('elbow', 'wrist'),
      ['thigh' + s]: seg('hip', 'knee'),
      ['shin' + s]: seg('knee', 'ankle'),
      ['foot' + s]: seg('ankle', 'toe'),
      ['hand' + s]: segmentFit(
        J['wrist' + s],
        oldFingers[s].middle[0],
        joints['wrist' + s],
        fingers[s].middle[0],
      ),
    });
    for (const f of FINGERS)
      for (let i = 0; i < 3; i++)
        fits[`${f}${i}${s}`] = segmentFit(
          oldFingers[s][f][i],
          oldFingers[s][f][i + 1],
          fingers[s][f][i],
          fingers[s][f][i + 1],
        );
  }

  return bones.map((e) => {
    const bone = boneFor(e.l, e.s, fingerOf.get(e)),
      fit = fits[bone];
    const idx = e.i32 ? new Uint32Array(bin, e.io, e.in) : new Uint16Array(bin, e.io, e.in);
    return { label: e.l, side: e.s, bone, pos: decode(e).flatMap(fit), idx: Array.from(idx) };
  });
}
