import { UnistylesRuntime } from 'react-native-unistyles';

/** The person's choice in You › Appearance: follow the phone, or always light or dark. */
export const APPEARANCES = ['system', 'light', 'dark'] as const;
export type Appearance = (typeof APPEARANCES)[number];

export const isAppearance = (value: unknown): value is Appearance =>
  APPEARANCES.some((appearance) => appearance === value);

/** Applies an appearance at once, without re-rendering React (adapter over Unistyles). */
export function applyAppearance(appearance: Appearance): void {
  if (appearance === 'system') {
    UnistylesRuntime.setAdaptiveThemes(true);
    return;
  }
  UnistylesRuntime.setAdaptiveThemes(false);
  UnistylesRuntime.setTheme(appearance);
}
