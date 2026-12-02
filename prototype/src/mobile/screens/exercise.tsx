import { useState } from 'react';

import { exerciseById, TODAY_WORKOUT } from '../../data/exercises';
import { MUSCLES } from '../../data/muscles';
import { PrimaryButton } from '../../ui/button';
import { Card } from '../../ui/card';
import { Pill } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { BodyMap } from '../body/body-map';
import { PushedScreen } from '../shell';
import { useApp } from '../store';

/** Stand-in for the 3D demo: the body with the working muscles glowing, plus tempo and breathing cues. */
export function DemoStage({ id, height = 220 }: { id: string; height?: number }) {
  const e = exerciseById(id);
  const [side, setSide] = useState<'front' | 'back'>(e.primary.some((m) => MUSCLES[m].side === 'back') ? 'back' : 'front');
  return (
    <div className="force-dark relative overflow-hidden rounded-xl bg-sunken">
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-move/20 to-transparent" aria-hidden />
      <div className="relative py-4" style={{ animation: 'demo-squat 2.4s ease-in-out infinite' }}>
        <BodyMap side={side} mode={{ kind: 'demo', primary: e.primary, secondary: e.secondary }} height={height} pulse />
      </div>
      <span className="absolute start-3 top-3 inline-flex h-8 items-center gap-1 rounded-full bg-black/40 px-3 text-xs font-semibold text-white backdrop-blur">
        <Icon name="view_in_ar" size={16} /> 3D demo
      </span>
      <button
        type="button"
        onClick={() => setSide(side === 'front' ? 'back' : 'front')}
        className="absolute end-3 top-3 inline-flex h-10 items-center gap-1 rounded-full bg-black/40 px-3 text-sm font-semibold text-white backdrop-blur"
      >
        <Icon name="360" size={18} /> Rotate
      </button>
      <span className="absolute start-3 bottom-3 inline-flex h-8 items-center gap-1 rounded-full bg-black/40 px-3 text-xs font-semibold text-white backdrop-blur">
        <Icon name="air" size={16} /> Down 3s, breathe in · Up 1s, breathe out
      </span>
    </div>
  );
}

export function ExerciseScreen({ id }: { id: string }) {
  const { pop } = useApp();
  const toast = useToast();
  const e = exerciseById(id);
  return (
    <PushedScreen
      title={e.name}
      footer={
        <PrimaryButton
          label="Add to Saturday's workout"
          icon="add"
          onClick={() => {
            pop();
            toast({ text: `${e.name} added to Saturday`, icon: 'check_circle', undo: () => undefined });
          }}
        />
      }
    >
      <DemoStage id={id} />
      <div className="mt-4 flex flex-wrap gap-2">
        {e.primary.map((m) => (
          <Pill key={m} tone="move" icon="target">
            {MUSCLES[m].name}
          </Pill>
        ))}
        {e.secondary.map((m) => (
          <Pill key={m}>{MUSCLES[m].name}</Pill>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-3">
        {e.equipment === 'None' ? 'No equipment' : e.equipment} · {e.level} · glowing = main muscles
      </p>
      <h2 className="mt-6 mb-3 text-lg text-ink">How to do it</h2>
      <ol className="space-y-3">
        {e.steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="tabular flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-on-brand-soft">{i + 1}</span>
            <span className="pt-1 text-[15px] text-ink">{step}</span>
          </li>
        ))}
      </ol>
      <Card className="mt-5 flex gap-3 bg-brand-soft">
        <Icon name="tips_and_updates" fill className="text-on-brand-soft" />
        <p className="text-[15px] text-on-brand-soft">{e.tip}</p>
      </Card>
    </PushedScreen>
  );
}

/** Today's workout, before starting: the moves, sets and reps. */
export function WorkoutPreview() {
  const { push } = useApp();
  return (
    <PushedScreen title={TODAY_WORKOUT.name} footer={<PrimaryButton label="Start workout" icon="play_arrow" onClick={() => push({ name: 'player' })} />}>
      <p className="text-ink-2">
        {TODAY_WORKOUT.program} · {TODAY_WORKOUT.minutes} min · includes a 4-minute warm-up
      </p>
      <ol className="mt-4 space-y-2">
        {TODAY_WORKOUT.items.map((it, i) => {
          const e = exerciseById(it.exerciseId);
          return (
            <li key={it.exerciseId}>
              <button type="button" onClick={() => push({ name: 'exercise', id: e.id })} className="flex w-full items-center gap-3 rounded-lg bg-surface p-3 text-start shadow-card">
                <span className="tabular flex size-9 shrink-0 items-center justify-center rounded-full bg-sunken font-bold text-ink-2">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{e.name}</span>
                  <span className="tabular block text-sm text-ink-3">
                    {it.sets} sets × {it.reps} {e.id === 'plank' ? 'sec' : 'reps'}
                    {it.weightKg ? ` · ${it.weightKg} kg` : ''}
                  </span>
                </span>
                <Icon name="info" className="text-ink-3" />
              </button>
            </li>
          );
        })}
      </ol>
    </PushedScreen>
  );
}
