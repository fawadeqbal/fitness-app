import {
  DEFAULT_CAMERA_MODE,
  DEFAULT_LOOK,
  type BodyLook,
  type BodyView,
  type CameraMode,
} from '@fitness/body3d';
import { create } from 'zustand';

/** Playback speeds the speed button steps through, slowest first. */
export const VIEWER_SPEEDS = [0.25, 0.5, 1, 1.5, 2] as const;
export type ViewerSpeed = (typeof VIEWER_SPEEDS)[number];
const NORMAL_SPEED: ViewerSpeed = 1;

/** UI state only: how the person has set up the full-screen 3D view. */
interface ViewerState {
  view: BodyView;
  look: BodyLook;
  cameraMode: CameraMode;
  speed: ViewerSpeed;
  isChromeShown: boolean;
  isToolsOpen: boolean;
  setView: (view: BodyView) => void;
  patchLook: (changes: Partial<BodyLook>) => void;
  patchCameraMode: (changes: Partial<CameraMode>) => void;
  /** The next speed, wrapping from the fastest back to the slowest. */
  nextSpeed: () => void;
  setChromeShown: (isShown: boolean) => void;
  setToolsOpen: (isOpen: boolean) => void;
  /** A fresh viewer for a new move: the look stays, the camera starts over. */
  startOver: () => void;
}

export const useViewerStore = create<ViewerState>((set) => ({
  view: 'auto',
  look: DEFAULT_LOOK,
  cameraMode: DEFAULT_CAMERA_MODE,
  speed: NORMAL_SPEED,
  isChromeShown: true,
  isToolsOpen: false,
  setView: (view) => set({ view }),
  patchLook: (changes) => set((state) => ({ look: { ...state.look, ...changes } })),
  patchCameraMode: (changes) =>
    set((state) => ({ cameraMode: { ...state.cameraMode, ...changes } })),
  nextSpeed: () =>
    set((state) => ({
      speed:
        VIEWER_SPEEDS[(VIEWER_SPEEDS.indexOf(state.speed) + 1) % VIEWER_SPEEDS.length] ??
        NORMAL_SPEED,
    })),
  setChromeShown: (isChromeShown) => set({ isChromeShown }),
  setToolsOpen: (isToolsOpen) => set({ isToolsOpen }),
  startOver: () =>
    set({
      view: 'auto',
      cameraMode: DEFAULT_CAMERA_MODE,
      speed: NORMAL_SPEED,
      isChromeShown: true,
      isToolsOpen: false,
    }),
}));
