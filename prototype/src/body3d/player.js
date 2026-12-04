// The one 3D body player for the whole app. Every screen that shows the body (onboarding,
// Train, exercise guide, workout player, finish, progress, admin) mounts a slot; the player
// moves its single canvas into the newest slot and shows that slot's scene:
//   exercise  - plays the move's clip with muscles warming as they work (or highlights them)
//   highlight - main and helper muscles lit on a standing body
//   select    - tap muscles to pick them (focus in brand colour, sore ones in amber)
//   heat      - this week's training load per muscle
// The body comes from a provider (free anatomy now, the Pro rigged body later); exercises only
// name a clip, so swapping the provider changes no screen.
import { loadExercises, posesFor } from './engine/exercises/index.js';
import { sampleRep, advance } from './engine/core.js';
import { buildBody } from './engine/rig.js';
import { createViewer } from './engine/viewer.js';
import { createEquipment } from './engine/equipment.js';
import { colours, anatomy } from './engine/tokens.js';
import { loadBody } from './anatomy-cache.js';

/** Free provider: BodyParts3D / Z-Anatomy body (CC BY-SA 4.0) and its procedural clips. */
export const FREE_BODY = { id: 'free-anatomy', version: 1, url: 'anatomy.json', credit: 'Body: BodyParts3D / Z-Anatomy, CC BY-SA 4.0' };
/** App exercise id -> [clip, variation] in the free provider. Everything else is highlighted. */
const CLIPS = {
  'bodyweight-squat': ['squat', 'bodyweight'], 'box-squat': ['squat', 'box'], 'goblet-squat': ['squat', 'goblet'],
  'barbell-back-squat': ['squat', 'barbell'], 'smith-squat': ['squat', 'smith'], 'leg-press': ['leg-press', 'machine'],
  rdl: ['romanian-deadlift', 'dumbbells'], 'barbell-rdl': ['romanian-deadlift', 'barbell'],
  'push-up': ['push-up', 'floor'], 'knee-push-up': ['push-up', 'knees'], 'incline-push-up': ['push-up', 'incline'],
  'db-bench': ['dumbbell-bench-press', 'dumbbells'], 'lat-pulldown': ['lat-pulldown', 'wide'],
};
export const hasClip = id => id in CLIPS;

// App muscles <-> the body's muscle groups.
const GROUP = { chest: 'pecs', shoulders: 'delts', biceps: 'biceps', triceps: 'triceps', forearms: 'forearms', abs: 'core', obliques: 'core',
  lats: 'lats', traps: 'traps', lowerBack: 'erectors', glutes: 'glutes', quads: 'quads', hamstrings: 'hamstrings', calves: 'calves' };
const PICK = { pecs: 'chest', delts: 'shoulders', biceps: 'biceps', triceps: 'triceps', forearms: 'forearms', core: 'abs', lats: 'lats', traps: 'traps',
  erectors: 'lowerBack', glutes: 'glutes', quads: 'quads', adductors: 'quads', hipflex: 'quads', hamstrings: 'hamstrings', calves: 'calves', tibialis: 'calves', neck: 'traps' };
const ALL_GROUPS = ['quads', 'glutes', 'hamstrings', 'adductors', 'erectors', 'core', 'pecs', 'triceps', 'delts', 'lats', 'traps', 'forearms', 'calves', 'tibialis', 'hipflex', 'biceps', 'neck', 'face'];
const STAND = { d: 0, uarm: -8, farm: -8 };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let engine = null, loading = null, owner = null, scene = { kind: 'highlight', primary: [], secondary: [] }, last = performance.now();
const clip = { key: '', ex: null, variant: null, poses: null, t: 0, prevD: 0 };
const listeners = new Set();
let status = { state: 'idle', progress: 0, bytes: 0, source: null };
const setStatus = patch => { status = { ...status, ...patch }; listeners.forEach(fn => fn(status)); };
export const getStatus = () => status;
export const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };

// The canvas lives in one host element that moves between slots.
const host = document.createElement('div');
host.style.cssText = 'position:absolute;inset:0';
host.innerHTML = '<div data-tags style="position:absolute;inset:0;pointer-events:none"></div><svg data-leads style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg>';

/** Design tokens resolved to real colours, so the body matches the 2D UI in both themes. */
const probe = document.createElement('i');
function token(name) {
  if (!probe.isConnected) { probe.style.display = 'none'; document.body.append(probe); }
  probe.style.color = `var(${name})`;
  return getComputedStyle(probe).color;
}
let tones = {};
function readTones() {
  tones = { rest: anatomy.rest, brand: token('--c-brand'), avoid: token('--c-xp'), primary: token('--c-move'), secondary: token('--c-heat-2'),
    heat: [0, 1, 2, 3, 4].map(i => token(`--c-heat-${i}`)) };
}

const exercises = () => (engine.exercises ??= loadExercises('en'));
const anchorFor = (ex, v) => { const a = v.anchor || ex.anchor; return { point: a.point, at: a.at || engine.body.anchorRest(a.point).toArray() }; };
const stand = () => engine.body.applyPose(STAND, { point: 'toes', at: engine.body.anchorRest('toes').toArray() });

