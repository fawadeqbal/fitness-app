import { useEffect, type ReactNode } from 'react';

import { cn } from '../ui/cn';
import { TONE_CLASS, type Tone } from '../ui/chip';
import { Icon } from '../ui/icon';

/** Title row of every admin screen: title, one-line description, actions (Vibe admin's PageHeader). */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl text-ink">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-ink-3">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** Admin card: a lighter version of the app card. */
export function Panel({ title, action, children, className, flush }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cn('rounded-lg border border-line-soft bg-surface shadow-card', className)}>
      {title ? (
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line-soft px-4">
          <h2 className="font-sans text-[15px] font-semibold text-ink">{title}</h2>
          {action}
        </div>
      ) : null}
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  );
}

/** One KPI: label, big number, change and a tone icon. */
export function StatCard({ label, value, hint, icon, tone = 'neutral', trend }: { label: string; value: string; hint?: string; icon: string; tone?: Tone; trend?: { text: string; good: boolean } }) {
  return (
    <div className="rounded-lg border border-line-soft bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-ink-3">{label}</p>
        <span className={cn('flex size-8 items-center justify-center rounded-md', TONE_CLASS[tone])}>
          <Icon name={icon} size={18} />
        </span>
      </div>
      <p className="tabular mt-1.5 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-3">
        {trend ? (
          <span className={cn('inline-flex items-center font-semibold', trend.good ? 'text-ok' : 'text-bad')}>
            <Icon name={trend.good ? 'arrow_upward' : 'arrow_downward'} size={14} />
            {trend.text}
          </span>
        ) : null}
        {hint}
      </p>
    </div>
  );
}

/** Small tone badge (admin density). */
export function Badge({ tone = 'neutral', children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cn('inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-semibold whitespace-nowrap', TONE_CLASS[tone])}>
      {dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line')}>
      <span className={cn('absolute top-1 size-5 rounded-full bg-white shadow transition-[inset-inline-start] duration-150', on ? 'start-6' : 'start-1')} />
    </button>
  );
}

/** Admin buttons: compact, 40px tall (desktop), still ≥ 44px hit area on touch via padding. */
export function Btn({ children, variant = 'secondary', icon, onClick, className, type = 'button' }: { children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: string; onClick?: () => void; className?: string; type?: 'button' | 'submit' }) {
  const styles = {
    primary: 'text-on-brand shadow-[var(--glow-brand)] hover:brightness-110',
    secondary: 'border border-line bg-surface text-ink hover:bg-sunken',
    ghost: 'text-ink-2 hover:bg-sunken hover:text-ink',
    danger: 'bg-bad text-on-bad hover:brightness-110',
  }[variant];
  return (
    <button type={type} onClick={onClick} className={cn('inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-[filter,background-color]', styles, className)} style={variant === 'primary' ? { background: 'var(--grad-brand)' } : undefined}>
      {icon ? <Icon name={icon} size={18} /> : null}
      {children}
    </button>
  );
}

/** Right-hand drawer for details and edit forms. */
export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]">
      <button type="button" aria-label="Close" className="absolute inset-0 animate-fade bg-scrim" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={title} className="absolute inset-y-0 end-0 flex w-full max-w-lg flex-col bg-surface shadow-pop" style={{ animation: 'rise-in 250ms cubic-bezier(0,0,0,1) both' }}>
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line-soft px-5">
          <h2 className="truncate text-lg text-ink">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-sunken">
            <Icon name="close" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer ? <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-line-soft px-5 py-3">{footer}</div> : null}
      </aside>
    </div>
  );
}

/** Search box used above tables. */
export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="flex h-10 w-full max-w-xs items-center gap-2 rounded-full border border-line bg-surface px-3 focus-within:border-brand">
      <Icon name="search" size={18} className="text-ink-3" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3" />
    </label>
  );
}

/** Empty state for tables and queues. */
export function Empty({ icon = 'inbox', title, note, action }: { icon?: string; title: string; note?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-sunken text-ink-3">
        <Icon name={icon} size={24} />
      </span>
      <p className="mt-3 font-semibold text-ink">{title}</p>
      {note ? <p className="mt-1 max-w-sm text-sm text-ink-3">{note}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

/** Table header cell / body cell classes, shared so every table lines up. */
export const th = 'h-10 px-3 text-start text-xs font-semibold text-ink-3 whitespace-nowrap';
export const td = 'px-3 py-2.5 text-sm text-ink-2 align-middle';
