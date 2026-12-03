import { StyleSheet } from 'react-native-unistyles';

import { breakpoints, darkTheme, lightTheme, type AppTheme } from './tokens';

type AppBreakpoints = typeof breakpoints;

declare module 'react-native-unistyles' {
  export interface UnistylesThemes {
    light: AppTheme;
    dark: AppTheme;
  }
  // Interface merging with a type alias is the documented Unistyles pattern.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

/**
 * Registers both themes. Import this file once, first, in the app entry (ADR-001).
 * `adaptiveThemes` follows the system light/dark setting without React re-renders.
 */
StyleSheet.configure({
  themes: { light: lightTheme, dark: darkTheme },
  breakpoints,
  settings: { adaptiveThemes: true },
});
