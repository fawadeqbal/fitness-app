/** 4-pt spacing scale (dp). Use for padding, margin and gap. `xxs` is for hairline gaps only. */
export const space = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
} as const;

/** Corner radii (dp). Buttons and chips are pills; cards are `lg`; sheets are `xl` on the top edge. */
export const radius = {
  none: 0,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/** Fixed sizes (dp) that encode UX rules from the rulebook. */
export const size = {
  /** Minimum touch target everywhere. */
  touchMin: 48,
  /** Primary actions in the workout player (thumb zone). */
  touchPlayer: 64,
  /** `button` is the glyph inside a primary pill. */
  icon: { sm: 16, md: 20, button: 22, lg: 24, xl: 32, hero: 52 },
  avatar: { sm: 32, md: 40, lg: 56, xl: 96 },
  border: { hairline: 1, thick: 2, focusRing: 3 },
  /** Chart plot heights. */
  chart: { sm: 120, bars: 104, md: 180 },
  /** Widest a week bar grows. */
  barMax: 28,
  /** Body map heights: thumbnails side by side, or the full explorer. */
  bodyMap: { xs: 52, sm: 200, lg: 340 },
  /** 3D body stage heights: a summary (finish), onboarding and progress, the explorer and guide. */
  body3d: { sm: 160, md: 240, lg: 340 },
  /** The body thumbnail well in an exercise row. */
  thumb: { width: 48, height: 56 },
  /** Linear progress bar thickness. */
  progressBar: { sm: 6, md: 8, lg: 10 },
  /** The round handle on a scrubber track. */
  scrubThumb: 20,
  /** Badge tile icon well. */
  badge: 64,
  /** Pill heights: small chips and segments (with hit slop to reach 48), tone pills. */
  control: { sm: 40, pill: 28 },
  /** Primary pill heights: 56 standard, 64 in the workout player. */
  buttonLarge: 56,
  tabBar: 68,
  /** Side margin of every screen. */
  gutter: 20,
  /** The active tab's pill. */
  tabPill: { width: 56, height: 32 },
} as const;

/** Layout breakpoints (dp, window width). Phones are the default; `md` and up is tablet and web. */
export const breakpoints = {
  xs: 0,
  sm: 360,
  md: 600,
  lg: 1024,
  xl: 1280,
} as const;

export const opacity = {
  disabled: 0.4,
  pressedOverlay: 0.12,
} as const;

/** Stacking order. Celebrations sit on top but never take touches (pointerEvents="none"). */
export const zIndex = {
  base: 0,
  sticky: 10,
  overlay: 100,
  sheet: 200,
  toast: 300,
  celebration: 400,
} as const;
