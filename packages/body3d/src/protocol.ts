import { MUSCLE_IDS, type MuscleId } from '@fitness/core';

export type BodySide = 'front' | 'back';

/** Training load per muscle: 0 (none this week) to 4 (most). */
export type BodyHeatLevel = 0 | 1 | 2 | 3 | 4;

/** How tall and heavy the person is, so the onboarding body looks like them. */
export interface BodyShape {
  readonly heightCm: number;
  readonly weightKg: number;
}

/** What the body shows. Exercises name a motion; the model provider knows how to play it. */
export type BodyScene =
  | {
      readonly kind: 'exercise';
      /** Null when the current body has no motion for the move: its muscles are lit instead. */
      readonly motionId: string | null;
      readonly primary: readonly MuscleId[];
      readonly secondary: readonly MuscleId[];
      readonly side?: BodySide;
      readonly playing?: boolean;
    }
  | {
      readonly kind: 'highlight';
      readonly primary: readonly MuscleId[];
      readonly secondary: readonly MuscleId[];
      readonly side?: BodySide;
      readonly shape?: BodyShape;
    }
  | {
      readonly kind: 'select';
      readonly selected: readonly MuscleId[];
      readonly avoid?: readonly MuscleId[];
      readonly side?: BodySide;
    }
  | {
      readonly kind: 'heat';
      readonly levels: Readonly<Partial<Record<MuscleId, BodyHeatLevel>>>;
      readonly side?: BodySide;
    };

/**
 * Common form mistakes the body can act out, so the app can show a move done wrong next to the
 * same move done well. Each move lists the ones it has (see the 'clip' event); the app names
 * them in its own languages.
 */
export const FORM_MISTAKE_IDS = [
  'valgus',
  'heels',
  'round',
  'sag',
  'pike',
  'head',
  'squat',
  'look',
  'swing',
  'hunch',
  'arch',
  'lean',
  'hips',
  'drift',
  'neck',
  'short',
  'elbows',
  'tuck',
] as const;

export type FormMistakeId = (typeof FORM_MISTAKE_IDS)[number];

/** Design-token colours the body paints with, resolved for the current theme. */
export interface BodyTones {
  readonly brand: string;
  readonly avoid: string;
  readonly primary: string;
  readonly secondary: string;
  /** Heat levels 0 (none) to 4 (max). */
  readonly heat: readonly [string, string, string, string, string];
}

/** App -> player page. */
export type PlayerCommand =
  | {
      readonly type: 'init';
      /** Local file of the cached body model. */
      readonly modelUri: string;
      readonly dark: boolean;
      readonly tones: BodyTones;
      readonly reduceMotion: boolean;
      readonly scene: BodyScene;
    }
  | { readonly type: 'scene'; readonly scene: BodyScene }
  | { readonly type: 'theme'; readonly dark: boolean; readonly tones: BodyTones }
  | { readonly type: 'visible'; readonly visible: boolean }
  | {
      readonly type: 'playback';
      readonly playing?: boolean;
      /** 0.25 to 2; the page clamps it. */
      readonly speed?: number;
      /** Jump to this point of the rep, 0 to 1. */
      readonly t?: number;
    }
  | { readonly type: 'view'; readonly view: BodyView }
  /** Act out one of the move's mistakes, or null for good form. */
  | { readonly type: 'mistake'; readonly id: FormMistakeId | null }
  | { readonly type: 'camera'; readonly move: CameraMove }
  | ({ readonly type: 'cameraMode' } & CameraMode)
  | { readonly type: 'look'; readonly look: BodyLook };

/**
 * Where the camera looks from. 'auto' is the angle the move is best seen from, 'three' is
 * three-quarter, and knee, hip and hand are close-ups on that joint.
 */
export type BodyView =
  'auto' | 'front' | 'side' | 'back' | 'three' | 'top' | 'knee' | 'hip' | 'hand';

/** One-off camera moves: back to the view's start, or a step closer or further. */
export type CameraMove = 'reset' | 'zoomIn' | 'zoomOut';

