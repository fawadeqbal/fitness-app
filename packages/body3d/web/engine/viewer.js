// The 3D view for any exercise: scene, lighting, camera presets around the exercise's
// framing, teaching overlays (joint angles, balance or body line, stance guide, muscle
// names) and tap-to-name picking.
import { colours, anatomy, motion } from './tokens.js';
import { effort, easeInOut } from './core.js';

// Camera offsets from the exercise's framing target.
const PRESETS = { front: [0, 0.15, 3.2], side: [3.2, 0.15, 0.15], top: [0.001, 3.2, 0.25], three: [2.2, 0.55, 2.4], back: [2.2, 0.55, -2.4] };
// Close-ups: the joint a bone starts at, looked at from the near three-quarter side.
const CLOSE_UPS = { knee: 'shinL', hip: 'thighL', hand: 'handL' };
const CLOSE_OFFSET = [0.8, 0.15, 0.85];
const ZOOM_IN = 0.8, ZOOM_OUT = 1.25;
const BONE_OF = { hip: 'thighL', knee: 'shinL', ankle: 'footL', shoulder: 'uarmL', elbow: 'farmL', wrist: 'handL' };
const TAG_OFFSET_M = 0.14, MAX_ANGLES = 3;
const ARC_POINTS = 20, ARC_RADIUS_M = 0.1, GUIDE_OFFSET_M = 0.12;
const LABEL_GAP_PX = 28, LABEL_TOP_PX = 56, LABEL_BOTTOM_PX = 150, LABEL_EDGE_PX = 12;
const TAP_SLOP_PX = 6, NARROW_ASPECT = 0.8, FOV_NARROW = 42, FOV_WIDE = 34;

