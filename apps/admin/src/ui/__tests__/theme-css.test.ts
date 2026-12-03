import { darkTheme, lightTheme } from '@fitness/ui/src/tokens';

import { colorVariables, sharedVariables, themeCss } from '../theme-css';

describe('theme css', () => {
  it('exposes every semantic colour as a variable in both themes', () => {
    const light = colorVariables(lightTheme);
    const dark = colorVariables(darkTheme);
    expect(light['--color-bg-canvas']).toBe(lightTheme.color.bg.canvas);
    expect(light['--color-text-on-brand']).toBe(lightTheme.color.text.onBrand);
    expect(light['--color-heat-4']).toBe(lightTheme.color.heat[4]);
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });

  it('converts the scale and motion tokens to CSS units', () => {
    const shared = sharedVariables(lightTheme);
    expect(shared['--space-lg']).toBe('16px');
    expect(shared['--radius-full']).toBe('9999px');
    expect(shared['--size-touch-min']).toBe('48px');
    expect(shared['--text-body-size']).toBe('1rem');
    expect(shared['--duration-base']).toBe('250ms');
    expect(shared['--easing-standard']).toBe('cubic-bezier(0.2, 0, 0, 1)');
  });

  it('switches colours on the system theme and calms motion on request', () => {
    const css = themeCss();
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain(`--color-bg-canvas:${darkTheme.color.bg.canvas}`);
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });
});
