import { darkColors, lightColors } from './color-themes';
import { darkElevation, lightElevation } from './elevation';
import { duration, easing, pressScale, spring } from './motion';
import { breakpoints, opacity, radius, size, space, zIndex } from './space';
import { fontFamily, scriptOverrides, textStyles } from './typography';

export type { ColorTokens } from './color-themes';
export type { ElevationLevel, ElevationTokens } from './elevation';
export type { FontFamilyToken, TextStyleToken, TextVariant } from './typography';
export { breakpoints };
export { fontFamily, textStyles } from './typography';
export { duration } from './motion';

const shared = {
  space,
  radius,
  size,
  opacity,
  zIndex,
  font: { family: fontFamily, text: textStyles, scripts: scriptOverrides },
  motion: { duration, easing, spring, pressScale },
} as const;

/** The two app themes. Registered with Unistyles (`adaptiveThemes: true`) in the app shell. */
export const lightTheme = { ...shared, color: lightColors, elevation: lightElevation } as const;
export const darkTheme = { ...shared, color: darkColors, elevation: darkElevation } as const;

export type AppTheme = typeof lightTheme;
export type ThemeName = 'light' | 'dark';
export const themes = { light: lightTheme, dark: darkTheme } as const satisfies Record<
  ThemeName,
  AppTheme
>;
