// The prototype's binding of the shared player (packages/body3d/web/player.js): one canvas in
// one host element that moves into the newest slot, the body cached in IndexedDB, and colours
// read from the design tokens. The app binds the same player inside a WebView instead.
import { createPlayer, FREE_BODY as MODEL, hasMotion } from '../../../packages/body3d/web/player.js';
import { loadBody } from '../../../packages/body3d/web/browser-cache.js';

export const FREE_BODY = { ...MODEL, url: 'anatomy.json' };
/** Prototype exercise id -> motion id (the real library stores motion_id per exercise). */
const MOTION_OF = {
  'bodyweight-squat': 'squat-bodyweight', 'box-squat': 'squat-box', 'goblet-squat': 'squat-goblet',
  'barbell-back-squat': 'squat-barbell', 'smith-squat': 'squat-smith', 'leg-press': 'leg-press',
  rdl: 'rdl-dumbbells', 'barbell-rdl': 'rdl-barbell', 'push-up': 'push-up', 'knee-push-up': 'push-up-knees',
  'incline-push-up': 'push-up-incline', 'db-bench': 'dumbbell-bench-press', 'lat-pulldown': 'lat-pulldown-wide',
};
export const hasClip = (id) => hasMotion(MOTION_OF[id]);

const listeners = new Set();
let status = { state: 'idle', progress: 0, bytes: 0, source: null };
const setStatus = (patch) => { status = { ...status, ...patch }; listeners.forEach((fn) => fn(status)); };
export const getStatus = () => status;
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

const host = document.createElement('div');
host.style.cssText = 'position:absolute;inset:0';
host.innerHTML = '<div data-tags style="position:absolute;inset:0;pointer-events:none"></div><svg data-leads style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg>';

const probe = document.createElement('i');
function token(name) {
  if (!probe.isConnected) { probe.style.display = 'none'; document.body.append(probe); }
  probe.style.color = `var(${name})`;
  return getComputedStyle(probe).color;
}
const readTones = () => ({ brand: token('--c-brand'), avoid: token('--c-xp'), primary: token('--c-move'), secondary: token('--c-heat-2'),
  heat: [0, 1, 2, 3, 4].map((i) => token(`--c-heat-${i}`)) });
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

let owner = null;
let onTap = null;
let player = null;
let loading = null;

function ensurePlayer() {
  if (player) return player;
  player = createPlayer({
    container: host,
    loadModel: (onProgress) => loadBody(FREE_BODY, onProgress),
    tones: readTones(),
    dark: isDark(),
    reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    onStatus: (s) => setStatus(s),
    onPick: (muscle) => onTap?.(muscle),
  });
  new MutationObserver(() => player.setTheme(isDark(), readTones())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return player;
}

const toScene = (scene) => {
  onTap = scene.onTap ?? null;
  return scene.kind === 'exercise' ? { ...scene, motionId: MOTION_OF[scene.exerciseId] ?? null } : scene;
};

/** Loads three.js and the body once; later calls return the same promise. */
export function load() {
  if (loading) return loading;
  loading = (async () => {
    const THREE = await import('three');
    const [{ OrbitControls }, { Line2 }, { LineGeometry }, { LineMaterial }, { RoomEnvironment }] = await Promise.all([
      import('three/addons/controls/OrbitControls.js'), import('three/addons/lines/Line2.js'), import('three/addons/lines/LineGeometry.js'),
      import('three/addons/lines/LineMaterial.js'), import('three/addons/environments/RoomEnvironment.js')]);
    await ensurePlayer().load({ THREE, addons: { OrbitControls, Line2, LineGeometry, LineMaterial, RoomEnvironment } });
    if (status.state === 'error') loading = null;
  })();
  return loading;
}

export function attach(slot, scene) {
  owner = slot; slot.append(host);
  ensurePlayer().setScene(toScene(scene));
  player.setVisible(true);
  void load();
}
export function update(slot, scene) {
  if (slot === owner) ensurePlayer().setScene(toScene(scene));
}
export function detach(slot) {
  if (slot !== owner) return;
  owner = null; host.remove(); player?.setVisible(false);
}
