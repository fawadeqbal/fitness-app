// Hands: finger curls for each grip on the body file's finger bones, and the hand's own frame
// (fingers and palm directions) so grips can be aimed exactly.

export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'little'];

/** Extra flexion (degrees) per joint from the model's resting hand: [base, middle, tip]; thumb is [CMC, MCP, IP]. */
export const GRIPS = {
  relaxed: { fingers: [0, 0, 0], thumb: [0, 0, 0] },
  power: { fingers: [58, 72, 38], thumb: [28, 30, 30] },
  hook: { fingers: [48, 70, 40], thumb: [18, 20, 20] },
  flat: { fingers: [-18, -28, -18], thumb: [-15, -8, -5] },
  // A closed fist (boxing, running, planks on the knuckles) and a loose, natural curl (walking, stretches).
  fist: { fingers: [82, 96, 62], thumb: [36, 44, 38] },
  soft: { fingers: [24, 34, 20], thumb: [10, 10, 8] },
  // Thick handles and cable stirrups: fingers wrap less, the thumb closes over the top.
  wide: { fingers: [44, 56, 30], thumb: [30, 26, 24] },
};

/** Hand pose helper for one body: curls fingers and gives the hand's rest frame. */
export function createHandPoser(THREE, B, joints, wrist) {
  const frames = {}, axes = {};
  for (const s of ['L', 'R']) {
    const j = joints[s], F0 = j.middle[0].clone().sub(wrist[s]).normalize();
    const R0 = j.index[0].clone().sub(j.little[0]);
    const P0 = F0.clone().cross(R0).normalize(); if (P0.z < 0) P0.negate();
    frames[s] = { F0, P0: P0.clone().addScaledVector(F0, -P0.dot(F0)).normalize() };
    const toLittle = j.little[0].clone().sub(j.index[0]).normalize();
    axes[s] = {};
    for (const f of FINGERS) {
      const bendTo = f === 'thumb' ? frames[s].P0.clone().add(toLittle).normalize() : frames[s].P0;
      axes[s][f] = [0, 1, 2].map(k => j[f][k + 1].clone().sub(j[f][k]).normalize().cross(bendTo).normalize());
    }
  }
  const q = new THREE.Quaternion(), DEG = Math.PI / 180;
  /** Sets a named grip (GRIPS) on one hand. */
  function setGrip(s, name) {
    const g = GRIPS[name] || GRIPS.relaxed;
    for (const f of FINGERS) {
      const angles = f === 'thumb' ? g.thumb : g.fingers;
      for (let k = 0; k < 3; k++) B[`${f}${k}${s}`].quaternion.copy(q.setFromAxisAngle(axes[s][f][k], angles[k] * DEG));
    }
  }
  return { setGrip, frames };
}
