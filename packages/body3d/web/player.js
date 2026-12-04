// The one 3D body player. Every place that shows the body (onboarding, Train, the exercise
// guide, the workout player, finish, progress, admin) hands it a scene:
//   exercise  - plays the move's motion with muscles warming as they work (or lights them)
//   highlight - main and helper muscles lit on a standing body
//   select    - tap muscles to pick them (focus in brand colour, sore ones in amber)
//   heat      - this week's training load per muscle
// The body comes from a model provider (free anatomy now, the Pro rigged body later) through
// `loadModel`; exercises only name a motion, so swapping the provider changes no screen.
// Rendering is on demand: frames run only while something moves, so a still body costs nothing.
import { loadExercises, posesFor } from './engine/exercises/index.js';
import { sampleRep, advance } from './engine/core.js';
import { buildBody } from './engine/rig.js';
import { createViewer } from './engine/viewer.js';
import { createEquipment } from './engine/equipment.js';
import { colours, anatomy } from './engine/tokens.js';

/** Free provider: BodyParts3D / Z-Anatomy body (CC BY-SA 4.0) and its procedural clips. */
export const FREE_BODY = {
  id: 'free-anatomy',
  version: 1,
  bytes: 9_081_789,
  credit: 'Body: BodyParts3D / Z-Anatomy, CC BY-SA 4.0',
};

/**
 * Motion id -> [clip, variation] in the free provider; keep in step with BODY_MOTION_IDS in
 * packages/core/src/library/motions.ts. Anything else is shown with its muscles lit.
 */
export const MOTIONS = {
  'squat-bodyweight': ['squat', 'bodyweight'],
  'squat-box': ['squat', 'box'],
  'squat-goblet': ['squat', 'goblet'],
  'squat-barbell': ['squat', 'barbell'],
  'squat-smith': ['squat', 'smith'],
  'leg-press': ['leg-press', 'machine'],
  'rdl-dumbbells': ['romanian-deadlift', 'dumbbells'],
  'rdl-barbell': ['romanian-deadlift', 'barbell'],
  'push-up': ['push-up', 'floor'],
  'push-up-knees': ['push-up', 'knees'],
  'push-up-incline': ['push-up', 'incline'],
  'dumbbell-bench-press': ['dumbbell-bench-press', 'dumbbells'],
  'lat-pulldown-wide': ['lat-pulldown', 'wide'],
};
export const hasMotion = (motionId) => Boolean(motionId && motionId in MOTIONS);

// App muscles <-> the body's muscle groups.
const GROUP = {
  chest: 'pecs',
  shoulders: 'delts',
  biceps: 'biceps',
  triceps: 'triceps',
  forearms: 'forearms',
  abs: 'core',
  obliques: 'core',
  lats: 'lats',
  traps: 'traps',
  lowerBack: 'erectors',
  glutes: 'glutes',
  quads: 'quads',
  hamstrings: 'hamstrings',
  calves: 'calves',
};
const PICK = {
  pecs: 'chest',
  delts: 'shoulders',
  biceps: 'biceps',
  triceps: 'triceps',
  forearms: 'forearms',
  core: 'abs',
  lats: 'lats',
  traps: 'traps',
  erectors: 'lowerBack',
  glutes: 'glutes',
  quads: 'quads',
  adductors: 'quads',
  hipflex: 'quads',
  hamstrings: 'hamstrings',
  calves: 'calves',
  tibialis: 'calves',
  neck: 'traps',
};
const ALL_GROUPS = [
  'quads',
  'glutes',
  'hamstrings',
  'adductors',
  'erectors',
  'core',
  'pecs',
  'triceps',
  'delts',
  'lats',
  'traps',
  'forearms',
  'calves',
  'tibialis',
  'hipflex',
  'biceps',
  'neck',
  'face',
];
const STAND = { d: 0, uarm: -8, farm: -8 };
/** Largest step the clock may take, so a backgrounded page does not jump on return. */
const MAX_STEP_S = 0.1;

