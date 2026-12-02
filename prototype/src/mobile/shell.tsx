import type { ReactNode } from 'react';

import { IconButton } from '../ui/button';
import { cn } from '../ui/cn';
import { Icon } from '../ui/icon';
import { useApp, type Tab } from './store';

const TABS: Array<{ id: Tab; label: string; icon: string }> = [
  { id: 'today', label: 'Today', icon: 'home' },
  { id: 'train', label: 'Train', icon: 'fitness_center' },
  { id: 'eat', label: 'Eat', icon: 'restaurant' },
  { id: 'progress', label: 'Progress', icon: 'monitoring' },
  { id: 'coach', label: 'Coach', icon: 'forum' },
];

/** Five tabs at the bottom; the active one gets a soft pill behind a filled icon (Vibe's tab bar). */
export function TabBar() {
  const { s, goTab } = useApp();
  return (
    <nav aria-label="Main" className="relative z-20 shrink-0 border-t border-line-soft bg-surface/95 backdrop-blur-xl">
      <div className="flex h-[68px]">
        {TABS.map((t) => {
          const on = s.tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => goTab(t.id)}
              aria-current={on ? 'page' : undefined}
              className="group flex min-w-0 flex-1 flex-col items-center justify-center"
            >
              <span className={cn('flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-150', on ? 'bg-brand-soft text-on-brand-soft' : 'text-ink-3 group-hover:bg-ink/5')}>
                <Icon name={t.icon} size={24} fill={on} />
              </span>
              <span className={cn('mt-1 text-xs', on ? 'font-semibold text-ink' : 'font-medium text-ink-3')}>{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** A tab's root screen: big title, optional trailing actions, scrolling body. */
export function TabScreen({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="no-scrollbar h-full overflow-y-auto">
      <header className="flex items-end justify-between gap-3 px-5 pt-3 pb-3">
        <div className="min-w-0">
          {subtitle ? <p className="text-sm font-medium text-ink-3">{subtitle}</p> : null}
          <h1 className="text-[28px] leading-tight text-ink">{title}</h1>
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </header>
      <div className="space-y-4 px-5 pb-8">{children}</div>
    </div>
  );
}

/** A pushed screen: back button, title, scrolling body and an optional pinned footer for the primary action. */
export function PushedScreen({ title, children, footer, trailing }: { title: string; children: ReactNode; footer?: ReactNode; trailing?: ReactNode }) {
  const { pop } = useApp();
  return (
    <div className="absolute inset-0 z-30 flex animate-rise flex-col bg-canvas">
      <StatusBar />
      <header className="flex shrink-0 items-center gap-2 px-3 pt-1 pb-2">
        <IconButton icon="arrow_back" label="Back" onClick={pop} />
        <h1 className="min-w-0 flex-1 truncate text-lg text-ink">{title}</h1>
        {trailing}
      </header>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
      {footer ? <div className="shrink-0 border-t border-line-soft bg-surface px-5 pt-3 pb-5">{footer}</div> : null}
    </div>
  );
}

/** Fake phone status bar, so screenshots read as a phone. */
export function StatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div className={cn('flex h-11 shrink-0 items-center justify-between px-7 text-[15px] font-semibold', dark ? 'text-white' : 'text-ink')} aria-hidden>
      <span className="tabular">9:41</span>
      <span className="flex items-center gap-1">
        <Icon name="signal_cellular_alt" size={18} />
        <Icon name="wifi" size={18} />
        <Icon name="battery_full" size={18} className="rotate-90" />
      </span>
    </div>
  );
}
