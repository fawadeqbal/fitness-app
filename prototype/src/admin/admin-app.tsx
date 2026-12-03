import { useState } from 'react';

import { REPORTS } from '../data/admin';
import { Avatar } from '../ui/avatar';
import { cn } from '../ui/cn';
import { Icon } from '../ui/icon';
import { ToastHost } from '../ui/toast';
import { AnalyticsPage } from './pages/analytics';
import { ContentPage } from './pages/content';
import { ModerationPage } from './pages/moderation';
import { OverviewPage } from './pages/overview';
import { SettingsPage } from './pages/settings';
import { UsersPage } from './pages/users';

export type AdminPage = 'overview' | 'analytics' | 'users' | 'moderation' | 'content' | 'settings';

const NAV: Array<{ group: string; items: Array<{ id: AdminPage; label: string; icon: string; badge?: number }> }> = [
  {
    group: 'Insights',
    items: [
      { id: 'overview', label: 'Overview', icon: 'space_dashboard' },
      { id: 'analytics', label: 'Analytics', icon: 'monitoring' },
    ],
  },
  {
    group: 'People',
    items: [
      { id: 'users', label: 'Users', icon: 'group' },
      { id: 'moderation', label: 'Moderation', icon: 'shield', badge: REPORTS.length },
    ],
  },
  { group: 'Content', items: [{ id: 'content', label: 'Library', icon: 'video_library' }] },
  { group: 'System', items: [{ id: 'settings', label: 'Coach and safety', icon: 'tune' }] },
];

function Sidebar({ page, go }: { page: AdminPage; go: (p: AdminPage) => void }) {
  return (
    <>
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-line-soft px-4">
        <span className="flex size-8 items-center justify-center rounded-md text-on-brand" style={{ background: 'var(--grad-brand)' }} aria-hidden>
          <Icon name="bolt" size={20} fill />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-ink">Pulse</p>
          <p className="text-[11px] text-ink-3">Admin</p>
        </div>
      </div>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-3">
        {NAV.map((g) => (
          <div key={g.group} className="mb-4">
            <p className="mb-1 px-2 text-[11px] font-semibold text-ink-3">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const on = it.id === page;
                return (
                  <li key={it.id}>
                    <button
                      type="button"
                      onClick={() => go(it.id)}
                      aria-current={on ? 'page' : undefined}
                      className={cn('flex h-10 w-full items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors', on ? 'bg-brand-soft font-semibold text-on-brand-soft' : 'text-ink-2 hover:bg-sunken hover:text-ink')}
                    >
                      <Icon name={it.icon} size={20} fill={on} />
                      <span className="flex-1 text-start">{it.label}</span>
                      {it.badge ? <span className="tabular rounded-full bg-warn-soft px-1.5 text-[11px] font-bold text-on-warn-soft">{it.badge}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-2.5 border-t border-line-soft p-3">
        <Avatar name="Team Admin" size={34} />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-ink">Admin</p>
          <p className="truncate text-xs text-ink-3">Owner · all permissions</p>
        </div>
      </div>
    </>
  );
}

/** Staff panel: sidebar + top bar, like the Vibe admin. Desktop first, with a drawer on small screens. */
export function AdminApp() {
  const [page, setPage] = useState<AdminPage>('overview');
  const [menu, setMenu] = useState(false);
  const go = (p: AdminPage) => {
    setPage(p);
    setMenu(false);
    document.getElementById('admin-main')?.scrollTo({ top: 0 });
  };
  return (
    <ToastHost fixed>
      <div className="flex h-full bg-canvas">
        <aside className="hidden w-60 shrink-0 flex-col border-e border-line-soft bg-surface lg:flex">
          <Sidebar page={page} go={go} />
        </aside>
        {menu ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button type="button" aria-label="Close menu" className="absolute inset-0 animate-fade bg-scrim" onClick={() => setMenu(false)} />
            <aside className="absolute inset-y-0 start-0 flex w-64 flex-col bg-surface shadow-pop" style={{ animation: 'rise-in 250ms both' }}>
              <Sidebar page={page} go={go} />
            </aside>
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line-soft bg-canvas/80 px-4 backdrop-blur sm:px-6">
            <button type="button" aria-label="Open menu" onClick={() => setMenu(true)} className="flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-sunken lg:hidden">
              <Icon name="menu" />
            </button>
            <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-ink-3">
              <Icon name="search" size={18} />
              <input placeholder="Find a user, exercise or report" aria-label="Search the admin panel" className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
              <kbd className="hidden rounded border border-line px-1.5 text-[11px] text-ink-3 sm:inline">Ctrl K</kbd>
            </label>
            <span className="ms-auto hidden items-center gap-1.5 text-xs text-ink-3 md:flex">
              <span className="size-2 rounded-full bg-ok" aria-hidden /> All systems normal
            </span>
          </header>
          <main id="admin-main" className="min-h-0 flex-1 overflow-y-auto">
            <div key={page} className="mx-auto w-full max-w-[1280px] animate-fade px-4 py-6 sm:px-6">
              {page === 'overview' ? <OverviewPage go={go} /> : null}
              {page === 'analytics' ? <AnalyticsPage /> : null}
              {page === 'users' ? <UsersPage /> : null}
              {page === 'moderation' ? <ModerationPage /> : null}
              {page === 'content' ? <ContentPage /> : null}
              {page === 'settings' ? <SettingsPage /> : null}
            </div>
          </main>
        </div>
      </div>
    </ToastHost>
  );
}
