import { useState } from 'react';

import { EXERCISES, filterLibrary, NO_FILTER, type Exercise, type LibraryFilter } from '../../data/exercises';
import { KIT, LEVELS, PATTERNS, PLACES, TYPES, type Kit, type Pattern, type Place } from '../../data/library/taxonomy';
import { MUSCLES, type MuscleId } from '../../data/muscles';
import { cn } from '../../ui/cn';
import { Chip, Segmented, TONE_CLASS } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { BodyMap } from '../body/body-map';
import { useApp } from '../store';

type BrowseBy = 'type' | 'muscle' | 'pattern' | 'kit';

export const kitLabel = (e: Exercise) => (e.kit.length === 0 ? 'No equipment' : e.kit.map((k) => KIT[k].name).join(' + '));

/** Row for one exercise: a small body thumbnail, name, kit and level, and a 3D badge. */
export function ExerciseRow({ e, onOpen, highlight }: { e: Exercise; onOpen: () => void; highlight?: MuscleId }) {
  return (
    <li>
      <button type="button" onClick={onOpen} className="flex min-h-16 w-full items-center gap-3 rounded-lg bg-surface p-2 pe-3 text-start shadow-card transition-colors hover:bg-raised">
        <span className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-sunken">
          <BodyMap side={e.primary.some((m) => MUSCLES[m].side === 'back') ? 'back' : 'front'} mode={{ kind: 'demo', primary: e.primary, secondary: e.secondary }} height={52} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate font-semibold text-ink">{e.name}</span>
            {e.model === 'free' ? (
              <span className="shrink-0 rounded-full bg-brand-soft px-1.5 text-[11px] font-bold text-on-brand-soft" title="3D guide available">
                3D
              </span>
            ) : null}
          </span>
          <span className="block truncate text-sm text-ink-3">
            {kitLabel(e)} · {e.level}
            {highlight && !e.primary.includes(highlight) ? ' · helper' : ''}
          </span>
        </span>
        <Icon name="chevron_right" className="text-ink-3" />
      </button>
    </li>
  );
}

const count = (f: LibraryFilter) => filterLibrary(EXERCISES, f).length;

