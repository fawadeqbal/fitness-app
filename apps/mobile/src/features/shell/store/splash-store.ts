import {
  initialSplashState,
  splashReducer,
  type SplashEvent,
  type SplashState,
} from '@fitness/core';
import { create } from 'zustand';

/** The launch splash machine (packages/core). One per app launch; never reset in the app. */
interface SplashStore {
  splash: SplashState;
  send: (event: SplashEvent) => void;
}

export const useSplashStore = create<SplashStore>((set) => ({
  splash: initialSplashState,
  send: (event) => set((store) => ({ splash: splashReducer(store.splash, event) })),
}));
