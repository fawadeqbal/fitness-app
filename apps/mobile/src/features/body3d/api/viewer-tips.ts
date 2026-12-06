import type { KeyValueStore } from '@/lib/key-value-store';

const GESTURES_SEEN = 'gestures-seen';

/** One-time tips in the full-screen viewer, remembered on this phone. */
export interface ViewerTips {
  hasSeenGestures(): boolean;
  markGesturesSeen(): void;
}

export function createViewerTips(store: KeyValueStore): ViewerTips {
  return {
    hasSeenGestures: () => store.getString(GESTURES_SEEN) === 'true',
    markGesturesSeen: () => store.set(GESTURES_SEEN, 'true'),
  };
}
