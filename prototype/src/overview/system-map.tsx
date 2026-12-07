import { useSyncExternalStore, type ReactNode } from 'react';

import { clearCachedBodies } from '../../../packages/body3d/web/browser-cache.js';
import { getStatus, subscribe } from '../body3d/player';

import { EXERCISES } from '../data/exercises';
import { FREE_CLIPS, KIT, LEVELS, PATTERNS, PLACES, TYPES, type ExerciseType, type Kit, type Pattern, type Place } from '../data/library/taxonomy';
import { MUSCLES, type MuscleId } from '../data/muscles';
import { useApp, type AppState } from '../mobile/store';
import { cn } from '../ui/cn';
import { Segmented, TONE_CLASS, type Tone } from '../ui/chip';
import { Icon } from '../ui/icon';

const live = EXERCISES.filter((e) => e.published);

function Box({ icon, title, tone = 'neutral', children, action }: { icon: string; title: string; tone?: Tone; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col rounded-lg border border-line-soft bg-surface p-4 shadow-card">
      <div className="flex items-center gap-2">
        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-md', TONE_CLASS[tone])}>
          <Icon name={icon} size={20} fill />
        </span>
        <p className="font-semibold text-ink">{title}</p>
      </div>
      <div className="mt-2 flex-1 text-sm text-ink-2">{children}</div>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

const Arrow = () => (
  <div className="flex shrink-0 items-center justify-center text-ink-3 max-lg:rotate-90" aria-hidden>
    <Icon name="arrow_forward" size={28} />
  </div>
);

function Lane({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-sunken p-4">
      <h2 className="text-lg text-ink">{title}</h2>
      <p className="mb-3 text-sm text-ink-3">{note}</p>
      <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch">{children}</div>
    </section>
  );
}

function Stat({ n, label }: { n: number | string; label: string }) {
  return (
    <div className="rounded-lg border border-line-soft bg-surface p-3 shadow-card">
      <p className="tabular font-display text-2xl font-bold text-ink">{n}</p>
      <p className="text-sm text-ink-3">{label}</p>
    </div>
  );
}

function Facet({ name, values }: { name: string; values: string[] }) {
  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-ink">
        {name} <span className="font-normal text-ink-3">({values.length})</span>
      </p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span key={v} className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink-2 shadow-card">
            {v}
          </span>
        ))}
      </div>
    </div>
  );
}

function CacheStatus() {
  const st = useSyncExternalStore(subscribe, getStatus);
  const text =
    st.state === 'ready'
      ? st.source === 'device'
        ? `Loaded from this device (${(st.bytes / 1e6).toFixed(1)} MB, no download)`
        : `Downloaded ${(st.bytes / 1e6).toFixed(1)} MB and saved on this device`
      : st.state === 'loading'
        ? `Downloading… ${(st.bytes / 1e6).toFixed(1)} MB`
        : st.state === 'error'
          ? 'Could not load the body'
          : 'Not loaded yet in this visit';
  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        <Icon name="smartphone" size={18} /> {text}
      </p>
      <button type="button" onClick={() => void clearCachedBodies()} className="inline-flex h-10 items-center gap-1 rounded-full bg-sunken px-3 text-sm font-semibold text-ink-2">
        <Icon name="delete" size={18} /> Forget the saved body
      </button>
    </div>
  );
}

