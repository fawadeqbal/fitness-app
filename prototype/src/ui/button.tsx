import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from './cn';
import { Icon } from './icon';

type Native = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'>;

/**
 * The one primary action on a screen: a gradient pill with a soft glow.
 * Everything else is a GhostButton or TextButton.
 */
export function PrimaryButton({
  label,
  icon,
  iconAfter,
  size = 'lg',
  tone = 'brand',
  expand = true,
  className,
  ...rest
}: Native & { label: string; icon?: string; iconAfter?: string; size?: 'md' | 'lg' | 'xl'; tone?: 'brand' | 'move' | 'xp'; expand?: boolean }) {
  const h = size === 'xl' ? 'h-16 text-lg' : size === 'lg' ? 'h-14 text-base' : 'h-12 text-[15px]';
  const fill = tone === 'brand' ? 'var(--grad-brand)' : tone === 'move' ? 'var(--grad-move)' : 'var(--grad-xp)';
  const fg = tone === 'brand' ? 'text-on-brand' : tone === 'move' ? 'text-white' : 'text-on-xp';
  return (
    <button
      type="button"
      className={cn(
        'relative inline-flex min-w-0 items-center justify-center gap-2 rounded-full px-6 font-semibold transition-[filter,transform,opacity] duration-150 hover:brightness-110 active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100',
        h,
        fg,
        expand ? 'w-full' : 'w-auto',
        className,
      )}
      style={{ background: fill, boxShadow: rest.disabled ? undefined : tone === 'brand' ? 'var(--glow-brand)' : '0 10px 28px -8px rgb(232 84 47 / 0.45)' }}
      {...rest}
    >
      {icon ? <Icon name={icon} size={22} fill /> : null}
      <span className="truncate">{label}</span>
      {iconAfter ? <Icon name={iconAfter} size={22} /> : null}
    </button>
  );
}

/** Secondary action: a quiet translucent pill with a hairline. */
export function GhostButton({
  label,
  icon,
  size = 'md',
  expand = false,
  className,
  ...rest
}: Native & { label: string; icon?: string; size?: 'sm' | 'md' | 'lg'; expand?: boolean }) {
  const h = size === 'lg' ? 'h-14 text-base px-6' : size === 'md' ? 'h-12 text-[15px] px-5' : 'h-10 text-sm px-4';
  return (
    <button
      type="button"
      className={cn(
        'inline-flex min-w-0 items-center justify-center gap-2 rounded-full border border-line bg-ink/[0.04] font-semibold text-ink transition-colors duration-150 hover:bg-ink/[0.08] active:bg-ink/[0.12] disabled:opacity-40',
        h,
        expand ? 'w-full' : 'w-auto',
        className,
      )}
      {...rest}
    >
      {icon ? <Icon name={icon} size={20} /> : null}
      <span className="truncate">{label}</span>
    </button>
  );
}

/** A plain text action in the link colour. */
export function TextButton({ children, icon, className, ...rest }: Native & { children: ReactNode; icon?: string }) {
  return (
    <button
      type="button"
      className={cn('inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-link transition-colors hover:bg-brand/10', className)}
      {...rest}
    >
      {icon ? <Icon name={icon} size={18} /> : null}
      {children}
    </button>
  );
}

/** Round icon button on a soft fill (back, close, more). Always labelled. */
export function IconButton({
  icon,
  label,
  size = 48,
  fill = false,
  className,
  ...rest
}: Native & { icon: string; label: string; size?: number; fill?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-ink/[0.06] text-ink transition-colors hover:bg-ink/[0.1] active:bg-ink/[0.14]', className)}
      style={{ width: size, height: size }}
      {...rest}
    >
      <Icon name={icon} size={Math.round(size * 0.48)} fill={fill} />
    </button>
  );
}
