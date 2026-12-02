import { useState } from 'react';

import { EXERCISES, exercisesFor, PROGRAMS, type Equipment, type Exercise } from '../../data/exercises';
import { MUSCLES, WEEK_HEAT, type MuscleId } from '../../data/muscles';
import { Card, ProTag } from '../../ui/card';
import { cn } from '../../ui/cn';
import { Chip, Pill, Segmented, TONE_CLASS } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { Sheet } from '../../ui/sheet';
import { BodyMap, HeatLegend } from '../body/body-map';
import { TabScreen } from '../shell';
import { useApp } from '../store';

type View = 'body' | 'programs' | 'library';

/** Row for one exercise: a small body thumbnail, name, equipment and level. */
export function ExerciseRow({ e, onOpen, highlight }: { e: Exercise; onOpen: () => void; highlight?: MuscleId }) {
  return (
    <li>
      <button type="button" onClick={onOpen} className="flex min-h-16 w-full items-center gap-3 rounded-lg bg-surface p-2 pe-3 text-start shadow-card transition-colors hover:bg-raised">
        <span className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-sunken">
          <BodyMap side={e.primary.some((m) => MUSCLES[m].side === 'back') ? 'back' : 'front'} mode={{ kind: 'demo', primary: e.primary, secondary: e.secondary }} height={52} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-ink">{e.name}</span>
          <span className="block truncate text-sm text-ink-3">
            {e.equipment === 'None' ? 'No equipment' : e.equipment} · {e.level}
            {highlight && !e.primary.includes(highlight) ? ' · helper' : ''}
          </span>
        </span>
        <Icon name="chevron_right" className="text-ink-3" />
      </button>
    </li>
  );
}

function BodyExplorer() {
  const { push } = useApp();
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [heat, setHeat] = useState(false);
  const [muscle, setMuscle] = useState<MuscleId | null>(null);
  return (
    <>
      <Card className="relative px-2 pt-3">
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-ink-3">{heat ? 'Trained this week' : 'Tap a muscle to see its moves'}</p>
          <button
            type="button"
            role="switch"
            aria-checked={heat}
            onClick={() => setHeat(!heat)}
            className={cn('flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold', heat ? 'bg-move-soft text-on-move-soft' : 'bg-sunken text-ink-2')}
          >
            <Icon name="local_fire_department" size={18} fill={heat} /> Heat map
          </button>
        </div>
        <div className="py-2" key={side}>
          <div className="animate-fade">
            <BodyMap side={side} mode={heat ? { kind: 'heat', levels: WEEK_HEAT } : { kind: 'select', selected: muscle ? [muscle] : [] }} onTap={setMuscle} height={340} />
          </div>
        </div>
        {heat ? (
          <div className="pb-3">
            <HeatLegend />
          </div>
        ) : null}
        <div className="flex justify-center pb-2">
          <Segmented
            label="Body side"
            className="w-48"
            value={side}
            onChange={setSide}
            options={[
              { value: 'front', label: 'Front' },
              { value: 'back', label: 'Back' },
            ]}
          />
        </div>
      </Card>
      {heat ? (
        <Card className="flex gap-3 bg-move-soft">
          <Icon name="lightbulb" fill className="text-on-move-soft" />
          <p className="text-[15px] text-on-move-soft">Calves and lats haven't had much work this week. Saturday's session adds both.</p>
        </Card>
      ) : null}
      <details className="rounded-lg bg-surface p-4 shadow-card">
        <summary className="cursor-pointer font-semibold text-ink">All muscles as a list</summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(MUSCLES) as MuscleId[]).map((m) => (
            <Chip key={m} label={MUSCLES[m].name} onClick={() => setMuscle(m)} />
          ))}
        </div>
      </details>
      <Sheet open={!!muscle} onClose={() => setMuscle(null)} title={muscle ? MUSCLES[muscle].name : ''}>
        {muscle ? (
          <>
            <p className="mb-3 text-sm text-ink-3">
              Trained this week: <strong className="text-ink">{['Not yet', 'Light', 'Solid', 'Hard', 'Max'][WEEK_HEAT[muscle] ?? 0]}</strong>
            </p>
            <ul className="space-y-2">
              {exercisesFor(muscle).map((e) => (
                <ExerciseRow
                  key={e.id}
                  e={e}
                  highlight={muscle}
                  onOpen={() => {
                    setMuscle(null);
                    push({ name: 'exercise', id: e.id });
                  }}
                />
              ))}
            </ul>
          </>
        ) : null}
      </Sheet>
    </>
  );
}

