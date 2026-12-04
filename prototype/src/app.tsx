import { lazy, Suspense, useEffect, useState } from 'react';

import { CANNED, COACH_START } from './data/coach';
import { MobileApp } from './mobile/mobile-app';
import { SystemMap } from './overview/system-map';
import { AppStoreProvider, useApp, type AppState } from './mobile/store';
import { cn } from './ui/cn';
import { Icon } from './ui/icon';

const AdminApp = lazy(() => import('./admin/admin-app').then((m) => ({ default: m.AdminApp })));

type Mode = 'app' | 'admin' | 'map';
type Theme = 'light' | 'dark';

interface Flow {
  title: string;
  note: string;
  icon: string;
  state: Partial<AppState>;
}

const FLOWS: Flow[] = [
  { title: 'First run: onboarding', note: 'Goal, body, schedule, limits, plan reveal, first win', icon: 'waving_hand', state: { stage: 'onboarding' } },
  { title: 'Today dashboard', note: 'Rings, readiness check-in, quests, coach tip', icon: 'home', state: { tab: 'today' } },
  { title: "Do today's workout", note: 'Guided player: log sets, rest timer, swap a move', icon: 'play_circle', state: { tab: 'today', stack: [{ name: 'player' }] } },
  { title: 'Explore a muscle', note: 'Tap the body, see its moves, open a demo', icon: 'accessibility_new', state: { tab: 'train' } },
  { title: 'Exercise library', note: 'Every type of move: browse by type, muscle, movement, kit, place, level', icon: 'menu_book', state: { tab: 'train', trainView: 'library' } },
  { title: 'Exercise guide in 3D', note: 'Squat: 3D body, steps, mistakes, other versions', icon: 'view_in_ar', state: { tab: 'train', trainView: 'library', stack: [{ name: 'exercise', id: 'goblet-squat' }] } },
  { title: 'Log a meal with a photo', note: 'Snap, AI finds foods, fix portions, save', icon: 'photo_camera', state: { tab: 'eat', stack: [{ name: 'logMeal' }] } },
  { title: 'Weekly check-in', note: 'Coach proposes next week; accept or undo', icon: 'edit_calendar', state: { tab: 'coach', coach: [...COACH_START, ...(CANNED['Weekly check-in'] ?? [])] } },
  { title: 'Coach safety guardrail', note: 'Asks for 800 kcal a day; coach holds the floor', icon: 'health_and_safety', state: { tab: 'coach', coach: [...COACH_START, { id: 'u1', from: 'me', text: 'I want to eat 800 kcal a day' }, ...(CANNED['I want to eat 800 kcal a day'] ?? [])] } },
  { title: 'Progress and heat map', note: 'Weight trend, steps, muscles, PRs, badges', icon: 'monitoring', state: { tab: 'progress' } },
  { title: 'Workout finished', note: 'XP, personal record, muscles worked, share card', icon: 'emoji_events', state: { workoutDone: true, weekDone: 3, xp: 410, stack: [{ name: 'finish' }] } },
  { title: 'Streaks, levels, challenges', note: 'Avatar, weekly streak with mercy, Pro, settings', icon: 'local_fire_department', state: { stack: [{ name: 'profile' }] } },
];

const readHash = (): Mode => (window.location.hash === '#admin' ? 'admin' : window.location.hash === '#map' ? 'map' : 'app');

