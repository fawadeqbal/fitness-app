import { ICON_PATHS } from '@fitness/ui/src/primitives/icon-paths';

/** The same Material Symbols Rounded set as the app and the prototype (generated in packages/ui). */
export type IconName = keyof typeof ICON_PATHS;

export type IconSize = 'sm' | 'md' | 'button' | 'lg';

interface IconProps {
  name: IconName;
  /** 16, 20, 22 or 24 px, from the size tokens. */
  size?: IconSize;
  /** Filled for the current or selected state. */
  isFilled?: boolean;
}

/** Decorative icon: always paired with visible text or an accessible name on its control. */
export function Icon({ name, size = 'md', isFilled = false }: IconProps) {
  const side = `var(--size-icon-${size})`;
  return (
    <svg
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden
      focusable="false"
      style={{ width: side, height: side, flexShrink: 0 }}
    >
      <path d={ICON_PATHS[name][isFilled ? 'filled' : 'outline']} />
    </svg>
  );
}