/**
 * Creates the player inside `container`.
 * - loadModel(onProgress) resolves to { manifest, bin, source, bytes }.
 * - tones: { brand, avoid, primary, secondary, heat: [5 colours] } from the design tokens.
 * - onStatus({ state, progress, bytes, source }) and onPick(muscleId) report back to the app.
 */
export function createPlayer({
  container,
  loadModel,
  tones: initialTones,
  dark = false,
  reduceMotion = false,
  onStatus = () => {},
  onPick = () => {},
}) {
  let engine = null;
  let loading = null;
  let tones = { rest: anatomy.rest, ...initialTones };
  let isDark = dark;
  let scene = { kind: 'highlight', primary: [], secondary: [] };
  let isVisible = true;
  let frameId = 0;
  let last = 0;
  const clip = { key: '', ex: null, variant: null, poses: null, t: 0, prevD: 0 };

  const exercises = () => (engine.exercises ??= loadExercises('en'));
  const anchorFor = (ex, v) => {
    const a = v.anchor || ex.anchor;
    return { point: a.point, at: a.at || engine.body.anchorRest(a.point).toArray() };
  };
  const stand = () =>
    engine.body.applyPose(STAND, { point: 'toes', at: engine.body.anchorRest('toes').toArray() });

  function useClip(motionId) {
    const key = hasMotion(motionId) ? MOTIONS[motionId].join('/') : 'stand';
    if (clip.key === key) return;
    clip.key = key;
    clip.t = 0;
    const { viewer, kit } = engine;
    if (key === 'stand') {
      clip.ex = null;
      kit.setVariant('stand', {}, () => {
        stand();
        return STAND;
      });
      viewer.setFraming([0, 0.9, 0]);
      return;
    }
    const [exId, vId] = MOTIONS[motionId];
    clip.ex = exercises().find((e) => e.id === exId);
    clip.variant = clip.ex.variants.find((v) => v.id === vId) || clip.ex.variants[0];
    clip.poses = posesFor(clip.ex, clip.variant);
    const applyAt = (name) => {
      const p = sampleRep(clip.ex.timeline, clip.poses, name === 'start' ? 0 : 0.57);
      engine.body.applyPose(p, anchorFor(clip.ex, clip.variant), !!clip.variant.kit?.hold);
      return p;
    };
    viewer.setFraming(clip.variant.framing || clip.ex.framing);
    kit.setVariant(key, clip.variant.kit, applyAt);
    viewer.setMuscles(Object.entries(clip.ex.muscles).map(([gid, r]) => ({ id: gid, n: gid, r })));
    ALL_GROUPS.forEach((g) => engine.body.mats[g]?.color.set(tones.rest));
  }

  function paint() {
    const { body } = engine;
    const colourOf = {};
    const set = (muscles, c) =>
      muscles.forEach((m) => {
        if (GROUP[m]) colourOf[GROUP[m]] = c;
      });
    if (scene.kind === 'select') {
      set(scene.avoid || [], tones.avoid);
      set(scene.selected || [], tones.brand);
    } else if (scene.kind === 'heat') {
      for (const m in scene.levels || {})
        if (GROUP[m]) colourOf[GROUP[m]] = tones.heat[scene.levels[m]] || tones.rest;
    } else {
      set(scene.secondary || [], tones.secondary);
      set(scene.primary || [], tones.primary);
    }
    ALL_GROUPS.forEach((g) => body.mats[g]?.color.set(colourOf[g] || tones.rest));
  }

  function applyShape() {
    const s = scene.shape;
    const root = engine.body.root;
    if (!s) {
      root.scale.set(1, 1, 1);
      return;
    }
    const bmi = s.weightKg / (s.heightCm / 100) ** 2;
    const widen = Math.min(1.35, Math.max(0.8, bmi / 23));
    root.scale.set(widen, s.heightCm / 175, widen);
  }

  const isPlaying = () =>
    scene.kind === 'exercise' && clip.ex && !reduceMotion && scene.playing !== false;

  function frame(now) {
    frameId = 0;
    const dt = last ? Math.min((now - last) / 1000, MAX_STEP_S) : 0;
    last = now;
    const { viewer, kit } = engine;
    const playing = scene.kind === 'exercise' && clip.ex;
    let d = 0;
    let rising = false;
    if (playing) {
      if (isPlaying()) clip.t = advance(clip.t, dt, 1, [0, 1], clip.ex.repSeconds);
      const pose = sampleRep(clip.ex.timeline, clip.poses, clip.t);
      engine.body.applyPose(pose, anchorFor(clip.ex, clip.variant), !!clip.variant.kit?.hold);
      d = pose.d ?? 0;
      rising = d < clip.prevD - 1e-4;
      clip.prevD = d;
      kit.update(d);
      kit.fadeNear(viewer.camera.position);
    } else paint();
    viewer.frame(
      {
        depth: d,
        rising,
        emphasis: clip.variant?.emphasis,
        colourMode: playing ? 'effort' : 'custom',
        paintNeeded: false,
        layers: { muscles: true, bone: true, skin: false },
        angleDefs: [],
        showAngles: false,
        line: null,
        showNames: false,
        showStance: false,
        focus: null,
        focusLabel: '',
        focusName: '',
      },
      now,
    );
    // Keep going only while the move plays or the camera is settling; a still body draws once.
    if (isVisible && (isPlaying() || viewer.isMoving?.())) request();
  }

  function request() {
    if (!engine || !isVisible || frameId) return;
    frameId = requestAnimationFrame(frame);
  }

  function applyScene() {
    if (!engine) return;
    useClip(scene.kind === 'exercise' ? scene.motionId : null);
    if (clip.key === 'stand') stand();
    applyShape();
    engine.viewer.setView(scene.side === 'back' ? 'back' : clip.ex ? 'three' : 'front');
    request();
  }

  function applyTheme() {
    if (!engine) return;
    engine.viewer.setTheme(isDark);
    engine.kit.setTheme(colours(isDark).frame);
    request();
  }

  /** Loads the engine and the body once; later calls return the same promise. */
  function load({ THREE, addons }) {
    if (loading) return loading;
    onStatus({ state: 'loading', progress: 0, bytes: 0, source: null });
    loading = (async () => {
      const data = await loadModel((progress, bytes) =>
        onStatus({ state: 'loading', progress, bytes, source: 'network' }),
      );
      const body = buildBody(THREE, data);
      const viewer = createViewer({
        THREE,
        addons,
        container,
        body,
        muscles: [],
        reduceMotion,
        onPick: (g) => {
          if (scene.kind === 'select' && PICK[g]) onPick(PICK[g]);
        },
        onChange: request,
      });
      const kit = createEquipment(THREE, viewer.scene, body);
      engine = { THREE, body, viewer, kit };
      applyTheme();
      applyScene();
      onStatus({ state: 'ready', progress: 1, bytes: data.bytes, source: data.source });
    })().catch((err) => {
      loading = null;
      onStatus({
        state: 'error',
        progress: 0,
        bytes: 0,
        source: null,
        message: String(err?.message ?? err),
      });
    });
    return loading;
  }

  return {
    load,
    setScene(next) {
      const moved =
        next.kind !== scene.kind || next.motionId !== scene.motionId || next.side !== scene.side;
      scene = next;
      if (!engine) return;
      if (moved) applyScene();
      else {
        applyShape();
        request();
      }
    },
    setTheme(dark, nextTones) {
      isDark = dark;
      tones = { ...tones, ...nextTones };
      applyTheme();
    },
    /** Off screen or in the background: stop drawing entirely. */
    setVisible(visible) {
      isVisible = visible;
      if (!visible && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
      last = 0;
      request();
    },
  };
}
