import { useUnistyles } from 'react-native-unistyles';

/** Colours the 3D body paints with: the same tokens as the 2D body map. */
export interface BodyTones {
  brand: string;
  avoid: string;
  primary: string;
  secondary: string;
  heat: readonly [string, string, string, string, string];
}

/** The 3D body's colours for the active theme, so it matches the 2D UI in light and dark. */
export function useBodyTones(): { isDark: boolean; tones: BodyTones } {
  const { theme, rt } = useUnistyles();
  return {
    isDark: rt.themeName === 'dark',
    tones: {
      brand: theme.color.brand.solid,
      avoid: theme.color.status.warning,
      primary: theme.color.accent.move,
      secondary: theme.color.heat[2],
      heat: theme.color.heat,
    },
  };
}
