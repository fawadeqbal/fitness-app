import { useSyncExternalStore } from 'react';

import { THEME_STORAGE_KEY } from '@/styles/theme-css';

export type ThemeName = 'light' | 'dark';

const CHANGE_EVENT = 'pulse-site-theme-change';
const DARK_QUERY = '(prefers-color-scheme: dark)';

const isThemeName = (value: unknown): value is ThemeName => value === 'light' || value === 'dark';

/** The theme on screen: the visitor's choice if they made one, otherwise the system's. */
export function readTheme(): ThemeName {
  const chosen = document.documentElement.dataset.theme;
  if (isThemeName(chosen)) return chosen;
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

export function chooseTheme(theme: ThemeName): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener('change', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Null while rendering on the server (the HTML is the same for both themes). */
export const useTheme = (): ThemeName | null =>
  useSyncExternalStore(subscribe, readTheme, () => null);
