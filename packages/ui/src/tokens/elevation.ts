/**
 * Elevation as React Native `boxShadow` strings (New Architecture, both platforms).
 * In dark mode depth comes mostly from lighter surfaces (`bg.raised`), so shadows are
 * stronger but rarely visible; pair them with the surface token for the level.
 */
export type ElevationLevel = 0 | 1 | 2 | 3;
export type ElevationTokens = Readonly<Record<ElevationLevel, string>>;

export const lightElevation: ElevationTokens = {
  0: 'none',
  1: '0px 1px 2px rgba(13, 15, 21, 0.04), 0px 4px 16px -4px rgba(13, 15, 21, 0.08)',
  2: '0px 4px 8px rgba(13, 15, 21, 0.08), 0px 2px 4px rgba(13, 15, 21, 0.06)',
  3: '0px 16px 40px -8px rgba(13, 15, 21, 0.28), 0px 2px 8px rgba(13, 15, 21, 0.10)',
};

export const darkElevation: ElevationTokens = {
  0: 'none',
  1: '0px 1px 2px rgba(0, 0, 0, 0.24)',
  2: '0px 4px 8px rgba(0, 0, 0, 0.5)',
  3: '0px 12px 24px rgba(0, 0, 0, 0.6)',
};
