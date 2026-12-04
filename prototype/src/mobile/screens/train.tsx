import { useState } from 'react';

import { exercisesFor, PROGRAMS } from '../../data/exercises';
import { MUSCLES, WEEK_HEAT, type MuscleId } from '../../data/muscles';
import { Card, ProTag } from '../../ui/card';
import { cn } from '../../ui/cn';
import { Chip, Pill, Segmented, TONE_CLASS } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { Sheet } from '../../ui/sheet';
import { HeatLegend } from '../body/body-map';
import { TabScreen } from '../shell';
import { useApp } from '../store';
import { ExerciseRow, Library } from './library';
import { Body3D } from '../../body3d/body-3d';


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
            <Body3D side={side} mode={heat ? { kind: 'heat', levels: WEEK_HEAT } : { kind: 'select', selected: muscle ? [muscle] : [] }} onTap={setMuscle} height={340} />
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

export function TrainScreen() {
  const { s, set } = useApp();
  const view = s.trainView;
  const setView = (trainView: typeof view) => set({ trainView });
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