function Programs() {
  const { s } = useApp();
  return (
    <ul className="space-y-3">
      {PROGRAMS.map((p, i) => (
        <li key={p.id}>
          <Card className="flex items-center gap-4">
            <span className={cn('flex size-14 shrink-0 items-center justify-center rounded-lg', TONE_CLASS[p.tone])}>
              <Icon name={p.icon} size={28} fill />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate font-display text-[17px] font-bold text-ink">{p.name}</p>
                {p.isPro && !s.isPro ? <ProTag /> : null}
              </div>
              <p className="text-sm text-ink-3">
                {p.weeks} weeks · {p.perWeek}x a week · {p.minutes} min
              </p>
              {i === 0 ? (
                <p className="mt-1 text-sm font-semibold text-ok">
                  <Icon name="check_circle" size={16} fill className="me-1 align-[-3px]" />
                  Your plan · week 2 of 4
                </p>
              ) : (
                <p className="mt-1 text-sm text-ink-3">{p.members.toLocaleString()} people training</p>
              )}
            </div>
          </Card>
        </li>
      ))}
      <li>
        <button type="button" className="flex min-h-16 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line font-semibold text-ink-2 hover:border-line-strong">
          <Icon name="add" /> Build your own plan
        </button>
      </li>
    </ul>
  );
}

const EQUIP: Array<Equipment | 'All'> = ['All', 'None', 'Dumbbells', 'Gym', 'Bands'];

function Library() {
  const { push } = useApp();
  const [q, setQ] = useState('');
  const [eq, setEq] = useState<Equipment | 'All'>('All');
  const list = EXERCISES.filter((e) => e.published && (eq === 'All' || e.equipment === eq) && e.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <label className="flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-4 focus-within:border-brand">
        <Icon name="search" className="text-ink-3" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search 500+ moves" aria-label="Search exercises" className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3" />
      </label>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {EQUIP.map((e) => (
          <Chip key={e} label={e === 'None' ? 'No equipment' : e} selected={eq === e} onClick={() => setEq(e)} />
        ))}
      </div>
      {list.length ? (
        <ul className="space-y-2">
          {list.map((e) => (
            <ExerciseRow key={e.id} e={e} onOpen={() => push({ name: 'exercise', id: e.id })} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-sunken text-ink-3">
            <Icon name="search_off" size={28} />
          </span>
          <p className="mt-3 font-semibold text-ink">No moves match</p>
          <p className="text-sm text-ink-3">Try another word or clear the filter.</p>
          <button type="button" className="mt-3 h-12 rounded-full px-4 font-semibold text-link" onClick={() => (setQ(''), setEq('All'))}>
            Clear search
          </button>
        </div>
      )}
    </>
  );
}

export function TrainScreen() {
  const [view, setView] = useState<View>('body');
  return (
    <TabScreen title="Train" actions={<Pill tone="move" icon="fitness_center">2 of 3 this week</Pill>}>
      <Segmented
        label="Train view"
        value={view}
        onChange={setView}
        options={[
          { value: 'body', label: 'Body' },
          { value: 'programs', label: 'Programs' },
          { value: 'library', label: 'Library' },
        ]}
      />
      {view === 'body' ? <BodyExplorer /> : view === 'programs' ? <Programs /> : <Library />}
    </TabScreen>
  );
}
