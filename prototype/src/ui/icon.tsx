import type { CSSProperties } from 'react';

import { cn } from './cn';

/** Material Symbols Rounded glyph (the Vibe app uses the rounded Material set too). Decorative unless `label` is set. */
export function Icon({
  name,
  size = 22,
  fill = false,
  label,
  className,
  style,
}: {
  name: string;
  size?: number;
  fill?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={cn('ms shrink-0', className)}
      style={{ fontSize: size, width: size, height: size, fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 500, 'opsz' ${Math.min(48, Math.max(20, size))}`, ...style }}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {name}
    </span>
  );
}
