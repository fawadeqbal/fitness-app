/**
 * The launch splash as a typed state machine. Diagram and rationale: docs/SPLASH_SCREEN.md.
 *
 *   native -> intro -> (exiting | waiting) -> [slow] -> exiting -> done
 *
 * - native:  the OS splash is on screen while fonts load.
 * - intro:   the in-app splash (same picture) has replaced it and plays its short intro.
 * - waiting: the intro is over but sign-in or the profile is still loading.
 * - slow:    waiting took longer than SPLASH_SLOW_AFTER_MS; a kind "still loading" line shows.
 * - exiting: the app is ready; the splash fades out.
 * - done:    the splash is gone for this launch.
 *
 * Pure and time-free: the React side owns the timers and sends events.
 */

/** How long `waiting` lasts before the splash says it is still loading. */
export const SPLASH_SLOW_AFTER_MS = 6000;

export type SplashStatus = 'native' | 'intro' | 'waiting' | 'slow' | 'exiting' | 'done';

export interface SplashState {
  readonly status: SplashStatus;
  /** APP_READY can arrive during the intro; remembered so the intro is never cut short. */
  readonly isAppReady: boolean;
}

export type SplashEvent =
  | { readonly type: 'NATIVE_HIDDEN' }
  | { readonly type: 'INTRO_DONE' }
  | { readonly type: 'APP_READY' }
  | { readonly type: 'TIMED_OUT' }
  | { readonly type: 'EXIT_DONE' };

export const initialSplashState: SplashState = { status: 'native', isAppReady: false };

const to = (state: SplashState, status: SplashStatus): SplashState => ({ ...state, status });

export function splashReducer(state: SplashState, event: SplashEvent): SplashState {
  if (event.type === 'APP_READY' && !state.isAppReady) {
    const ready = { ...state, isAppReady: true };
    return state.status === 'waiting' || state.status === 'slow' ? to(ready, 'exiting') : ready;
  }
  switch (state.status) {
    case 'native':
      return event.type === 'NATIVE_HIDDEN' ? to(state, 'intro') : state;
    case 'intro':
      if (event.type !== 'INTRO_DONE') return state;
      return to(state, state.isAppReady ? 'exiting' : 'waiting');
    case 'waiting':
      return event.type === 'TIMED_OUT' ? to(state, 'slow') : state;
    case 'exiting':
      return event.type === 'EXIT_DONE' ? to(state, 'done') : state;
    case 'slow':
    case 'done':
      return state;
  }
}

/** The in-app splash covers the app until it has fully faded out. */
export const isSplashCovering = (state: SplashState): boolean => state.status !== 'done';