/** How gestures drive the camera. */
export interface CameraMode {
  /** Gestures leave the camera where it is. */
  readonly isLocked: boolean;
  /** The camera slowly circles the body (never with Reduce Motion). */
  readonly isOrbiting: boolean;
  /** Left and right swapped, to follow along as in a mirror. */
  readonly isMirrored: boolean;
}

/** How the body is drawn: muscles over bones, bones only, or bones in a faint skin. */
export type BodyStyle = 'muscles' | 'skeleton' | 'xray';

/** What the stage draws besides the body. */
export interface BodyLook {
  readonly style: BodyStyle;
  /** Joint angles in degrees, on the moves that define them. */
  readonly isAnglesShown: boolean;
  readonly isKitShown: boolean;
  readonly isFloorShown: boolean;
}

export const DEFAULT_LOOK: BodyLook = {
  style: 'muscles',
  isAnglesShown: false,
  isKitShown: true,
  isFloorShown: true,
};

export const DEFAULT_CAMERA_MODE: CameraMode = {
  isLocked: false,
  isOrbiting: false,
  isMirrored: false,
};

/** Where the move is, reported while it plays and after every change. */
export interface BodyProgress {
  /** Position in the rep, 0 to 1. */
  readonly t: number;
  readonly isPlaying: boolean;
  readonly speed: number;
}

export type PlayerState = 'idle' | 'loading' | 'ready' | 'error';

/** Player page -> app. */
export type PlayerEvent =
  | { readonly type: 'page-ready' }
  | { readonly type: 'status'; readonly state: PlayerState }
  | { readonly type: 'pick'; readonly muscle: MuscleId }
  | ({ readonly type: 'progress' } & BodyProgress)
  /** Sent when the move changes: what the move can show, including the mistakes it can act out. */
  | {
      readonly type: 'clip';
      readonly hasAngles: boolean;
      readonly mistakes: readonly FormMistakeId[];
    };

const STATES: ReadonlySet<string> = new Set<PlayerState>(['idle', 'loading', 'ready', 'error']);
const MUSCLES: ReadonlySet<string> = new Set<MuscleId>(MUSCLE_IDS);

const MISTAKES: ReadonlySet<string> = new Set<FormMistakeId>(FORM_MISTAKE_IDS);

const isState = (value: string): value is PlayerState => STATES.has(value);
const isMistake = (value: unknown): value is FormMistakeId =>
  typeof value === 'string' && MISTAKES.has(value);
const isMuscle = (value: string): value is MuscleId => MUSCLES.has(value);

const isUnitNumber = (value: unknown): value is number =>
  typeof value === 'number' && value >= 0 && value <= 1;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * Reads a message from the page. The page is ours, but anything crossing the bridge is parsed
 * rather than trusted; unknown shapes are ignored.
 */
export function parsePlayerEvent(data: string): PlayerEvent | null {
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (!isObject(value)) return null;
  if (value.type === 'page-ready') return { type: 'page-ready' };
  if (value.type === 'status' && typeof value.state === 'string' && isState(value.state)) {
    return { type: 'status', state: value.state };
  }
  if (value.type === 'pick' && typeof value.muscle === 'string' && isMuscle(value.muscle)) {
    return { type: 'pick', muscle: value.muscle };
  }
  if (value.type === 'clip' && typeof value.hasAngles === 'boolean') {
    // An older page sends no list; a newer one may name mistakes this app cannot label yet.
    const mistakes = Array.isArray(value.mistakes) ? value.mistakes.filter(isMistake) : [];
    return { type: 'clip', hasAngles: value.hasAngles, mistakes };
  }
  if (
    value.type === 'progress' &&
    isUnitNumber(value.t) &&
    typeof value.playing === 'boolean' &&
    typeof value.speed === 'number' &&
    Number.isFinite(value.speed)
  ) {
    return { type: 'progress', t: value.t, isPlaying: value.playing, speed: value.speed };
  }
  return null;
}

/** The script the app injects to hand the page one command. */
export const commandScript = (command: PlayerCommand): string =>
  `window.body3d && window.body3d.receive(${JSON.stringify(JSON.stringify(command))}); true;`;
