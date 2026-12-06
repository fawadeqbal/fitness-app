// Builds the skinned anatomical body: skeleton from the joint centres, one skinned mesh
// per muscle group (plus bones and skin), pose application from segment angles with a
// pinned contact point, and two-bone arm IK for holding equipment.
import { boneForBone, bonesForMuscle, createWeigher, transferToSkin, FINGER_BLEND_M } from './skin-weights.js';
import { muscleMaterial, boneMaterial, skinMaterial } from './materials.js';
import { FINGERS, fingerBoneFor, fingerJoints, createHandPoser } from './hand-rig.js';

const SIDES = ['L', 'R'];
const HAND_LEN_M = 0.17;
// Where a held object sits relative to the wrist: along the fingers to their base, then out from the palm.
const HAND_TIGHT_FROM_M = 0.06;  // past the palm's middle, hand tissue follows single fingers
const PALM_ALONG_M = 0.085, PALM_OUT_M = 0.018, DEFAULT_GRIP_RADIUS_M = 0.015;

export function buildBody(THREE, { manifest: man, bin }) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const J = {};
  for (const k in man.joints) J[k] = V(...man.joints[k]);
  const hipMid = J.hipL.clone().add(J.hipR).multiplyScalar(0.5);
  const lz = J.lumbar.z;
  const decode = m => {
    const q = new Uint16Array(bin, m.vo, m.vn * 3), pos = new Float32Array(m.vn * 3);
    for (let i = 0; i < m.vn * 3; i++) pos[i] = man.lo[i % 3] + q[i] * man.sc[i % 3];
    return pos;
  };
  const FJ = { L: fingerJoints(THREE, man.meshes, decode, 'L', J.wristL), R: fingerJoints(THREE, man.meshes, decode, 'R', J.wristR) };

  // Skeleton in the rest (anatomical standing) pose.
  const defs = [['pelvis', null, hipMid], ['spine', 'pelvis', V(0, 0.95, lz)], ['chest', 'spine', J.thorax], ['head', 'chest', J.neck]];
  for (const s of SIDES) defs.push(['uarm' + s, 'chest', J['shoulder' + s]], ['farm' + s, 'uarm' + s, J['elbow' + s]], ['hand' + s, 'farm' + s, J['wrist' + s]],
    ['thigh' + s, 'pelvis', J['hip' + s]], ['shin' + s, 'thigh' + s, J['knee' + s]], ['foot' + s, 'shin' + s, J['ankle' + s]]);
  for (const s of SIDES) for (const f of FINGERS) for (let k = 0; k < 3; k++) defs.push([`${f}${k}${s}`, k ? `${f}${k - 1}${s}` : 'hand' + s, FJ[s][f][k]]);
  const B = {}, BI = {}, bones = [];
  defs.forEach(([n, p, w], i) => {
    const b = new THREE.Bone(); b.name = n; b.userData.rest = w; B[n] = b; BI[n] = i; bones.push(b);
    if (p) { B[p].add(b); b.position.copy(w).sub(B[p].userData.rest); } else b.position.copy(w);
    b.userData.at = b.position.clone();
  });
  const root = new THREE.Group(); root.add(B.pelvis); root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);

  const handEnd = s => J['wrist' + s].clone().add(J['wrist' + s].clone().sub(J['elbow' + s]).normalize().multiplyScalar(HAND_LEN_M));
  const SEG = { pelvis: [[J.hipL, J.hipR], [hipMid, V(0, 0.96, hipMid.z)]], spine: [[V(0, 0.95, lz), V(0, 1.08, lz)]],
    chest: [[J.thorax, J.neck], [J.shoulderL, J.shoulderR]], head: [[J.neck, V(0, 1.68, J.head.z - 0.06)]] };
  for (const s of SIDES) Object.assign(SEG, { ['thigh' + s]: [[J['hip' + s], J['knee' + s]]], ['shin' + s]: [[J['knee' + s], J['ankle' + s]]],
    ['foot' + s]: [[J['ankle' + s], J['toe' + s]]], ['uarm' + s]: [[J['shoulder' + s], J['elbow' + s]]],
    ['farm' + s]: [[J['elbow' + s], J['wrist' + s]]], ['hand' + s]: [[J['wrist' + s], handEnd(s)]] });
  for (const s of SIDES) for (const f of FINGERS) for (let k = 0; k < 3; k++) SEG[`${f}${k}${s}`] = [[FJ[s][f][k], FJ[s][f][k + 1]]];
  const allBones = Object.keys(SEG);
  const weigh = createWeigher(THREE, SEG, BI, J.shoulderL);

  // Decode each part and weight it to the bones it can follow.
  const groups = {}, p = V();
  for (const m of man.meshes) {
    const idx = m.i32 ? new Uint32Array(bin, m.io, m.in) : new Uint16Array(bin, m.io, m.in);
    const pos = decode(m);
    const si = new Uint16Array(m.vn * 4), sw = new Float32Array(m.vn * 4), td = new Uint8Array(bin, m.to, m.vn);
    if (m.g === 'bone') { const b = BI[fingerBoneFor(m.l, m.s) || boneForBone(m.l, m.s)]; for (let i = 0; i < m.vn; i++) { si[i * 4] = b; sw[i * 4] = 1; } }
    else if (m.g !== 'skin') {
      const names = bonesForMuscle(m.g, m.s, allBones), limitArm = /lats|pecs|traps/.test(m.g);
      const blend = m.g === 'forearms' ? (x => (x.distanceTo(J['wrist' + m.s]) > HAND_TIGHT_FROM_M ? FINGER_BLEND_M : undefined)) : () => undefined;
      for (let i = 0; i < m.vn; i++) { p.fromArray(pos, i * 3); weigh(p, names, limitArm, si, sw, i * 4, blend(p)); }
    }
    (groups[m.g] ||= []).push({ m, pos, idx, si, sw, td });
  }
  transferToSkin(groups, (x, y, z, si, sw, o) => weigh(p.set(x, y, z), allBones, false, si, sw, o));

  // Merge each group into one skinned mesh; keep face ranges so a tap can name the exact part.
  const meshes = {}, mats = {}, anchors = {}, pickables = [];
  for (const g in groups) {
    const list = groups[g];
    let nv = 0, ni = 0;
    list.forEach(e => { nv += e.m.vn; ni += e.idx.length; });
    const pos = new Float32Array(nv * 3), si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), idx = new Uint32Array(ni);
    const tdn = new Uint8Array(nv), fib = new Float32Array(nv * 3), ranges = [];
    const cen = V(), boneW = new Float32Array(bones.length);
    let vo = 0, io = 0, cn = 0;
    for (const e of list) {
      pos.set(e.pos, vo * 3); si.set(e.si, vo * 4); sw.set(e.sw, vo * 4); tdn.set(e.td, vo);
      for (let i = 0; i < e.m.vn; i++) fib.set(e.m.ax, (vo + i) * 3);
      for (let k = 0; k < e.idx.length; k++) idx[io + k] = e.idx[k] + vo;
      ranges.push([io / 3, e.m.l]);
      if (e.m.s !== 'R') for (let i = 0; i < e.m.vn; i++) {
        cen.x += e.pos[i * 3]; cen.y += e.pos[i * 3 + 1]; cen.z += e.pos[i * 3 + 2]; cn++;
        for (let k = 0; k < 4; k++) boneW[e.si[i * 4 + k]] += e.sw[i * 4 + k];
      }
      vo += e.m.vn; io += e.idx.length;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    geo.setAttribute('tendon', new THREE.BufferAttribute(tdn, 1, true));
    geo.setAttribute('fiber', new THREE.BufferAttribute(fib, 3));
    geo.computeVertexNormals();
    const mat = (mats[g] = g === 'bone' ? boneMaterial(THREE) : g === 'skin' ? skinMaterial(THREE) : muscleMaterial(THREE));
    const mesh = new THREE.SkinnedMesh(geo, mat);
    mesh.frustumCulled = false; mesh.userData = { g, ranges };
    if (g === 'skin') { mesh.renderOrder = 5; mesh.visible = false; }
    mesh.bind(skeleton, new THREE.Matrix4());
    root.add(mesh); meshes[g] = mesh;
    if (g !== 'skin') pickables.push(mesh);
    if (cn) {
      cen.divideScalar(cn);
      const bi = boneW.indexOf(Math.max(...boneW));
      const an = new THREE.Object3D(); bones[bi].add(an); an.position.copy(bones[bi].worldToLocal(cen.clone())); anchors[g] = an;
    }
  }

  // Contact points that can be pinned to the floor (or a bench): the rest of the body hangs off them.
  const ANCHOR_POINTS = { toes: ['footL', J.toeL], knees: ['shinL', J.kneeL], heels: ['footL', V(J.ankleL.x, 0.02, J.ankleL.z - 0.05)],
    seat: ['pelvis', hipMid.clone().add(V(0, -0.1, -0.02))], back: ['pelvis', hipMid.clone().add(V(0, -0.02, -0.11))],
    // The hip joints' midpoint: for moves done in place (gaits, jumps), so the body does not drift.
    hips: ['pelvis', hipMid.clone()], front: ['pelvis', hipMid.clone().add(V(0, -0.02, 0.1))] };
  const anchorObj = {};
  for (const k in ANCHOR_POINTS) {
    const [bone, rest] = ANCHOR_POINTS[k], o = new THREE.Object3D();
    B[bone].add(o); o.position.copy(rest).sub(B[bone].userData.rest); anchorObj[k] = o;
  }
  /** Rest-pose position of an anchor point, so exercises can place it relative to where it starts. */
  const anchorRest = k => ANCHOR_POINTS[k][1].clone();
  /** Where an anchor point is now (world metres). */
  const anchorWorld = k => anchorObj[k].getWorldPosition(V());

  const DEG = Math.PI / 180, ap = V();
  /**
   * Applies a pose of world segment angles (see core.js) and moves the body so that
   * `anchor.point` sits exactly at `anchor.at` (world metres). Arms flagged `ik` are left to reachArms;
   * otherwise both hands take the named `grip` (hand-rig GRIPS).
   */
  function applyPose(pose, anchor, armsByIk = false, grip = 'relaxed') {
    const W = (k, s = '') => (pose[k + s] ?? pose[k] ?? 0) * DEG;
    B.pelvis.position.copy(hipMid);
    // Whole-body turn (yaw) is outermost, then the sagittal tilt, then rolling onto a side.
    B.pelvis.rotation.set(W('pelvis'), W('turn'), W('roll'), 'YXZ');
    // Twist and side bend are shared between the lower and upper back.
    B.spine.rotation.set(W('spine') - W('pelvis'), W('twist') / 2, W('bend') / 2);
    B.chest.rotation.set(W('chest') - W('spine'), W('twist') / 2, W('bend') / 2);
    B.head.rotation.set(W('head') - W('chest'), W('headTurn'), 0);
    for (const s of SIDES) {
      const sg = s === 'L' ? 1 : -1, valgus = W('valgus', s);
      // Shoulder elevation (shrugs): the shoulder joint rides up the ribcage, in metres.
      B['uarm' + s].position.copy(B['uarm' + s].userData.at).setY(B['uarm' + s].userData.at.y + (pose['shrug' + s] ?? pose.shrug ?? 0));
      if (!armsByIk) {
        // Arm sweep turns a raised arm across (+) or away from the body in the horizontal plane.
        B['uarm' + s].rotation.set(W('uarm', s) - W('chest'), -sg * W('armSweep', s), sg * W('armOut', s), 'YXZ');
        B['farm' + s].rotation.set(W('farm', s) - W('uarm', s), 0, 0);
        // Wrist (-) bends the hand back, so a straight arm can rest its palm flat on the floor.
        B['hand' + s].rotation.set(W('wrist', s), 0, 0); hands.setGrip(s, grip);
      }
      // hipOut swings the leg out to the side (abduction); valgus caves the knee in.
      B['thigh' + s].rotation.set(W('thigh', s) - W('pelvis'), 0, sg * W('hipOut', s) - sg * valgus);
      B['shin' + s].rotation.set(W('shin', s) - W('thigh', s), 0, sg * valgus * 1.9);
      B['foot' + s].rotation.set(W('foot', s) - W('shin', s), 0, -sg * valgus * 0.9);
    }
    root.updateMatrixWorld(true);
    anchorObj[anchor.point].getWorldPosition(ap);
    B.pelvis.position.y += anchor.at[1] - ap.y;
    B.pelvis.position.z += anchor.at[2] - ap.z;
    root.updateMatrixWorld(true);
  }

  // Two-bone arm IK: puts each wrist on a world target, elbow bending towards `pole`.
  const upperLen = { L: J.elbowL.distanceTo(J.shoulderL), R: J.elbowR.distanceTo(J.shoulderR) };
  const foreLen = { L: J.wristL.distanceTo(J.elbowL), R: J.wristR.distanceTo(J.elbowR) };
  const restUp = s => J['elbow' + s].clone().sub(J['shoulder' + s]).normalize();
  const restFore = s => J['wrist' + s].clone().sub(J['elbow' + s]).normalize();
  const hands = createHandPoser(THREE, B, FJ, { L: J.wristL, R: J.wristR });
  const sh = V(), dir = V(), side = V(), elbow = V(), target = V(), F = V(), P = V(), q = new THREE.Quaternion();
  const qh = new THREE.Quaternion(), twist = new THREE.Quaternion(), m0 = new THREE.Matrix4(), m1 = new THREE.Matrix4();
  /**
   * Puts one hand on an object: `at` is the object's axis point in the hand, `fingers` and `palm` the
   * world directions the fingers point and the palm faces, `radius` the object's thickness, `curl` a grip
   * name. The elbow bends towards `pole`; forearm twist (pronation/supination) turns the palm.
   */
  function reachArm(s, grip, pole) {
    const up = B['uarm' + s], fore = B['farm' + s], hand = B['hand' + s], a1 = upperLen[s], a2 = foreLen[s];
    F.copy(grip.fingers).normalize(); P.copy(grip.palm).addScaledVector(F, -grip.palm.dot(F)).normalize();
    target.copy(grip.at).addScaledVector(F, -PALM_ALONG_M).addScaledVector(P, -(PALM_OUT_M + (grip.radius ?? DEFAULT_GRIP_RADIUS_M)));
    up.parent.updateMatrixWorld(true); up.getWorldPosition(sh);
    dir.copy(target).sub(sh); const d = Math.min(Math.max(dir.length(), Math.abs(a1 - a2) + 1e-3), a1 + a2 - 1e-3); dir.normalize();
    const x = (a1 * a1 - a2 * a2 + d * d) / (2 * d), h = Math.sqrt(Math.max(a1 * a1 - x * x, 0));
    side.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
    elbow.copy(sh).addScaledVector(dir, x).addScaledVector(side, h);
    up.parent.getWorldQuaternion(q).invert();
    up.quaternion.setFromUnitVectors(restUp(s), elbow.clone().sub(sh).normalize().applyQuaternion(q));
    up.updateMatrixWorld(true); up.getWorldQuaternion(q).invert();
    fore.quaternion.setFromUnitVectors(restFore(s), target.clone().sub(elbow).normalize().applyQuaternion(q));
    fore.updateMatrixWorld(true);
    // Hand orientation: rest frame (F0, P0) onto (F, P); the twist about the forearm goes to the forearm.
    const fr = hands.frames[s];
    m0.makeBasis(fr.F0, fr.P0, V().crossVectors(fr.F0, fr.P0)).transpose();
    qh.setFromRotationMatrix(m1.makeBasis(F, P, V().crossVectors(F, P)).multiply(m0));
    fore.getWorldQuaternion(q).invert().multiply(qh);
    const ax = restFore(s), proj = ax.multiplyScalar(ax.x * q.x + ax.y * q.y + ax.z * q.z);
    twist.set(proj.x, proj.y, proj.z, q.w).normalize();
    fore.quaternion.multiply(twist);
    hand.quaternion.copy(twist.invert()).multiply(q);
    hands.setGrip(s, grip.curl);
  }
  /** Reaches both hands for equipment: grips and elbow poles as { L, R }. */
  function reachArms(grips, poles) { for (const s of SIDES) reachArm(s, grips[s], poles[s]); }

  const armLen = { L: upperLen.L + foreLen.L, R: upperLen.R + foreLen.R };
  return { root, B, bones: B, meshes, mats, anchors, pickables, joints: J, applyPose, reachArm, reachArms, anchorRest, anchorWorld, armLen, stanceX: Math.abs(J.toeL.x) };
}
