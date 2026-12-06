import { useState, useSyncExternalStore } from 'react';

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(REDUCE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** True on the server, so the static HTML always carries the light still frame. */
const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => true,
  );

/**
 * Play/pause for the 3D clips. Plays by default, except when the visitor asked the system
 * for less motion (or before the page is interactive); their own choice always wins.
 */
export function usePlayback() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const isPlaying = choice ?? !prefersReducedMotion;
  return { isPlaying, toggle: () => setChoice(!isPlaying) };
}
