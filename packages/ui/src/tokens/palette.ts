/**
 * Primitive colour palette. Named by hue, never by role.
 *
 * Only `color-themes.ts` may read this file. Components and features use the
 * semantic tokens in the active theme (`theme.color.*`), so a theme is a token swap.
 * Ramps are generated in OKLCH (even perceived lightness per step) and clipped to sRGB.
 */
export const palette = {
  slate: {
    0: '#FFFFFF',
    50: '#F5F7FA',
    100: '#E9EBEF',
    200: '#D4D7DE',
    300: '#BABEC4',
    400: '#A1A5AB',
    500: '#898C92',
    600: '#72747B',
    700: '#5B5E63',
    750: '#54575D',
    800: '#45484D',
    900: '#303338',
    925: '#25272D',
    950: '#1D1F24',
    1000: '#0D0F15',
  },
  /** Brand: "Pulse" violet. Primary actions, focus, links, the coach. */
  violet: {
    50: '#F6F6FF',
    100: '#E8E9FF',
    200: '#D3D3FF',
    300: '#B6B4FF',
    400: '#9C95FF',
    500: '#8472FE',
    600: '#6E59E2',
    700: '#593EC7',
    800: '#4621AC',
    900: '#30246C',
    950: '#1D183E',
  },
  /** Move ring, workouts, muscle heat. */
  coral: {
    50: '#FFF4F1',
    100: '#FFE4DE',
    200: '#FFC9BB',
    300: '#FFA28A',
    400: '#FF7452',
    500: '#E8542F',
    600: '#CB380D',
    700: '#A72800',
    800: '#821D00',
    900: '#5F1200',
    950: '#391107',
  },
  /** Eat ring, nutrition, success. */
  green: {
    50: '#E5FFE9',
    100: '#BAFFC7',
    200: '#7AF69A',
    300: '#5EDB81',
    400: '#3FC168',
    500: '#17A750',
    600: '#008C3F',
    700: '#007131',
    800: '#005724',
    900: '#003F18',
    950: '#04270F',
  },
  /** Drink ring, water, info. */
  sky: {
    50: '#EEF9FF',
    100: '#D6EFFF',
    200: '#ABE0FF',
    300: '#69CAFF',
    400: '#2EB1EF',
    500: '#0097D2',
    600: '#007EB0',
    700: '#00658E',
    800: '#004E6F',
    900: '#003850',
    950: '#022233',
  },
  /** XP, streaks, badges, warning. */
  amber: {
    50: '#FFF6E3',
    100: '#FFE9BB',
    200: '#FFD16B',
    300: '#EDB417',
    400: '#CF9C00',
    500: '#B08400',
    600: '#936E00',
    700: '#775800',
    800: '#5C4300',
    900: '#423000',
    950: '#2A1D00',
  },
  /** Danger and destructive actions only. Never used to shame a missed goal. */
  red: {
    50: '#FFF4F3',
    100: '#FFE4E1',
    200: '#FFC8C3',
    300: '#FFA098',
    400: '#FF716B',
    500: '#ED4A49',
    600: '#D02B31',
    700: '#B2001B',
    800: '#8B0012',
    900: '#62090F',
    950: '#3A0E0D',
  },
} as const;

export type Palette = typeof palette;
