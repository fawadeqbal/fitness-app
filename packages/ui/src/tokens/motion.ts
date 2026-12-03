/**
 * Motion tokens. Animate transform and opacity only, on the UI thread (Reanimated).
 * With Reduce Motion on, movement becomes a `duration.fast` fade and springs are skipped;
 * haptics stay.
 */
export const duration = {
  /** Press feedback, toggles, checkmarks. */
  fast: 150,
  /** Screen and sheet transitions, cards sliding to done. */
  base: 250,
  /** Ring fills, plan reveal steps. The ceiling for anything that blocks input. */
  slow: 400,
  /** Confetti and level-up bursts. Never blocks input. */
  celebrate: 1200,
} as const;

/** Cubic-bezier control points, for `Easing.bezier(...)` and CSS `cubic-bezier(...)`. */
export const easing = {
  standard: [0.2, 0, 0, 1],
  enter: [0, 0, 0, 1],
  exit: [0.3, 0, 1, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** Spring configs for `withSpring`. */
export const spring = {
  /** Sheets, cards, drag release. No overshoot. */
  gentle: { damping: 26, stiffness: 220, mass: 1 },
  /** Buttons and chips popping in, set completion tick. Slight overshoot. */
  snappy: { damping: 18, stiffness: 320, mass: 0.8 },
  /** XP burst and badge reveal only. Rationed, like all celebrations. */
  bouncy: { damping: 10, stiffness: 180, mass: 1 },
} as const;

/** Scale applied to pressed controls. */
export const pressScale = 0.97;
