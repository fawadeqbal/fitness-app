import type { ReactNode } from 'react';

import { cn } from './cn';
import { Icon } from './icon';

export type Tone = 'neutral' | 'brand' | 'move' | 'eat' | 'drink' | 'xp' | 'ok' | 'warn' | 'bad' | 'info';

export const TONE_CLASS: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-2',
  brand: 'bg-brand-soft text-on-brand-soft',
  move: 'bg-move-soft text-on-move-soft',
  eat: 'bg-eat-soft text-on-eat-soft',
  drink: 'bg-drink-soft text-on-drink-soft',
  xp: 'bg-xp-soft text-on-xp-soft',
  ok: 'bg-ok-soft text-on-ok-soft',
  warn: 'bg-warn-soft text-on-warn-soft',
  bad: 'bg-bad-soft text-on-bad-soft',
  info: 'bg-info-soft text-on-info-soft',
};

/** Read-only label with a tone. Text always says the meaning, the colour only backs it up. */
export function Pill({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: string; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold whitespace-nowrap', TONE_CLASS[tone], className)}>
      {icon ? <Icon name={icon} size={16} fill /> : null}
      {children}
    </span>
  );
}

/** Selectable chip (filters, quick replies, multi-select answers). */
export function Chip({
  label,
  selected = false,
  icon,
  onClick,
  className,
}: {
  label: string;
  selected?: boolean;
  icon?: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-150',
        selected ? 'border-brand bg-brand-soft text-on-brand-soft' : 'border-line bg-surface text-ink-2 hover:border-line-strong',
        className,
      )}
    >
      {selected ? <Icon name="check" size={18} /> : icon ? <Icon name={icon} size={18} /> : null}
      {label}
    </button>
  );
}

/** Segmented control: one choice of 2 to 4. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex rounded-full bg-sunken p-1', className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-10 min-w-0 flex-1 truncate rounded-full px-2.5 text-sm font-semibold transition-[background-color,color,box-shadow] duration-150',
              on ? 'bg-surface text-ink shadow-card' : 'text-ink-3 hover:text-ink',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
