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

/**
 * Corner radii (dp): one family, picked by element type (design system v2). Buttons, chips, pills
 * and the tab bar are `full`; fields and small wells `md`; thumbnails `lg`; list rows and tiles
 * `row`; cards and the 3D stage `card`; sheets and dialogs `sheet`. Drawn as iPhone-style
 * continuous curves.
 */
export const radius = {
  none: 0,
  sm: 8,
  md: 14,
  lg: 16,
  /** List rows, exercise rows, stat and choice tiles. */
  row: 20,
  /** Cards, the 3D stage, steppers. */
  card: 24,
  /** @deprecated Same as `card`; use `card` or `sheet`. */
  xl: 24,
  /** Bottom sheets (top edge) and dialogs. */
  sheet: 32,
  full: 9999,
} as const;

/** Fixed sizes (dp) that encode UX rules from the rulebook. */
export const size = {
  /** Minimum touch target everywhere. */
  touchMin: 48,
  /** Primary actions in the workout player (thumb zone). */
  touchPlayer: 64,
  /** The one hero action in the workout player (Log set, Start), across the thumb zone. */
  buttonHero: 72,
  /** The logo on the launch splash. Must equal `imageWidth` of expo-splash-screen in app.json. */
  splashMark: 200,
  /** `button` is the glyph inside a primary pill. */
  icon: { sm: 16, md: 20, button: 22, lg: 24, tile: 28, xl: 32, hero: 52, jumbo: 56 },
  /** The round icon well on a choice tile. */
  iconWell: 44,
  /** Round marks and badges; `xxl` and `hero` are the big full-screen moments (first win, welcome). */
  avatar: { sm: 32, md: 40, lg: 56, xl: 96, xxl: 112, hero: 120 },
  border: { hairline: 1, thick: 2, focusRing: 3 },
  /** Chart plot heights. */
  chart: { sm: 120, bars: 104, md: 180 },
  /** Calories gauge on Eat (half circle) and the three macro rings under it. */
  gauge: { diameter: 232, stroke: 18 },
  macroRing: { diameter: 64, stroke: 8 },
  /** Drawn scenes: empty states (`md`) and the finish-screen medal (`hero`). */
  illustration: { md: 150, hero: 190 },
  /** A 7-day mini chart in the corner of a metric tile. */
  sparkline: { width: 64, height: 30 },
  /** Today's Activity rings, and the small per-day rings in its week strip. */
  activityRings: { diameter: 132, stroke: 15 },
  miniRings: { diameter: 28, stroke: 4 },
  /** The calories-left ring on Eat. */
  caloriesRing: { diameter: 120, stroke: 14 },
  /** One cup in the water row on Eat. */
  waterCup: 30,
  /** The coloured icon square in a settings row (iOS Settings style). */
  settingsIcon: 30,
  /** Widest a week bar grows. */
  barMax: 28,
  /** Body map heights: thumbnails side by side, or the full explorer. */
  bodyMap: { xs: 52, card: 132, sm: 200, md: 300, lg: 340 },
  /** Week strip day dot: the largest it grows; on a narrow phone it shrinks to fit seven. */
  dayDot: 40,
  /** Narrowest a metric tile may be; below it the grid drops to one tile per row. */
  metricTileMin: 148,
  /** Weekly planner: the date circle of each day, and the small marks for what is planned. */
  planDay: { date: 36, mark: 6 },
  /** The grabber at the top of a bottom sheet. */
  grabber: { width: 36, height: 5 },
  /** 3D body stage heights: a summary (finish), onboarding and progress, the explorer and guide. */
  body3d: { sm: 160, md: 240, lg: 340 },
  /** The body thumbnail well in an exercise row. */
  thumb: { width: 48, height: 56 },
  /** Image-led look: the exercise picture in a list row, rail cards, the hero and poster cards. */
  pictureThumb: { width: 132, height: 88 },
  pictureCard: { rail: 280, railImage: 168, heroImage: 220, poster: 200 },
  tag: 26,
  /** A quick-workout tile in a sideways row: wide enough for "Quick shoulders". */
  playTile: { width: 156, art: 112 },
  /** Linear progress bar thickness. */
  progressBar: { sm: 6, md: 8, lg: 10 },
  /** The live-workout row on top of the tab bar card, and the mark on each set-table row. */
  miniPlayer: 56,
  setMark: 36,
  /** The rest timer ring in the workout player, and its stroke. */
  restRing: { diameter: 200, stroke: 12 },
  /** The round handle on a scrubber track. */
  scrubThumb: 20,
  /** Badge tile icon well. */
  badge: 64,
  /** Pill heights: small chips and segments (with hit slop to reach 48), tone pills. */
  control: { sm: 40, pill: 28 },
  /** Primary pill heights: 56 standard, 64 in the workout player. */
  buttonLarge: 56,
  /** The floating tab bar: its row, each tab (56 > the 48 minimum), and the pill behind the active icon. */
  tabBar: { height: 68, item: 56, indicatorWidth: 56, indicatorHeight: 30 },
  /** Side margin of every screen. */
  gutter: 20,
  /** Side margin of focused full-screen flows (onboarding). */
  gutterWide: 24,
  /** Choice tiles: the goal grid, a full-width tile, equipment squares, weekday toggles, mood picks. */
  tile: { goal: 144, wide: 96, square: 96, day: 80, mood: 64 },
  /** Slider: the track and its thumb. The whole control is still 48 dp tall. */
  slider: { track: 6, thumb: 20 },
  /** A narrow column beside a form (the body next to the about-you sliders). */
  aside: 112,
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
  /** The launch splash covers everything until it fades. */
  splash: 500,
} as const;
