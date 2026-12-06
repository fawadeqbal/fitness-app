import { darkColors, lightColors, type ColorTokens } from '../color-themes';
import { contrastRatio } from '../contrast';

/** WCAG 2.2 AA: 4.5:1 for text, 3:1 for large text, icons, rings and control boundaries. */
const TEXT_MIN = 4.5;
const GRAPHIC_MIN = 3;

type Pair = readonly [
  label: string,
  pick: (c: ColorTokens) => readonly [fg: string, bg: string],
  min: number,
];

const pairs: readonly Pair[] = [
  ['text.primary on canvas', (c) => [c.text.primary, c.bg.canvas], TEXT_MIN],
  ['text.primary on surface', (c) => [c.text.primary, c.bg.surface], TEXT_MIN],
  ['text.secondary on surface', (c) => [c.text.secondary, c.bg.surface], TEXT_MIN],
  ['text.secondary on raised', (c) => [c.text.secondary, c.bg.raised], TEXT_MIN],
  ['text.tertiary on canvas', (c) => [c.text.tertiary, c.bg.canvas], TEXT_MIN],
  ['text.tertiary on raised', (c) => [c.text.tertiary, c.bg.raised], TEXT_MIN],
  ['text.tertiary on sunken', (c) => [c.text.tertiary, c.bg.sunken], TEXT_MIN],
  ['text.inverse on inverse', (c) => [c.text.inverse, c.bg.inverse], TEXT_MIN],
  ['text.link on surface', (c) => [c.text.link, c.bg.surface], TEXT_MIN],
  ['text.onBrand on brand.solid', (c) => [c.text.onBrand, c.brand.solid], TEXT_MIN],
  ['text.onBrand on brand.solidPressed', (c) => [c.text.onBrand, c.brand.solidPressed], TEXT_MIN],
  ['brand.onSoft on brand.soft', (c) => [c.brand.onSoft, c.brand.soft], TEXT_MIN],
  ['border.strong on surface', (c) => [c.border.strong, c.bg.surface], GRAPHIC_MIN],
  ['border.focus on surface', (c) => [c.border.focus, c.bg.surface], GRAPHIC_MIN],
  ['accent.move on surface', (c) => [c.accent.move, c.bg.surface], GRAPHIC_MIN],
  ['accent.eat on surface', (c) => [c.accent.eat, c.bg.surface], GRAPHIC_MIN],
  ['accent.drink on surface', (c) => [c.accent.drink, c.bg.surface], GRAPHIC_MIN],
  ['accent.onMoveSoft on moveSoft', (c) => [c.accent.onMoveSoft, c.accent.moveSoft], TEXT_MIN],
  ['accent.onEatSoft on eatSoft', (c) => [c.accent.onEatSoft, c.accent.eatSoft], TEXT_MIN],
  ['accent.onDrinkSoft on drinkSoft', (c) => [c.accent.onDrinkSoft, c.accent.drinkSoft], TEXT_MIN],
  ['accent.onXp on xp', (c) => [c.accent.onXp, c.accent.xp], TEXT_MIN],
  ['status.success on surface', (c) => [c.status.success, c.bg.surface], TEXT_MIN],
  ['status.warning on surface', (c) => [c.status.warning, c.bg.surface], TEXT_MIN],
  ['status.danger on surface', (c) => [c.status.danger, c.bg.surface], TEXT_MIN],
  ['status.info on surface', (c) => [c.status.info, c.bg.surface], TEXT_MIN],
  ['spotlight.text on solid', (c) => [c.spotlight.text, c.spotlight.solid], TEXT_MIN],
  ['spotlight.textSoft on solid', (c) => [c.spotlight.textSoft, c.spotlight.solid], TEXT_MIN],
  ['brandMark.line on field', (c) => [c.brandMark.line, c.brandMark.field], GRAPHIC_MIN],
  ['brandMark.onField on field', (c) => [c.brandMark.onField, c.brandMark.field], TEXT_MIN],
  ['status.onDanger on danger', (c) => [c.status.onDanger, c.status.danger], TEXT_MIN],
  [
    'status.onSuccessSoft on successSoft',
    (c) => [c.status.onSuccessSoft, c.status.successSoft],
    TEXT_MIN,
  ],
  [
    'status.onWarningSoft on warningSoft',
    (c) => [c.status.onWarningSoft, c.status.warningSoft],
    TEXT_MIN,
  ],
  [
    'status.onDangerSoft on dangerSoft',
    (c) => [c.status.onDangerSoft, c.status.dangerSoft],
    TEXT_MIN,
  ],
  ['status.onInfoSoft on infoSoft', (c) => [c.status.onInfoSoft, c.status.infoSoft], TEXT_MIN],
];

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
] as const)('%s theme contrast', (_name, colors) => {
  it.each(pairs.map(([label, pick, min]) => [label, ...pick(colors), min] as const))(
    '%s meets WCAG AA',
    (_label, foreground, background, min) => {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(min);
    },
  );
});
