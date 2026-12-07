import { focusManager, onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { subscribeToConnectivity } from './network';

/**
 * Tells TanStack Query when the phone has signal and when the app is in front (adapter over
 * NetInfo and AppState). Every query then pauses instead of failing offline, keeps showing what
 * it has, and refreshes stale data when the signal returns or the app comes back to the front.
 * Call once at startup; returns a function that undoes it (tests).
 */
export function connectQueryNetwork(): () => void {
  onlineManager.setEventListener((setOnline) => subscribeToConnectivity(setOnline));
  focusManager.setEventListener((setFocused) => {
    const subscription = AppState.addEventListener('change', (state) =>
      setFocused(state === 'active'),
    );
    return () => subscription.remove();
  });
  return () => {
    onlineManager.setEventListener(() => undefined);
    focusManager.setEventListener(() => undefined);
  };
}

const isOnlineNow = () => onlineManager.isOnline();

/** Whether the phone has signal: the one source every screen and the sync engine read. */
export function useIsOnline(): boolean {
  return useSyncExternalStore(onlineManager.subscribe.bind(onlineManager), isOnlineNow);
}

/** The same answer outside React (the sync engine). */
export const isOnline = isOnlineNow;
