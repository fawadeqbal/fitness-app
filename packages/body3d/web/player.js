// The one 3D body player. Every place that shows the body (onboarding, Train, the exercise
// guide, the workout player, finish, progress, admin) hands it a scene:
//   exercise  - plays the move's motion with muscles warming as they work (or lights them)
//   highlight - main and helper muscles lit on a standing body
//   select    - tap muscles to pick them (focus in brand colour, sore ones in amber)
//   heat      - this week's training load per muscle (tap a muscle to pick it)
// The body comes from a model provider (free anatomy now, the Pro rigged body later) through
// `loadModel`; exercises only name a motion, so swapping the provider changes no screen.
// Rendering is on demand: frames run only while something moves, so a still body costs nothing.
import { loadExercises, posesFor } from './engine/exercises/index.js';
import { sampleRep, advance } from './engine/core.js';
import { buildBody } from './engine/rig.js';
import { createViewer } from './engine/viewer.js';
import { createEquipment } from './engine/equipment.js';
import { colours, anatomy } from './engine/tokens.js';
import { createReach } from './engine/reach.js';
import { createProps } from './engine/props.js';
import { createMachines } from './engine/machines.js';
import { LIBRARY } from './engine/library/index.js';

/** Free provider: the Heatsy Body Model (CC BY-SA 4.0) and its procedural clips. */
export const FREE_BODY = {
  id: 'free-anatomy',
  version: 2,
  bytes: 4_651_210,
  credit:
    'Body: Heatsy Body Model (DDDEV LTD), adapted from Z-Anatomy and BodyParts3D, CC BY-SA 4.0',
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
export const hasMotion = (motionId) =>
  Boolean(motionId && (motionId in MOTIONS || motionId in LIBRARY));
/** Every motion id the free body can play: the guided exercises plus the movement library. */
export const MOTION_IDS = [...Object.keys(MOTIONS), ...Object.keys(LIBRARY)];
const ROLE = { primary: 'primary', secondary: 'secondary' };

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
/** How often the rep position is reported while playing. */
const PROGRESS_EVERY_MS = 120;
/** Camera angles the person can pick; 'auto' follows the move. */
const VIEW_CHOICES = new Set([
  'auto',
  'front',
  'side',
  'back',
  'three',
  'top',
  'knee',
  'hip',
  'hand',
]);
/** Which meshes each body style draws. */
const STYLE_LAYERS = {
  // The muscle body carries its own mannequin head, hands and feet; the skeleton shows on its own.
  muscles: { muscles: true, bone: false, skin: false },
  skeleton: { muscles: false, bone: true, skin: false },
  xray: { muscles: false, bone: true, skin: true },
};
const DEFAULT_LOOK = { style: 'muscles', angles: false, kit: true, floor: true };
const ZOOMS = { zoomIn: true, zoomOut: false };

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
  onProgress = () => {},
  onClip = () => {},
}) {
  let engine = null;
  let loading = null;
  let tones = { rest: anatomy.rest, ...initialTones };
  let isDark = dark;
  let scene = { kind: 'highlight', primary: [], secondary: [] };
  let isVisible = true;
  let frameId = 0;
  let last = 0;
  const clip = { key: '', ex: null, variant: null, poses: null, lib: null, t: 0, prevD: 0 };
  // Playback, driven by the app's controls: play or pause, speed, and seeking within the rep.
  const playback = { playing: !reduceMotion, speed: 1 };
  let viewChoice = 'auto';
  // The wrong-form version being shown, by mistake id; null plays the move done well.
  let mistakeId = null;
  let look = DEFAULT_LOOK;
  let lastProgressAt = 0;

  const exercises = () => (engine.exercises ??= loadExercises('en'));
  const anchorFor = (ex, v) => {
    const a = v.anchor || ex.anchor;
    return { point: a.point, at: a.at || engine.body.anchorRest(a.point).toArray() };
  };
  const stand = () =>
    engine.body.applyPose(STAND, { point: 'toes', at: engine.body.anchorRest('toes').toArray() });

  function useClip(motionId) {
    const key =
      motionId in LIBRARY ? motionId : hasMotion(motionId) ? MOTIONS[motionId].join('/') : 'stand';
    if (clip.key === key) return;
    clip.key = key;
    clip.t = 0;
    mistakeId = null;
    clip.lib = null;
    const { viewer, kit, reach } = engine;
    reach.setMotion(null);
    ALL_GROUPS.forEach((g) => engine.body.mats[g]?.color.set(tones.rest));
    if (key === 'stand') {
      clip.ex = null;
      kit.setVariant('stand', {}, () => {
        stand();
        return STAND;
      });
      viewer.setFraming([0, 0.9, 0]);
      return;
    }
    if (motionId in LIBRARY) {
      clip.ex = null;
      clip.lib = LIBRARY[motionId];
      kit.setVariant('stand', {}, () => STAND);
      reach.setMotion(clip.lib);
      viewer.setFraming(clip.lib.framing, clip.lib.zoom);
      viewer.setMuscles(libraryMuscles());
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
  }

  /** The exercise's own muscles (from the app) as the body's groups, main ones winning. */
  function libraryMuscles() {
    const roles = {};
    for (const r of ['secondary', 'primary'])
      for (const m of scene[r] || []) if (GROUP[m]) roles[GROUP[m]] = ROLE[r];
    // A body that works hard to hold still: the trunk always helps.
    roles.core ??= 'stabilizer';
    return Object.entries(roles).map(([id, r]) => ({ id, n: id, r }));
  }

  /** The current move's common mistakes, each a pose change that shows the wrong form. */
  const mistakes = () => (clip.lib ? clip.lib.mistakes : clip.ex?.mistakes) || [];
  const mistake = () => mistakes().find((m) => m.id === mistakeId) || null;

  /** Poses the body for the current motion at rep time t; returns the pose. */
  function poseAt(t) {
    if (clip.lib) {
      const lib = clip.lib,
        pose = sampleRep(lib.timeline, lib.poses, t, mistake(), lib.arcs);
      const base = lib.anchor.at ?? engine.body.anchorRest(lib.anchor.point).toArray();
      const at = [
        base[0] + (pose.side ?? 0),
        base[1] + (pose.lift ?? 0),
        base[2] + (pose.shift ?? 0),
      ];
      engine.body.applyPose(pose, { point: lib.anchor.point, at }, false, lib.armGrip || 'soft');
      engine.reach.update(pose, t);
      return pose;
    }
    const pose = sampleRep(clip.ex.timeline, clip.poses, t, mistake(), clip.ex.arcs);
    engine.body.applyPose(pose, anchorFor(clip.ex, clip.variant), !!clip.variant.kit?.hold);
    engine.kit.update(pose.d ?? 0);
    return pose;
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

  const hasClip = () => scene.kind === 'exercise' && (clip.ex || clip.lib);
  const isPlaying = () => hasClip() && playback.playing && scene.playing !== false;
  const repSeconds = () => (clip.lib ? clip.lib.repSeconds : clip.ex.repSeconds);

  function frame(now) {
    frameId = 0;
    const dt = last ? Math.min((now - last) / 1000, MAX_STEP_S) : 0;
    last = now;
    const { viewer, kit } = engine;
    const playing = hasClip();
    let d = 0;
    let rising = false;
    if (playing) {
      if (isPlaying()) {
        clip.t = advance(clip.t, dt, playback.speed, [0, 1], repSeconds());
        reportProgress(now);
      }
      const pose = poseAt(clip.t);
      d = pose.d ?? 0;
      rising = d < clip.prevD - 1e-4;
      clip.prevD = d;
      kit.fadeNear(viewer.camera.position);
    } else paint();
    viewer.frame(
      {
        depth: d,
        rising,
        emphasis: clip.lib ? {} : clip.variant?.emphasis,
        colourMode: playing ? 'effort' : 'custom',
        paintNeeded: false,
        layers: {
          ...(STYLE_LAYERS[look.style] || STYLE_LAYERS.muscles),
          kit: look.kit,
          floor: look.floor,
        },
        angleDefs: angleDefs(),
        showAngles: look.angles,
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

  /** The joint angles the current move can mark (the guided exercises define them). */
  function angleDefs() {
    if (!clip.ex) return [];
    // Numbers only: the page has no translated joint names, and the degrees read in any language.
    return (clip.variant?.angles || clip.ex.angles || []).map((a) => ({ ...a, label: '' }));
  }

  /** Tells the app where the rep is, a few times a second, for its scrubber. */
  function reportProgress(now, force = false) {
    if (!force && now - lastProgressAt < PROGRESS_EVERY_MS) return;
    lastProgressAt = now;
    onProgress({ t: clip.t, playing: isPlaying(), speed: playback.speed });
  }

  function request() {
    if (!engine || !isVisible || frameId) return;
    frameId = requestAnimationFrame(frame);
  }

  /** The person's chosen angle, else the one the scene or the move is best seen from. */
  function cameraView() {
    if (viewChoice !== 'auto') return viewChoice;
    // A wrong form is shown from where it is easiest to see (knees caving in: from the front).
    if (mistake()) return mistake().view;
    return scene.side === 'back' ? 'back' : clip.lib ? clip.lib.view : clip.ex ? 'three' : 'front';
  }

  function applyScene() {
    if (!engine) return;
    useClip(scene.kind === 'exercise' ? scene.motionId : null);
    if (clip.key === 'stand') stand();
    applyShape();
    engine.viewer.setView(cameraView());
    reportProgress(performance.now(), true);
    onClip({ hasAngles: angleDefs().length > 0, mistakes: mistakes().map((m) => m.id) });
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
    onStatus({ state: 'loading', progress: 0, bytes: 4_651_210, source: null });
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
          if ((scene.kind === 'select' || scene.kind === 'heat') && PICK[g]) onPick(PICK[g]);
        },
        onChange: request,
      });
      const kit = createEquipment(THREE, viewer.scene, body);
      const props = createProps(THREE);
      const reach = createReach(
        THREE,
        viewer.scene,
        body,
        props,
        createMachines(THREE, props.kitParts),
      );
      engine = { THREE, body, viewer, kit, reach };
      applyTheme();
      applyScene();
      onStatus({ state: 'ready', progress: 1, bytes: data.bytes, source: data.source });
    })().catch((err) => {
      loading = null;
      onStatus({
        state: 'error',
        progress: 0,
        bytes: 4_651_210,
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
    /**
     * Play or pause, change speed (0.25 to 2) or jump to a point in the rep (t from 0 to 1).
     * Reduce Motion starts paused; the person can still press play.
     */
    setPlayback({ playing, speed, t } = {}) {
      if (typeof playing === 'boolean') playback.playing = playing;
      if (typeof speed === 'number') playback.speed = Math.min(Math.max(speed, 0.25), 2);
      if (typeof t === 'number') clip.t = Math.min(Math.max(t, 0), 1);
      last = 0;
      if (engine) reportProgress(performance.now(), true);
      request();
    },
    /**
     * Show the move done wrong (a mistake id the 'clip' report listed), or null for good form.
     * Unknown ids show good form, so the app can never leave the body stuck in a bad pose.
     */
    setMistake(id) {
      mistakeId = typeof id === 'string' ? id : null;
      if (!engine) return;
      if (!mistake()) mistakeId = null;
      engine.viewer.setView(cameraView());
      request();
    },
    /** Look from the front, the side or the back, or 'auto' for the move's own best angle. */
    setView(view) {
      viewChoice = VIEW_CHOICES.has(view) ? view : 'auto';
      if (engine) engine.viewer.setView(cameraView());
      request();
    },
    /** Back to the view's start, or a step in or out. */
    moveCamera(move) {
      if (!engine) return;
      if (move === 'reset') engine.viewer.setView(cameraView());
      else if (move in ZOOMS) engine.viewer.zoomStep(ZOOMS[move]);
      request();
    },
    /** Lock, slow orbit and mirror: see viewer.setCameraMode. */
    setCameraMode(mode) {
      engine?.viewer.setCameraMode(mode);
      request();
    },
    /**
     * What is drawn: body style (muscles, skeleton, x-ray), joint angles, the equipment and the
     * floor. Anything left out keeps its default.
     */
    setLook(next) {
      look = { ...DEFAULT_LOOK, ...next };
      request();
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
