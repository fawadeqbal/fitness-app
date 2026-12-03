import { darkTheme, lightTheme, type AppTheme } from '@fitness/ui/src/tokens';

/**
 * Turns the shared design tokens (packages/ui) into CSS custom properties, so the web
 * admin and the mobile app share one palette, scale and motion system (ADR-004).
 * Colours: --color-<group>-<name>; heat ramp: --color-heat-<n>; spacing: --space-<key>.
 */
type Vars = Record<string, string>;

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const flatten = (value: unknown, prefix: string, out: Vars): Vars => {
  if (typeof value === 'string') {
    out[prefix] = value;
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value))
      flatten(child, `${prefix}-${kebab(key)}`, out);
  }
  return out;
};

const px = (n: number) => (n >= 9999 ? '9999px' : `${n}px`);
const remFromPx = (n: number) => `${n / 16}rem`;

/** Variables that change between light and dark. */
export function colorVariables(theme: AppTheme): Vars {
  const vars = flatten(theme.color, '--color', {});
  for (const [level, shadow] of Object.entries(theme.elevation)) {
    vars[`--elevation-${level}`] = shadow;
  }
  return vars;
}

/** Variables shared by both themes: space, radius, sizes, type scale and motion. */
export function sharedVariables(theme: AppTheme): Vars {
  const vars: Vars = {};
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

const block = (selector: string, vars: Vars) =>
  `${selector}{${Object.entries(vars)
    .map(([name, value]) => `${name}:${value}`)
    .join(';')}}`;

/** The whole stylesheet: light by default, dark by system preference, calm motion on request. */
export function themeCss(): string {
  return [
    block(':root', { ...sharedVariables(lightTheme), ...colorVariables(lightTheme) }),
    `:root{color-scheme:light dark}`,
    `@media (prefers-color-scheme: dark){${block(':root', colorVariables(darkTheme))}}`,
    `@media (prefers-reduced-motion: reduce){${block(':root', {
      '--duration-base': `${lightTheme.motion.duration.fast}ms`,
      '--duration-slow': `${lightTheme.motion.duration.fast}ms`,
      '--motion-distance': '0px',
    })}}`,
  ].join('\n');
}
