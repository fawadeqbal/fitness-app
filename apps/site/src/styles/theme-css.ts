import {
  colorVariables,
  cssBlock,
  reducedMotionVariables,
  sharedVariables,
} from '@fitness/ui/src/tokens/css-variables';
import { darkTheme, lightTheme } from '@fitness/ui/src/tokens';

/** localStorage key for the visitor's theme choice ('light' | 'dark'; absent = follow system). */
export const THEME_STORAGE_KEY = 'pulse-site-theme';

/**
 * Token variables for the site. Light by default, dark when the system asks for it, and the
 * visitor's own choice (`<html data-theme>`) wins over both.
 */
export function siteThemeCss(): string {
  const dark = { ...colorVariables(darkTheme), 'color-scheme': 'dark' };
  return [
    cssBlock(':root', {
      ...sharedVariables(lightTheme),
      ...colorVariables(lightTheme),
      'color-scheme': 'light',
    }),
    cssBlock(':root[data-theme="dark"]', dark),
    `@media (prefers-color-scheme: dark){${cssBlock(':root:not([data-theme="light"])', dark)}}`,
    `@media (prefers-reduced-motion: reduce){${cssBlock(':root', reducedMotionVariables(lightTheme))}}`,
  ].join('\n');
}

/**
 * Runs before first paint (inline in <head>) so a saved theme never flashes the wrong colours.
 * Storage can throw in private modes; the system theme is the fallback.
 */
export const themeBootScript = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;
