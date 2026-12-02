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
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    inverse: string;
    onBrand: string;
    link: string;
    disabled: string;
  };
  border: { subtle: string; strong: string; focus: string };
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
}

export const lightColors: ColorTokens = {
  bg: {
    canvas: p.slate[50],
    surface: p.slate[0],
    raised: p.slate[0],
    sunken: p.slate[100],
    inverse: p.slate[950],
    scrim: 'rgba(13, 15, 21, 0.6)',
  },
  text: {
    primary: p.slate[950],
    secondary: p.slate[800],
    tertiary: p.slate[700],
    inverse: p.slate[50],
    onBrand: p.slate[0],
    link: p.violet[700],
    disabled: p.slate[400],
  },
  border: { subtle: p.slate[200], strong: p.slate[500], focus: p.violet[600] },
  brand: {
    solid: p.violet[700],
    solidPressed: p.violet[800],
    soft: p.violet[100],
    onSoft: p.violet[800],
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
};

export const darkColors: ColorTokens = {
  bg: {
    canvas: p.slate[1000],
    surface: p.slate[950],
    raised: p.slate[900],
    sunken: p.slate[1000],
    inverse: p.slate[50],
    scrim: 'rgba(0, 0, 0, 0.7)',
  },
  text: {
    primary: p.slate[50],
    secondary: p.slate[300],
    tertiary: p.slate[400],
    inverse: p.slate[950],
    onBrand: p.slate[1000],
    link: p.violet[300],
    disabled: p.slate[600],
  },
  border: { subtle: p.slate[800], strong: p.slate[600], focus: p.violet[400] },
  brand: {
    solid: p.violet[400],
    solidPressed: p.violet[300],
    soft: p.violet[900],
    onSoft: p.violet[200],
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
  heat: [p.slate[800], p.coral[900], p.coral[700], p.coral[500], p.coral[300]],
};
