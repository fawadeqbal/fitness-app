import {
  colorVariables,
  cssBlock,
  reducedMotionVariables,
  sharedVariables,
} from '@fitness/ui/src/tokens/css-variables';
import { darkTheme, lightTheme } from '@fitness/ui/src/tokens';

export { colorVariables, sharedVariables } from '@fitness/ui/src/tokens/css-variables';

/** The whole stylesheet: light by default, dark by system preference, calm motion on request. */
export function themeCss(): string {
  return [
    cssBlock(':root', { ...sharedVariables(lightTheme), ...colorVariables(lightTheme) }),
    `:root{color-scheme:light dark}`,
    `@media (prefers-color-scheme: dark){${cssBlock(':root', colorVariables(darkTheme))}}`,
    `@media (prefers-reduced-motion: reduce){${cssBlock(':root', reducedMotionVariables(lightTheme))}}`,
  ].join('\n');
}