/** Cards for one way of browsing; each shows how many moves it holds (in the chosen place). */
function BrowseGrid({ by, base, pick }: { by: BrowseBy; base: LibraryFilter; pick: (f: Partial<LibraryFilter>) => void }) {
  const cards: { key: string; name: string; icon?: string; note?: string; tone?: keyof typeof TONE_CLASS; f: Partial<LibraryFilter> }[] =
    by === 'type'
      ? (Object.keys(TYPES) as (keyof typeof TYPES)[]).map((t) => ({ key: t, name: TYPES[t].name, icon: TYPES[t].icon, note: TYPES[t].note, tone: TYPES[t].tone, f: { type: t } }))
      : by === 'pattern'
        ? (Object.keys(PATTERNS) as Pattern[]).map((p) => ({ key: p, name: PATTERNS[p].name, icon: PATTERNS[p].icon, f: { pattern: p } }))
        : by === 'muscle'
          ? (Object.keys(MUSCLES) as MuscleId[]).map((m) => ({ key: m, name: MUSCLES[m].name, f: { muscle: m } }))
          : [{ key: 'none', name: 'No equipment', icon: 'accessibility_new', f: { kit: 'none' as const } }, ...(Object.keys(KIT) as Kit[]).map((k) => ({ key: k, name: KIT[k].name, icon: KIT[k].where === 'gym' ? 'fitness_center' : 'home', f: { kit: k } }))];
  const shown = cards.map((c) => ({ ...c, n: count({ ...base, ...c.f }) })).filter((c) => c.n > 0);
  return (
    <ul className={cn('grid gap-2', by === 'type' ? 'grid-cols-1' : 'grid-cols-2')}>
      {shown.map((c) => (
        <li key={c.key}>
          <button type="button" onClick={() => pick(c.f)} className="flex min-h-16 w-full items-center gap-3 rounded-lg bg-surface p-3 text-start shadow-card hover:bg-raised">
            {by === 'muscle' ? (
              <span className="flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-sunken">
                <BodyMap side={MUSCLES[c.key as MuscleId].side} mode={{ kind: 'demo', primary: [c.key as MuscleId], secondary: [] }} height={46} />
              </span>
            ) : (
              <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-md', TONE_CLASS[c.tone ?? 'neutral'])}>
                <Icon name={c.icon ?? 'fitness_center'} size={24} fill />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-ink">{c.name}</span>
              <span className="block truncate text-sm text-ink-3">{c.note ? `${c.note} · ` : ''}{c.n} moves</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Removable chips for what is filtered, so it is always clear why the list looks the way it does. */
function ActiveFilters({ f, set }: { f: LibraryFilter; set: (f: LibraryFilter) => void }) {
  const chips: { label: string; clear: Partial<LibraryFilter> }[] = [
    ...(f.type ? [{ label: TYPES[f.type].name, clear: { type: null } }] : []),
    ...(f.pattern ? [{ label: PATTERNS[f.pattern].name, clear: { pattern: null } }] : []),
    ...(f.muscle ? [{ label: MUSCLES[f.muscle].name, clear: { muscle: null } }] : []),
    ...(f.kit ? [{ label: f.kit === 'none' ? 'No equipment' : KIT[f.kit].name, clear: { kit: null } }] : []),
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <button key={c.label} type="button" onClick={() => set({ ...f, ...c.clear })} aria-label={`Remove filter ${c.label}`} className="inline-flex h-10 items-center gap-1 rounded-full bg-brand-soft ps-4 pe-3 text-sm font-semibold text-on-brand-soft">
          {c.label} <Icon name="close" size={18} />
        </button>
      ))}
      <button type="button" onClick={() => set({ ...NO_FILTER, place: f.place })} className="h-10 rounded-full px-3 text-sm font-semibold text-link">
        Clear all
      </button>
    </div>
  );
}

function Results({ f, set }: { f: LibraryFilter; set: (f: LibraryFilter) => void }) {
  const { push } = useApp();
  const list = filterLibrary(EXERCISES, f);
  // Group by type; once a type is picked, by movement pattern.
  const groups = f.type
    ? (Object.keys(PATTERNS) as Pattern[]).map((p) => ({ key: p, title: PATTERNS[p].name, items: list.filter((e) => e.pattern === p) }))
    : (Object.keys(TYPES) as (keyof typeof TYPES)[]).map((t) => ({ key: t, title: TYPES[t].name, items: list.filter((e) => e.type === t) }));
  return (
    <>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {LEVELS.map((l) => (
          <Chip key={l} label={l} selected={f.level === l} onClick={() => set({ ...f, level: f.level === l ? null : l })} />
        ))}
      </div>
      <p className="text-sm text-ink-3" aria-live="polite">
        {list.length} {list.length === 1 ? 'move' : 'moves'}
      </p>
      {list.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-sunken text-ink-3">
            <Icon name="search_off" size={28} />
          </span>
          <p className="mt-3 font-semibold text-ink">No moves match</p>
          <p className="text-sm text-ink-3">Try another place or remove a filter.</p>
        </div>
      ) : (
        groups
          .filter((g) => g.items.length)
          .map((g) => (
            <section key={g.key} aria-label={g.title}>
              <h3 className="mb-2 flex items-baseline justify-between text-[15px] font-bold text-ink">
                {g.title} <span className="text-sm font-normal text-ink-3">{g.items.length}</span>
              </h3>
              <ul className="space-y-2">
                {g.items.map((e) => (
                  <ExerciseRow key={e.id} e={e} highlight={f.muscle ?? undefined} onOpen={() => push({ name: 'exercise', id: e.id })} />
                ))}
              </ul>
            </section>
          ))
      )}
    </>
  );
}

const PLACE_OPTIONS: { value: Place | 'any'; label: string }[] = [{ value: 'any', label: 'Anywhere' }, ...(Object.keys(PLACES) as Place[]).map((p) => ({ value: p, label: PLACES[p].name }))];

/** The library: browse by type, muscle, movement or kit; narrow by place and level; search. */
export function Library() {
  const [f, setF] = useState<LibraryFilter>(NO_FILTER);
  const [by, setBy] = useState<BrowseBy>('type');
  const isBrowsing = !f.q && !f.type && !f.pattern && !f.muscle && !f.kit && !f.level;
  const total = EXERCISES.filter((e) => e.published).length;
  return (
    <>
      <label className="flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-4 focus-within:border-brand">
        <Icon name="search" className="text-ink-3" />
        <input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder={`Search ${total} moves`} aria-label="Search exercises" className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3" />
      </label>
      <Segmented label="Where you train" value={f.place ?? 'any'} onChange={(v) => setF({ ...f, place: v === 'any' ? null : v })} options={PLACE_OPTIONS} />
      {isBrowsing ? (
        <>
          <div role="tablist" aria-label="Browse by" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
            {(
              [
                ['type', 'Type'],
                ['muscle', 'Muscle'],
                ['pattern', 'Movement'],
                ['kit', 'Equipment'],
              ] as const
            ).map(([v, label]) => (
              <Chip key={v} label={label} selected={by === v} onClick={() => setBy(v)} />
            ))}
          </div>
          <BrowseGrid by={by} base={f} pick={(p) => setF({ ...f, ...p })} />
        </>
      ) : (
        <>
          <ActiveFilters f={f} set={setF} />
          <Results f={f} set={setF} />
        </>
      )}
    </>
  );
}