/** Bird's-eye view: how content, the app, plans and the 3D body fit together. */
export function SystemMap({ openApp, openAdmin }: { openApp: (state: Partial<AppState>) => void; openAdmin: () => void }) {
  const { s, set } = useApp();
  const byType = (Object.keys(TYPES) as ExerciseType[]).map((t) => ({ t, n: live.filter((e) => e.type === t).length }));
  const max = Math.max(...byType.map((b) => b.n));
  const free3d = live.filter((e) => e.model === 'free').length;
  const pro3d = live.filter((e) => e.model === 'pro').length;
  const open = (label: string, state: Partial<AppState>) => (
    <button type="button" onClick={() => openApp(state)} className="inline-flex h-10 items-center gap-1 rounded-full bg-brand-soft px-3 text-sm font-semibold text-on-brand-soft">
      {label} <Icon name="arrow_forward" size={18} />
    </button>
  );
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
        <header>
          <h1 className="text-2xl text-ink">How the exercise library fits together</h1>
          <p className="text-ink-3">One library, edited in the admin panel, read by every part of the app. One 3D body plays every exercise.</p>
        </header>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          <Stat n={live.length} label="moves in the library" />
          <Stat n={Object.keys(TYPES).length} label="types of exercise" />
          <Stat n={live.filter((e) => e.places.includes('home')).length} label="you can do at home" />
          <Stat n={live.filter((e) => e.kit.length === 0 || e.kit.every((k) => k === 'mat')).length} label="need no equipment" />
          <Stat n={free3d} label={`3D on the free body now (${pro3d} more with Pro)`} />
        </div>

        <section className="rounded-xl bg-sunken p-4">
          <h2 className="mb-3 text-lg text-ink">What is in the library</h2>
          <ul className="space-y-1.5">
            {byType.map(({ t, n }) => (
              <li key={t} className="grid grid-cols-[140px_minmax(0,1fr)_40px] items-center gap-3 text-sm">
                <span className="flex items-center gap-2 font-semibold text-ink">
                  <Icon name={TYPES[t].icon} size={18} /> {TYPES[t].name}
                </span>
                <span className="h-3 overflow-hidden rounded-full bg-surface">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${(n / max) * 100}%` }} />
                </span>
                <span className="tabular text-end text-ink-2">{n}</span>
              </li>
            ))}
          </ul>
        </section>

        <Lane title="1. Content: one source of truth" note="Staff edit exercises once; the app always shows what was published.">
          <Box icon="dashboard" title="Admin panel" tone="brand" action={<button type="button" onClick={openAdmin} className="inline-flex h-10 items-center gap-1 rounded-full bg-brand-soft px-3 text-sm font-semibold text-on-brand-soft">Open the editor <Icon name="arrow_forward" size={18} /></button>}>
            Add or edit a move: type, movement, muscles, equipment, steps, mistakes, variation group, 3D clip, and publish.
          </Box>
          <Arrow />
          <Box icon="database" title="Supabase: exercises table" tone="info">
            One row per move with every facet as a column. Row-level security: everyone signed in reads published rows; only admins write.
          </Box>
          <Arrow />
          <Box icon="smartphone" title="App on the phone" tone="ok">
            Downloads the published library and keeps a copy, so it works offline. A built-in starter set covers the very first launch.
          </Box>
        </Lane>

        <Lane title="2. Where the app uses it" note="Every screen reads the same library, so a new move shows up everywhere at once.">
          <Box icon="menu_book" title="Library" tone="brand" action={open('See it', { tab: 'train', trainView: 'library' })}>
            Browse by type, muscle, movement or equipment; narrow by home, gym or outdoors, and by level.
          </Box>
          <Box icon="view_in_ar" title="Exercise guide" tone="move" action={open('See it', { tab: 'train', trainView: 'library', stack: [{ name: 'exercise', id: 'goblet-squat' }] })}>
            3D body, steps, common mistakes and fixes, other ways to do it (easier and harder).
          </Box>
          <Box icon="event_note" title="Your plan" tone="eat" action={open('See it', { tab: 'today', stack: [{ name: 'workout' }] })}>
            The plan picks strength moves that fit your equipment, place, level and any sore areas.
          </Box>
          <Box icon="play_circle" title="Workout player" tone="drink" action={open('See it', { tab: 'today', stack: [{ name: 'player' }] })}>
            Swap a move for another of the same type that trains the same muscles.
          </Box>
          <Box icon="monitoring" title="Progress" tone="xp" action={open('See it', { tab: 'progress' })}>
            Logged sets map to muscles through the library, for the weekly heat map.
          </Box>
        </Lane>

        <Lane title="3. 3D: free now, Pro later, one body" note="The body is a swappable part. Exercises name a clip; they never point at a model file.">
          <Box icon="label" title="Exercise names a clip" tone="brand">
            e.g. goblet squat, box squat and barbell squat all use the clip <code className="rounded bg-sunken px-1">squat</code>, with their own equipment.
          </Box>
          <Arrow />
          <Box icon="swap_horiz" title="Body model provider" tone="info">
            <Segmented
              label="Body model"
              className="my-2"
              value={s.bodyModel}
              onChange={(bodyModel) => set({ bodyModel })}
              options={[
                { value: 'free', label: 'Free body' },
                { value: 'pro', label: 'Pro body' },
              ]}
            />
            {s.bodyModel === 'free'
              ? `Free anatomy (Heatsy Body Model from Z-Anatomy / BodyParts3D, CC BY-SA, credited in the app). Clips: ${FREE_CLIPS.join(', ')}.`
              : 'Pro rigged muscle body (one-off purchase) with its own clip for each move. Same screens, same player: only the provider changes.'}
          </Box>
          <Arrow />
          <Box icon="download_done" title="Downloaded once, kept on the phone" tone="ok" action={<CacheStatus />}>
            The body (about 9 MB) downloads the first time it is needed, then loads from the phone. It downloads again only when we ship a new version of the body.
          </Box>
          <Arrow />
          <Box icon="3d_rotation" title="One central 3D player" tone="move" action={open('Try it', { tab: 'train', trainView: 'library', stack: [{ name: 'exercise', id: 'push-up' }] })}>
            One player for every body in the app: onboarding, Train, exercise guide, workout player, finish, progress and the admin editor. It plays a move's clip, or lights up the muscles on the standing body when a move has no clip yet.
          </Box>
        </Lane>

        <section className="rounded-xl bg-sunken p-4">
          <h2 className="text-lg text-ink">How every move is described</h2>
          <p className="mb-3 text-sm text-ink-3">Each of these is a column the admin can edit and the app can filter by.</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Facet name="Type" values={(Object.keys(TYPES) as ExerciseType[]).map((t) => TYPES[t].name)} />
            <Facet name="Movement" values={(Object.keys(PATTERNS) as Pattern[]).map((p) => PATTERNS[p].name)} />
            <Facet name="Muscles" values={(Object.keys(MUSCLES) as MuscleId[]).map((m) => MUSCLES[m].name)} />
            <Facet name="Equipment" values={['No equipment', ...(Object.keys(KIT) as Kit[]).map((k) => KIT[k].name)]} />
            <Facet name="Where" values={(Object.keys(PLACES) as Place[]).map((p) => PLACES[p].name)} />
            <Facet name="Level" values={LEVELS} />
            <Facet name="Counted in" values={['Reps', 'Seconds', 'Distance']} />
            <Facet name="Guide" values={['Steps', 'Common mistakes', 'Coach tip', 'Variation group', '3D clip']} />
          </div>
        </section>
      </div>
    </div>
  );
}
