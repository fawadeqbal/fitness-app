import { palette as p } from './palette';

/**
 * Semantic colour tokens. Both themes share one shape (`ColorTokens`), so every
 * component works in light and dark without branching on the theme name.
 * Contrast pairs are checked in `__tests__/contrast.test.ts`.
 */
export interface ColorTokens {
  bg: {
    canvas: string;
    surface: string;
    raised: string;
    sunken: string;
    inverse: string;
    scrim: string;
    /** Translucent ink washes for quiet buttons: rest, icon-button rest, pressed. */
    tint: string;
    tintStrong: string;
    tintPressed: string;
    /** The floating tab bar capsule: the surface at 95% so it reads as glass over the canvas. */
    bar: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    inverse: string;
    onBrand: string;
    /** On the Move gradient: white in both themes. */
    onAccent: string;
    link: string;
    disabled: string;
  };
  /** `soft` is the hairline on cards and bars; `subtle` outlines controls such as chips and fields. */
  border: { soft: string; subtle: string; strong: string; focus: string };
  brand: { solid: string; solidPressed: string; soft: string; onSoft: string };
  accent: {
    move: string;
    moveSoft: string;
    onMoveSoft: string;
    eat: string;
    eatSoft: string;
    onEatSoft: string;
    drink: string;
    drinkSoft: string;
    onDrinkSoft: string;
    xp: string;
    onXp: string;
    xpSoft: string;
    onXpSoft: string;
  };
  status: {
    success: string;
    successSoft: string;
    onSuccessSoft: string;
    warning: string;
    warningSoft: string;
    onWarningSoft: string;
    danger: string;
    dangerSoft: string;
    onDangerSoft: string;
    onDanger: string;
    info: string;
    infoSoft: string;
    onInfoSoft: string;
  };
  /** Muscle heat map, 0 = not trained this week, 4 = most trained. Always paired with a label or pattern. */
  heat: readonly [string, string, string, string, string];
  /**
   * CSS linear-gradient strings (React Native `backgroundImage`). `brand` fills the one primary
   * action on a screen; `move` and `xp` fill workout and reward actions; `moveWash` tints the top
   * of the workout card.
   */
  gradient: { brand: string; move: string; xp: string; moveWash: string };
  /**
   * The dark stage card behind today's rest and done states (the image-led look). Same in both themes so white text always
   * passes; `solid` is the flat fallback and the colour contrast is checked against.
   */
  spotlight: { gradient: string; solid: string; text: string; textSoft: string; tint: string };
  /** Coloured glow under a gradient button (a `boxShadow` string). */
  glow: { brand: string; move: string };
  /**
   * The Disc logo (drawn in `line` on `field`) and launch splash. Brand identity, so the same in
   * both themes and in the native splash config (app.json). The spark and dot colours are kept for
   * the spotlight illustrations.
   */
  brandMark: {
    field: string;
    line: string;
    spark: string;
    sparkSoft: string;
    tracerCore: string;
    move: string;
    eat: string;
    drink: string;
    onField: string;
  };
}

const brandMark: ColorTokens['brandMark'] = {
  field: p.violet[700],
  line: p.slate[0],
  spark: p.amber[300],
  sparkSoft: p.amber[200],
  tracerCore: p.violet[600],
  move: p.coral[400],
  eat: p.green[400],
  drink: p.sky[400],
  onField: p.violet[100],
};

