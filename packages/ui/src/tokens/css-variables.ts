import type { AppTheme } from './index';

/**
 * The design tokens as CSS custom properties, for the web apps (admin panel, marketing site),
 * so web and mobile share one palette, scale and motion system.
 * Colours: --color-<group>-<name>; heat ramp: --color-heat-<n>; spacing: --space-<key>.
 */
export type CssVariables = Record<string, string>;

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const flatten = (value: unknown, prefix: string, out: CssVariables): CssVariables => {
  if (typeof value === 'string') {
    out[prefix] = value;
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value))
      flatten(child, `${prefix}-${kebab(key)}`, out);
  }
  return out;
};

const FULL_RADIUS = 9999;
const ROOT_FONT_PX = 16;
const px = (n: number) => (n >= FULL_RADIUS ? `${FULL_RADIUS}px` : `${n}px`);
const remFromPx = (n: number) => `${n / ROOT_FONT_PX}rem`;

/** Variables that change between light and dark. */
export function colorVariables(theme: AppTheme): CssVariables {
  const vars = flatten(theme.color, '--color', {});
  for (const [level, shadow] of Object.entries(theme.elevation)) {
    vars[`--elevation-${level}`] = shadow;
  }
  return vars;
}

/** Variables shared by both themes: space, radius, sizes, type scale and motion. */
export function sharedVariables(theme: AppTheme): CssVariables {
  const vars: CssVariables = {};
  for (const [key, value] of Object.entries(theme.space)) vars[`--space-${key}`] = px(value);
  for (const [key, value] of Object.entries(theme.radius)) vars[`--radius-${key}`] = px(value);
  vars['--size-touch-min'] = px(theme.size.touchMin);
  for (const [key, value] of Object.entries(theme.size.icon))
    vars[`--size-icon-${key}`] = px(value);
  for (const [key, value] of Object.entries(theme.size.avatar)) {
    vars[`--size-avatar-${key}`] = px(value);
  }
  for (const [key, value] of Object.entries(theme.size.control)) {
    vars[`--size-control-${key}`] = px(value);
  }
  vars['--size-focus-ring'] = px(theme.size.border.focusRing);
  for (const [name, style] of Object.entries(theme.font.text)) {
    vars[`--text-${kebab(name)}-size`] = remFromPx(style.fontSize);
    vars[`--text-${kebab(name)}-line`] = remFromPx(style.lineHeight);
  }
  for (const [key, value] of Object.entries(theme.motion.duration)) {
    vars[`--duration-${key}`] = `${value}ms`;
  }
  for (const [key, [x1, y1, x2, y2]] of Object.entries(theme.motion.easing)) {
    vars[`--easing-${key}`] = `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
  }
  vars['--opacity-disabled'] = String(theme.opacity.disabled);
  vars['--z-overlay'] = String(theme.zIndex.overlay);
  vars['--z-sheet'] = String(theme.zIndex.sheet);
  vars['--z-toast'] = String(theme.zIndex.toast);
  return vars;
}

/** `selector{--a:1;--b:2}` */
export const cssBlock = (selector: string, vars: CssVariables): string =>
  `${selector}{${Object.entries(vars)
    .map(([name, value]) => `${name}:${value}`)
    .join(';')}}`;

/** Shorter motion for people who ask the system for less of it. */
export const reducedMotionVariables = (theme: AppTheme): CssVariables => ({
  '--duration-base': `${theme.motion.duration.fast}ms`,
  '--duration-slow': `${theme.motion.duration.fast}ms`,
  '--motion-distance': '0px',
});
