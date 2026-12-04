// Mirror of the app's packages/ui tokens that the 3D view needs (Pulse palette, motion).
// `anatomy` holds prototype-only colours with no token yet; they would be added to
// packages/ui/src/tokens before this ships in the app.

export const palette = {
  slate: { 400: 0xa1a5ab, 600: 0x72747b },
  violet: { 50: 0xe8e9ff, 300: 0xb6b4ff, 400: 0x9c95ff, 500: 0x8472fe, 600: 0x6e59e2, 700: 0x593ec7, 950: 0x1d183e },
  coral: { 200: 0xffc9bb, 300: 0xffa28a, 500: 0xe8542f },
  sky: { 300: 0x69caff, 500: 0x0097d2 },
};

export const motion = { fast: 150, base: 250, slow: 400 };

export const anatomy = {
  boneLight: 0xede6d6, boneDark: 0xcfc8b8, tendon: 0xe9e1d4, skin: 0xc99b80,
  real: [0x9a2c22, 0xa3332a, 0x8f281f, 0xa83a2c],
  rest: 0xe3cfc4, hot: 0xc1271b,
};

/** Gym equipment finishes (prototype-only, like `anatomy`). */
export const equipment = {
  steel: 0xb9bec7, rubber: 0x1c1d22, iron: 0x26272c, wood: 0xc8a172, woodEdge: 0x9c7446, hole: 0x5a4126,
  frameLight: 0x2b2e36, frameDark: 0x5b5f69, accent: palette.violet[600], mat: 0x5f4fc9,
};

export function colours(isDark) {
  return {
    role: { primary: palette.coral[500], secondary: palette.coral[300], stabilizer: palette.coral[200], none: isDark ? palette.slate[600] : palette.slate[400] },
    guide: isDark ? palette.violet[400] : palette.violet[600],
    plumb: isDark ? palette.sky[300] : palette.sky[500],
    disc: isDark ? palette.violet[950] : palette.violet[50],
    ring: isDark ? palette.violet[700] : palette.violet[300],
    bone: isDark ? anatomy.boneDark : anatomy.boneLight,
    focus: palette.violet[500],
    frame: isDark ? equipment.frameDark : equipment.frameLight,
  };
}