export const lightColors: ColorTokens = {
  bg: {
    canvas: p.slate[50],
    surface: p.slate[0],
    raised: p.slate[0],
    sunken: p.slate[100],
    inverse: p.slate[950],
    scrim: 'rgba(13, 15, 21, 0.6)',
    tint: 'rgba(29, 31, 36, 0.04)',
    tintStrong: 'rgba(29, 31, 36, 0.06)',
    tintPressed: 'rgba(29, 31, 36, 0.12)',
    bar: 'rgba(255, 255, 255, 0.95)',
  },
  text: {
    primary: p.slate[950],
    secondary: p.slate[800],
    tertiary: p.slate[700],
    inverse: p.slate[50],
    onBrand: p.slate[0],
    onAccent: p.slate[0],
    link: p.coral[700],
    disabled: p.slate[400],
  },
  border: { soft: p.slate[100], subtle: p.slate[200], strong: p.slate[500], focus: p.coral[600] },
  brand: {
    solid: p.coral[600],
    solidPressed: p.coral[700],
    soft: p.coral[100],
    onSoft: p.coral[800],
  },
  accent: {
    move: p.coral[500],
    moveSoft: p.coral[100],
    onMoveSoft: p.coral[800],
    eat: p.green[600],
    eatSoft: p.green[100],
    onEatSoft: p.green[800],
    drink: p.sky[600],
    drinkSoft: p.sky[100],
    onDrinkSoft: p.sky[800],
    xp: p.amber[300],
    onXp: p.slate[950],
    xpSoft: p.amber[50],
    onXpSoft: p.amber[800],
  },
  status: {
    success: p.green[700],
    successSoft: p.green[100],
    onSuccessSoft: p.green[800],
    warning: p.amber[700],
    warningSoft: p.amber[100],
    onWarningSoft: p.amber[800],
    danger: p.red[700],
    dangerSoft: p.red[100],
    onDangerSoft: p.red[800],
    onDanger: p.slate[0],
    info: p.sky[700],
    infoSoft: p.sky[100],
    onInfoSoft: p.sky[800],
  },
  heat: [p.slate[200], p.coral[100], p.coral[300], p.coral[500], p.coral[700]],
  gradient: {
    brand: `linear-gradient(135deg, ${p.coral[500]}, ${p.coral[600]})`,
    move: `linear-gradient(135deg, ${p.coral[400]}, ${p.coral[600]})`,
    xp: `linear-gradient(135deg, ${p.amber[200]}, ${p.amber[300]})`,
    moveWash: `linear-gradient(160deg, ${p.coral[100]}, transparent 70%)`,
  },
  spotlight: {
    gradient: `linear-gradient(160deg, ${p.slate[900]}, ${p.slate[1000]})`,
    solid: p.slate[950],
    text: p.slate[0],
    textSoft: p.slate[200],
    tint: 'rgba(255, 255, 255, 0.14)',
  },
  glow: {
    brand: '0px 10px 32px -6px rgba(203, 56, 13, 0.4)',
    move: '0px 10px 28px -8px rgba(232, 84, 47, 0.45)',
  },
  brandMark,
};

export const darkColors: ColorTokens = {
  bg: {
    canvas: p.slate[1000],
    surface: p.slate[950],
    raised: p.slate[900],
    sunken: p.slate[1000],
    inverse: p.slate[50],
    scrim: 'rgba(0, 0, 0, 0.7)',
    tint: 'rgba(245, 247, 250, 0.04)',
    tintStrong: 'rgba(245, 247, 250, 0.06)',
    tintPressed: 'rgba(245, 247, 250, 0.12)',
    bar: 'rgba(29, 31, 36, 0.95)',
  },
  text: {
    primary: p.slate[50],
    secondary: p.slate[300],
    tertiary: p.slate[400],
    inverse: p.slate[950],
    onBrand: p.slate[1000],
    onAccent: p.slate[0],
    link: p.coral[300],
    disabled: p.slate[600],
  },
  border: { soft: p.slate[925], subtle: p.slate[900], strong: p.slate[600], focus: p.coral[400] },
  brand: {
    solid: p.coral[400],
    solidPressed: p.coral[300],
    soft: p.coral[950],
    onSoft: p.coral[300],
  },
  accent: {
    move: p.coral[400],
    moveSoft: p.coral[900],
    onMoveSoft: p.coral[200],
    eat: p.green[400],
    eatSoft: p.green[900],
    onEatSoft: p.green[200],
    drink: p.sky[400],
    drinkSoft: p.sky[900],
    onDrinkSoft: p.sky[200],
    xp: p.amber[300],
    onXp: p.slate[1000],
    xpSoft: p.amber[950],
    onXpSoft: p.amber[200],
  },
  status: {
    success: p.green[300],
    successSoft: p.green[900],
    onSuccessSoft: p.green[200],
    warning: p.amber[200],
    warningSoft: p.amber[900],
    onWarningSoft: p.amber[200],
    danger: p.red[300],
    dangerSoft: p.red[900],
    onDangerSoft: p.red[200],
    onDanger: p.slate[1000],
    info: p.sky[300],
    infoSoft: p.sky[900],
    onInfoSoft: p.sky[200],
  },
  heat: [p.slate[750], p.coral[900], p.coral[700], p.coral[500], p.coral[300]],
  gradient: {
    brand: `linear-gradient(135deg, ${p.coral[300]}, ${p.coral[400]})`,
    move: `linear-gradient(135deg, ${p.coral[400]}, ${p.coral[600]})`,
    xp: `linear-gradient(135deg, ${p.amber[200]}, ${p.amber[300]})`,
    moveWash: `linear-gradient(160deg, ${p.coral[900]}, transparent 70%)`,
  },
  spotlight: {
    gradient: `linear-gradient(160deg, ${p.slate[900]}, ${p.slate[1000]})`,
    solid: p.slate[950],
    text: p.slate[0],
    textSoft: p.slate[200],
    tint: 'rgba(255, 255, 255, 0.14)',
  },
  glow: {
    brand: '0px 10px 32px -6px rgba(255, 116, 82, 0.35)',
    move: '0px 10px 28px -8px rgba(232, 84, 47, 0.45)',
  },
  brandMark,
};