export function createViewer({ THREE, addons, container, body, muscles: initialMuscles, reduceMotion, onPick, onChange = () => {} }) {
  let muscles = initialMuscles;
  const { OrbitControls, Line2, LineGeometry, LineMaterial, RoomEnvironment } = addons;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute('role', 'img');
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(body.root);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fa0, 0.7));
  const key = new THREE.DirectionalLight(0xfff4ea, 2.4); key.position.set(2, 4, 3); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.9); fill.position.set(-2, 2, -3); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xb6b4ff, 1.1); rim.position.set(-3, 2, 2); scene.add(rim);

  // Floor: disc, rim and a soft contact shadow, centred under the exercise.
  const floor = new THREE.Group(); scene.add(floor);
  const flat = m => { m.rotation.x = -Math.PI / 2; floor.add(m); return m; };
  const discMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5 });
  const ringMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6 });
  flat(new THREE.Mesh(new THREE.CircleGeometry(0.9, 64), discMat));
  flat(new THREE.Mesh(new THREE.RingGeometry(0.89, 0.905, 64), ringMat)).position.y = 0.001;
  const sh = document.createElement('canvas'); sh.width = sh.height = 128;
  const g2 = sh.getContext('2d'), rg = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(13,15,21,.35)'); rg.addColorStop(1, 'rgba(13,15,21,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 128, 128);
  flat(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }))).position.set(0, 0.002, 0.04);

  const cam = new THREE.PerspectiveCamera(FOV_WIDE, 1, 0.05, 50);
  const controls = new OrbitControls(cam, renderer.domElement);
  Object.assign(controls, { enableDamping: true, minDistance: 0.6, maxDistance: 7, autoRotateSpeed: 1.6 });
  let target = V(0, 0.85, 0), zoom = 1;
  controls.target.copy(target);
  cam.position.copy(target).add(V(...PRESETS.side));
  /**
   * Frames an exercise: what the camera looks at, where the floor disc sits and how far back the
   * camera stands (1 is the preset distance; more fits a long body, such as an ab wheel rollout).
   */
  function setFraming(t, scale = 1) { target = V(...t); zoom = scale; floor.position.set(t[0], 0, t[2]); }
  let tween = null, isOrbiting = false;
  controls.addEventListener('start', () => { tween = null; });
  // Drawing is on demand: a drag or a damping step asks the owner for another frame.
  controls.addEventListener('change', () => onChange());
  let isSettling = false;

  // Teaching overlays.
  const lineMats = [];
  function line(n, width, dashed) {
    const geo = new LineGeometry(); geo.setPositions(new Array(n * 3).fill(0));
    const mat = new LineMaterial({ linewidth: width, transparent: true, depthTest: false, dashed: !!dashed, dashSize: 0.03, gapSize: 0.02 });
    lineMats.push(mat);
    const l = new Line2(geo, mat); l.frustumCulled = false; l.renderOrder = 10; scene.add(l); return l;
  }
  function setLine(l, pts) {
    const arr = l.geometry.attributes.instanceStart.data;
    for (let i = 0; i < pts.length - 1; i++) arr.array.set([pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z], i * 6);
    arr.needsUpdate = true; if (l.material.dashed) l.computeLineDistances();
  }
  const angleSets = Array.from({ length: MAX_ANGLES }, () => ({ arms: line(3, 4), arc: line(ARC_POINTS + 1, 3) }));
  const plumb = line(2, 2.5, true), stanceL = line(2, 3), stanceR = line(2, 3);
  const angleLines = angleSets.flatMap(a => [a.arms, a.arc]);
  function arc(c, p1, p2) {
    const u = p1.clone().sub(c).normalize(), v = p2.clone().sub(c).normalize();
    const th = Math.acos(THREE.MathUtils.clamp(u.dot(v), -1, 1)), pts = [];
    for (let i = 0; i <= ARC_POINTS; i++) {
      const ph = (th * i) / ARC_POINTS;
      const w = u.clone().multiplyScalar(Math.sin(th - ph)).add(v.clone().multiplyScalar(Math.sin(ph))).divideScalar(Math.sin(th) || 1);
      pts.push(c.clone().add(w.multiplyScalar(ARC_RADIUS_M)));
    }
    return { pts, deg: THREE.MathUtils.radToDeg(th) };
  }

  // HTML tags over the canvas.
  const tags = container.querySelector('[data-tags]'), leads = container.querySelector('[data-leads]');
  const tag = cls => { const el = document.createElement('div'); el.className = cls; el.hidden = true; tags.append(el); return el; };
  angleSets.forEach(a => { a.tag = tag('tag'); });
  const tagFocus = tag('tag m');
  let names = [];
  /** Sets the muscles that can be labelled (those working in the current exercise). */
  function setMuscles(list) {
    names.forEach(o => o.el.remove());
    muscles = list;
    names = list.filter(m => m.r !== 'none').map(m => ({ m, el: Object.assign(tag('tag lab'), { textContent: m.n.replace(/ \(.*\)/, '') }) }));
  }
  setMuscles(muscles);
  function place(el, p) {
    const v = p.clone().project(cam), r = container.getBoundingClientRect();
    el.style.transform = `translate(${((v.x + 1) / 2) * r.width}px,${((1 - v.y) / 2) * r.height}px) translate(-50%,-50%)`;
    el.hidden = v.z > 1;
  }

  // Colours and theme.
  let pal = colours(false);
  const REST = new THREE.Color(anatomy.rest), HOT = new THREE.Color(anatomy.hot);
  function setTheme(isDark) {
    pal = colours(isDark);
    body.mats.frame?.color.set(pal.bone); body.mats.bone?.color.set(pal.bone);
    discMat.color.set(pal.disc); ringMat.color.set(pal.ring);
    [...angleLines, stanceL, stanceR].forEach(l => l.material.color.set(pal.guide));
    plumb.material.color.set(pal.plumb);
  }
  function paint(mode, depth, rising, emphasis = {}) {
    muscles.forEach((m, i) => {
      const mt = body.mats[m.id]; if (!mt) return;
      if (mode === 'real') mt.color.set(anatomy.real[i % anatomy.real.length]);
      else if (mode === 'role') mt.color.set(pal.role[m.r]);
      else { const k = m.r === 'none' ? 0 : Math.min(1, effort(m.r, depth, rising, emphasis[m.id]) / 100); mt.color.copy(REST).lerp(HOT, k ** 1.3); }
    });
  }

  function moveTo(tgt, to) {
    if (reduceMotion) { cam.position.copy(to); controls.target.copy(tgt); onChange(); return; }
    tween = { from: cam.position.clone(), to, tf: controls.target.clone(), tt: tgt, t0: performance.now() };
    onChange();
  }
  /** Looks from a preset angle around the framing, or close up at a joint (knee, hip, hand). */
  function setView(v) {
    if (CLOSE_UPS[v]) {
      scene.updateMatrixWorld(true);
      const tgt = body.B[CLOSE_UPS[v]].getWorldPosition(V());
      const off = V(...CLOSE_OFFSET); off.x *= scene.scale.x;
      moveTo(tgt, tgt.clone().add(off));
      return;
    }
    const tgt = target.clone();
    moveTo(tgt, tgt.clone().add(V(...PRESETS[v]).multiplyScalar(zoom)));
  }
  /** Steps the camera in or out along its line of sight, within the orbit's limits. */
  function zoomStep(isIn) {
    const tgt = controls.target.clone(), dir = cam.position.clone().sub(tgt);
    const len = THREE.MathUtils.clamp(dir.length() * (isIn ? ZOOM_IN : ZOOM_OUT), controls.minDistance, controls.maxDistance);
    moveTo(tgt, tgt.clone().add(dir.setLength(len)));
  }
  /**
   * How the person drives the camera: locked (gestures do nothing), slowly orbiting, or mirrored
   * (left and right swapped, for following along like a mirror). Reduce Motion never orbits.
   */
  function setCameraMode({ locked = false, orbiting = false, mirrored = false }) {
    controls.enabled = !locked;
    isOrbiting = orbiting && !reduceMotion;
    controls.autoRotate = isOrbiting;
    scene.scale.x = mirrored ? -1 : 1;
    onChange();
  }

  const base = new Set(scene.children);

  // Tap to name a part.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > TAP_SLOP_PX) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    body.pickables.forEach(m => { m.boundingSphere = null; m.boundingBox = null; });
    const hit = ray.intersectObjects(body.pickables.filter(m => m.visible))[0];
    if (!hit) return onPick(null, '');
    const { g, ranges } = hit.object.userData;
    let label = ranges[0][1];
    for (const [f, l] of ranges) { if (hit.faceIndex >= f) label = l; else break; }
    onPick(g === 'frame' || g === 'bone' ? null : g, label);
  });

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < NARROW_ASPECT ? FOV_NARROW : FOV_WIDE; cam.updateProjectionMatrix();
    lineMats.forEach(m => m.resolution.set(w, h));
  }
  new ResizeObserver(() => { resize(); onChange(); }).observe(container); resize();

  const P = {}, P3 = {}, lp = V(), toe = V(), fq = new THREE.Quaternion();
  for (const k in BONE_OF) { P[k] = V(); P3[k] = V(); }
  /** Draws one frame for the given view state; returns the measured angles by key, plus torso lean. */
  function frame(s, now) {
    if (tween) {
      const k = Math.min((now - tween.t0) / motion.slow, 1), e = easeInOut(k);
      cam.position.lerpVectors(tween.from, tween.to, e); controls.target.lerpVectors(tween.tf, tween.tt, e);
      if (k >= 1) tween = null;
    }
    isSettling = controls.update() || tween !== null || isOrbiting;
    if (s.colourMode === 'effort' || s.paintNeeded) paint(s.colourMode, s.depth, s.rising, s.emphasis);
    for (const g in body.meshes) body.meshes[g].visible = g === 'bone' ? s.layers.bone : g === 'skin' ? s.layers.skin : s.layers.muscles;
    scene.updateMatrixWorld(true);

    // Joint points on the near side, moved onto one plane beside the body so lines read clearly in side view.
    for (const k in BONE_OF) { body.B[BONE_OF[k]].getWorldPosition(P[k]); P3[k].copy(P[k]); }
    const planeX = Math.max(P.hip.x, P.shoulder.x, P.knee.x) + GUIDE_OFFSET_M;
    for (const k in BONE_OF) P[k].x = planeX;
    const read = {};
    angleSets.forEach((set, i) => {
      const def = s.angleDefs[i], on = !!def && s.showAngles;
      set.arms.visible = set.arc.visible = on; set.tag.hidden = !on;
      if (!def) return;
      const [a, v, b] = def.at.map(k => (def.in3d ? P3 : P)[k]), ar = arc(v, a, b);
      read[def.key] = ar.deg;
      if (!on) return;
      setLine(set.arms, [a, v, b]); setLine(set.arc, ar.pts);
      const out = a.clone().sub(v).normalize().add(b.clone().sub(v).normalize()).normalize().multiplyScalar(-TAG_OFFSET_M);
      set.tag.textContent = `${def.label ? def.label + ' ' : ''}${Math.round(ar.deg)}°`; place(set.tag, v.clone().add(out));
    });
    body.B.footL.getWorldPosition(lp); toe.copy(body.joints.toeL).sub(body.joints.ankleL).applyQuaternion(body.B.footL.getWorldQuaternion(fq)).add(lp);
    plumb.visible = !!s.line;
    if (s.line === 'plumb') { const z = (lp.z + toe.z) / 2; setLine(plumb, [V(0, 0, z), V(0, 1.75, z)]); }
    if (s.line === 'body') { const d = P.shoulder.clone().sub(P.ankle); setLine(plumb, [P.ankle.clone().addScaledVector(d, -0.1), P.ankle.clone().addScaledVector(d, 1.25)]); }
    stanceL.visible = stanceR.visible = s.showStance;
    if (s.showStance) { const x = body.stanceX; setLine(stanceL, [V(x - 0.05, 0.004, -0.06), V(x + 0.02, 0.004, 0.2)]); setLine(stanceR, [V(-x + 0.05, 0.004, -0.06), V(-x - 0.02, 0.004, 0.2)]); }
    drawNames(s);
    tagFocus.hidden = !s.focus && !s.focusLabel;
    if (s.focus && body.anchors[s.focus]) { body.anchors[s.focus].getWorldPosition(lp); tagFocus.textContent = s.focusLabel || s.focusName; place(tagFocus, lp.add(V(0, 0.12, 0))); }
    else if (s.focusLabel) { tagFocus.textContent = s.focusLabel; tagFocus.style.transform = 'translate(12px,56px)'; }
    muscles.forEach(m => { const mt = body.mats[m.id]; if (mt) mt.emissiveIntensity = s.focus === m.id ? 0.55 + 0.3 * Math.sin(now / 220) : 0; });
    floor.visible = s.layers.floor !== false;
    // Equipment is everything added after the viewer was built; hide it for this frame only,
    // so the kit's own show-and-hide per exercise is left alone.
    const hiddenKit = s.layers.kit === false ? scene.children.filter(c => c.visible && !base.has(c)) : [];
    hiddenKit.forEach(c => { c.visible = false; });
    renderer.render(scene, cam);
    hiddenKit.forEach(c => { c.visible = true; });
    const torsoV = P.shoulder.clone().sub(P.hip);
    read.lean = THREE.MathUtils.radToDeg(Math.atan2(Math.abs(torsoV.z), torsoV.y));
    return read;
  }

  // Muscle names stacked down the end edge with leader lines to each muscle.
  function drawNames(s) {
    const r = container.getBoundingClientRect(), vis = [], rtl = document.dir === 'rtl';
    names.forEach(o => {
      const an = body.anchors[o.m.id];
      if (!s.showNames || !an || (o.m.r === 'stabilizer' && s.depth < 0.3)) { o.el.hidden = true; return; }
      an.getWorldPosition(lp); const q = lp.project(cam);
      if (q.z > 1) { o.el.hidden = true; return; }
      o.el.hidden = false; o.ax = ((q.x + 1) / 2) * r.width; o.ay = ((1 - q.y) / 2) * r.height; vis.push(o);
    });
    vis.sort((a, b) => a.ay - b.ay);
    let y = -Infinity;
    vis.forEach(o => { o.ly = Math.max(o.ay, y + LABEL_GAP_PX, LABEL_TOP_PX); y = o.ly; });
    const over = y - (r.height - LABEL_BOTTOM_PX); if (over > 0) vis.forEach(o => { o.ly -= over; });
    let svg = '';
    vis.forEach(o => {
      const w = o.el.offsetWidth, x = rtl ? LABEL_EDGE_PX : r.width - LABEL_EDGE_PX - w, lx = rtl ? x + w : x;
      o.el.style.transform = `translate(${x}px,${o.ly - 12}px)`;
      svg += `<line x1="${o.ax}" y1="${o.ay}" x2="${lx}" y2="${o.ly}" stroke="currentColor" stroke-width="1" opacity=".55"/><circle cx="${o.ax}" cy="${o.ay}" r="3" fill="currentColor"/>`;
    });
    leads.innerHTML = svg;
  }

  return { frame, isMoving: () => isSettling, setView, zoomStep, setCameraMode, setFraming, setTheme, setMuscles, paint, controls, scene, camera: cam, canvas: renderer.domElement };
}