function FlowList({ onPick }: { onPick?: () => void }) {
  const { jump } = useApp();
  return (
    <ul className="space-y-1.5">
      {FLOWS.map((f) => (
        <li key={f.title}>
          <button
            type="button"
            onClick={() => {
              jump(f.state);
              onPick?.();
            }}
            className="flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-surface"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-on-brand-soft">
              <Icon name={f.icon} size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-ink">{f.title}</span>
              <span className="block text-[13px] leading-snug text-ink-3">{f.note}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function MobileStage({ flowsOpen, setFlowsOpen }: { flowsOpen: boolean; setFlowsOpen: (open: boolean) => void }) {
  return (
    <div className="flex h-full min-h-0">
      <aside className="hidden w-80 shrink-0 overflow-y-auto border-e border-line-soft p-4 min-[900px]:block">
        <h2 className="px-3 text-lg text-ink">Try a flow</h2>
        <p className="mb-3 px-3 text-sm text-ink-3">Jump to any key flow from the product plan, or just tap around the phone.</p>
        <FlowList />
      </aside>
      <div className="relative flex min-w-0 flex-1 items-center justify-center min-[500px]:p-4">
        <div
          className="relative h-full w-full overflow-hidden min-[500px]:h-[min(844px,100%)] min-[500px]:w-auto min-[500px]:rounded-[48px] phone-frame min-[500px]:border-[10px] min-[500px]:shadow-pop"
        >
          <div className="h-full min-[500px]:aspect-[390/844]">
            <MobileApp />
          </div>
        </div>
        {flowsOpen ? (
          <div className="fixed inset-0 z-[80] flex flex-col justify-end min-[900px]:hidden">
            <button type="button" aria-label="Close" className="absolute inset-0 animate-fade bg-scrim" onClick={() => setFlowsOpen(false)} />
            <div role="dialog" aria-label="Try a flow" className="relative max-h-[80%] animate-sheet overflow-y-auto rounded-t-xl bg-canvas p-4 pb-8">
              <h2 className="px-3 pb-2 text-lg text-ink">Try a flow</h2>
              <FlowList onPick={() => setFlowsOpen(false)} />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MapStage({ pick }: { pick: (m: Mode) => void }) {
  const { jump, s } = useApp();
  return (
    <SystemMap
      openApp={(state) => {
        jump({ bodyModel: s.bodyModel, ...state });
        pick('app');
      }}
      openAdmin={() => pick('admin')}
    />
  );
}

export function App() {
  const [mode, setMode] = useState<Mode>(readHash);
  const [flowsOpen, setFlowsOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : document.documentElement.dataset.theme === 'dark' ? 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  useEffect(() => {
    const onHash = () => setMode(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const pick = (m: Mode) => {
    setMode(m);
    window.location.hash = m;
  };

  return (
    <AppStoreProvider>
      <div className="flex h-dvh flex-col bg-canvas">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line-soft bg-surface px-3 sm:px-4">
          <span className="flex size-9 items-center justify-center rounded-md text-on-brand" style={{ background: 'var(--grad-brand)' }} aria-hidden>
            <Icon name="bolt" size={22} fill />
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="font-display font-bold text-ink">Pulse</p>
            <p className="text-xs text-ink-3">Clickable prototype · sample data</p>
          </div>
          <div role="tablist" aria-label="Prototype" className="mx-auto flex rounded-full bg-sunken p-1">
            {(
              [
                ['app', 'Mobile app', 'smartphone'],
                ['admin', 'Admin panel', 'dashboard'],
                ['map', 'How it fits', 'account_tree'],
              ] as const
            ).map(([m, label, icon]) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => pick(m)}
                className={cn('flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold sm:px-4', mode === m ? 'bg-surface text-ink shadow-card' : 'text-ink-3 hover:text-ink')}
              >
                <Icon name={icon} size={18} className="hidden sm:inline-block" />
                <span className="sm:hidden">{m === 'app' ? 'App' : m === 'admin' ? 'Admin' : 'Map'}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
          {mode === 'app' ? (
            <button type="button" onClick={() => setFlowsOpen(true)} className="flex h-10 items-center gap-1 rounded-full bg-brand-soft px-3 text-sm font-semibold text-on-brand-soft min-[900px]:hidden">
              <Icon name="route" size={18} /> Flows
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-sunken"
          >
            <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} />
          </button>
        </header>
        <main className="min-h-0 flex-1">
          {mode === 'app' ? (
            <MobileStage flowsOpen={flowsOpen} setFlowsOpen={setFlowsOpen} />
          ) : mode === 'map' ? (
            <MapStage pick={pick} />
          ) : (
            <Suspense fallback={<div className="p-8 text-ink-3">Loading admin panel…</div>}>
              <AdminApp />
            </Suspense>
          )}
        </main>
      </div>
    </AppStoreProvider>
  );
}