function useClip(id) {
  const key = CLIPS[id] ? CLIPS[id].join('/') : 'stand';
  if (clip.key === key) return;
  clip.key = key; clip.t = 0;
  const { viewer, kit } = engine;
  if (key === 'stand') {
    clip.ex = null;
    kit.setVariant('stand', {}, () => { stand(); return STAND; });
    viewer.setFraming([0, 0.9, 0]);
    return;
  }
  const [exId, vId] = CLIPS[id];
  clip.ex = exercises().find(e => e.id === exId);
  clip.variant = clip.ex.variants.find(v => v.id === vId) || clip.ex.variants[0];
  clip.poses = posesFor(clip.ex, clip.variant);
  const applyAt = name => { const p = sampleRep(clip.ex.timeline, clip.poses, name === 'start' ? 0 : 0.57); engine.body.applyPose(p, anchorFor(clip.ex, clip.variant), !!clip.variant.kit?.hold); return p; };
  viewer.setFraming(clip.variant.framing || clip.ex.framing);
  kit.setVariant(key, clip.variant.kit, applyAt);
  viewer.setMuscles(Object.entries(clip.ex.muscles).map(([gid, r]) => ({ id: gid, n: gid, r })));
  ALL_GROUPS.forEach(g => engine.body.mats[g]?.color.set(tones.rest));
}

function paint() {
  const { body } = engine, colourOf = {};
  const set = (muscles, c) => muscles.forEach(m => { if (GROUP[m]) colourOf[GROUP[m]] = c; });
  if (scene.kind === 'select') { set(scene.avoid || [], tones.avoid); set(scene.selected || [], tones.brand); }
  else if (scene.kind === 'heat') for (const m in scene.levels || {}) { if (GROUP[m]) colourOf[GROUP[m]] = tones.heat[scene.levels[m]] || tones.rest; }
  else { set(scene.secondary || [], tones.secondary); set(scene.primary || [], tones.primary); }
  ALL_GROUPS.forEach(g => body.mats[g]?.color.set(colourOf[g] || tones.rest));
}

function applyShape() {
  if (!engine) return;
  const s = scene.shape, root = engine.body.root;
  if (!s) { root.scale.set(1, 1, 1); return; }
  const bmi = s.weightKg / (s.heightCm / 100) ** 2, widen = Math.min(1.35, Math.max(0.8, bmi / 23));
  root.scale.set(widen, s.heightCm / 175, widen);
}

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min((now - last) / 1000, 0.1); last = now;
  if (!owner || !host.isConnected || !engine) return;
  const { viewer, kit } = engine, playing = scene.kind === 'exercise' && clip.ex;
  let d = 0, rising = false;
  if (playing) {
    if (!reduceMotion && scene.playing !== false) clip.t = advance(clip.t, dt, 1, [0, 1], clip.ex.repSeconds);
    const pose = sampleRep(clip.ex.timeline, clip.poses, clip.t);
    engine.body.applyPose(pose, anchorFor(clip.ex, clip.variant), !!clip.variant.kit?.hold);
    d = pose.d ?? 0; rising = d < clip.prevD - 1e-4; clip.prevD = d;
    kit.update(d); kit.fadeNear(viewer.camera.position);
  } else paint();
  viewer.frame({ depth: d, rising, emphasis: clip.variant?.emphasis, colourMode: playing ? 'effort' : 'custom', paintNeeded: false,
    layers: { muscles: true, bone: true, skin: false }, angleDefs: [], showAngles: false, line: null, showNames: false, showStance: false,
    focus: null, focusLabel: '', focusName: '' }, now);
}

function applyScene() {
  if (!engine) return;
  useClip(scene.kind === 'exercise' ? scene.exerciseId : null);
  if (clip.key === 'stand') stand();
  applyShape();
  engine.viewer.setView(scene.side === 'back' ? 'back' : clip.ex ? 'three' : 'front');
}

/** Loads the engine and the body once; every later call returns the same promise. */
export function load() {
  if (loading) return loading;
  setStatus({ state: 'loading', progress: 0 });
  loading = (async () => {
    const THREE = await import('three');
    const [{ OrbitControls }, { Line2 }, { LineGeometry }, { LineMaterial }, { RoomEnvironment }] = await Promise.all([
      import('three/addons/controls/OrbitControls.js'), import('three/addons/lines/Line2.js'), import('three/addons/lines/LineGeometry.js'),
      import('three/addons/lines/LineMaterial.js'), import('three/addons/environments/RoomEnvironment.js')]);
    const data = await loadBody(FREE_BODY, (progress, bytes) => setStatus({ progress, bytes }));
    const body = buildBody(THREE, data);
    const viewer = createViewer({ THREE, addons: { OrbitControls, Line2, LineGeometry, LineMaterial, RoomEnvironment }, container: host, body, muscles: [], reduceMotion,
      onPick: g => { if (scene.kind === 'select' && PICK[g]) scene.onTap?.(PICK[g]); } });
    const kit = createEquipment(THREE, viewer.scene, body);
    engine = { THREE, body, viewer, kit };
    const theme = () => {
      const dt = document.documentElement.dataset.theme, dark = dt ? dt === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      viewer.setTheme(dark); kit.setTheme(colours(dark).frame); readTones();
    };
    theme();
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    applyScene();
    setStatus({ state: 'ready', progress: 1, source: data.source, bytes: data.bytes });
    requestAnimationFrame(tick);
  })().catch(err => { console.error(err); loading = null; setStatus({ state: 'error' }); });
  return loading;
}

/** Shows the player in `slot` with `next` scene. The newest slot wins. */
export function attach(slot, next) {
  owner = slot; slot.append(host); scene = next; applyScene(); load();
}
/** Updates the scene of `slot` (ignored if another slot has taken the player). */
export function update(slot, next) {
  if (slot !== owner) return;
  const moved = next.kind !== scene.kind || next.exerciseId !== scene.exerciseId || next.side !== scene.side;
  scene = next;
  if (moved) applyScene(); else applyShape();
}
export function detach(slot) {
  if (slot !== owner) return;
  owner = null; host.remove();
}
