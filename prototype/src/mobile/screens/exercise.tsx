import { useState } from 'react';

import { exerciseById, TODAY_WORKOUT, variationsOf, type Exercise } from '../../data/exercises';
import { LEVELS, PATTERNS, PLACES, TYPES } from '../../data/library/taxonomy';
import { MUSCLES } from '../../data/muscles';
import { PrimaryButton } from '../../ui/button';
import { Card } from '../../ui/card';
import { Pill } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { BodyMap } from '../body/body-map';
import { PushedScreen } from '../shell';
import { useApp } from '../store';
import { kitLabel } from './library';

const GUIDE_3D_URL = 'https://claude.ai/artifact/DDzq3G6RSXgDV2RxBCbzmw';

/**
 * The 3D stage. Every exercise names a clip; one shared body plays it. The free anatomy body has
 * clips for a few moves now; the Pro rigged body adds the rest. Either body is downloaded once
 * and kept on the phone. Here the body map stands in for the renderer.
 */
export function DemoStage({ id, height = 220 }: { id: string; height?: number }) {
  const { s } = useApp();
  const e = exerciseById(id);
  const [side, setSide] = useState<'front' | 'back'>(e.primary.some((m) => MUSCLES[m].side === 'back') ? 'back' : 'front');
  const has3d = e.model === 'free' || (e.model === 'pro' && s.bodyModel === 'pro');
  return (
    <div className="force-dark relative overflow-hidden rounded-xl bg-sunken">
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-move/20 to-transparent" aria-hidden />
      <div className="relative py-4" style={has3d ? { animation: 'demo-squat 2.4s ease-in-out infinite' } : undefined}>
        <BodyMap side={side} mode={{ kind: 'demo', primary: e.primary, secondary: e.secondary }} height={height} pulse />
      </div>
      <span className="absolute start-3 top-3 inline-flex h-8 items-center gap-1 rounded-full bg-black/40 px-3 text-xs font-semibold text-white backdrop-blur">
        <Icon name={has3d ? 'view_in_ar' : 'accessibility_new'} size={16} /> {has3d ? (s.bodyModel === 'pro' ? '3D · Pro body' : '3D · Free body') : 'Body map'}
      </span>
      <button
        type="button"
        onClick={() => setSide(side === 'front' ? 'back' : 'front')}
        className="absolute end-3 top-3 inline-flex h-10 items-center gap-1 rounded-full bg-black/40 px-3 text-sm font-semibold text-white backdrop-blur"
      >
        <Icon name="360" size={18} /> Rotate
      </button>
      <span className="absolute start-3 bottom-3 inline-flex h-8 items-center gap-1 rounded-full bg-black/40 px-3 text-xs font-semibold text-white backdrop-blur">
        <Icon name="air" size={16} /> {e.measure === 'time' ? 'Hold and breathe slowly' : e.measure === 'distance' ? 'Steady pace, steady breath' : 'Down 3s, breathe in · Up 1s, breathe out'}
      </span>
    </div>
  );
}

function Guide3dNote({ e }: { e: Exercise }) {
  const { s } = useApp();
  if (e.model === 'free') {
    return (
      <a href={GUIDE_3D_URL} target="_blank" rel="noreferrer" className="mt-3 flex min-h-12 items-center gap-3 rounded-lg bg-brand-soft p-3 text-on-brand-soft">
        <Icon name="view_in_ar" fill />
        <span className="min-w-0 flex-1 text-sm">
          <strong className="block">Open the full 3D guide</strong>
          Step by step, camera angles, mistakes shown on the body
        </span>
        <Icon name="open_in_new" size={20} />
      </a>
    );
  }
  return (
    <p className="mt-3 flex gap-2 text-sm text-ink-3">
      <Icon name="info" size={18} />
      {e.model === 'pro'
        ? s.bodyModel === 'pro'
          ? 'Animated by the Pro muscle body.'
          : 'Body map for now. The Pro muscle body adds a 3D animation for this move.'
        : 'Shown on the body map; this move does not need a 3D animation.'}
    </p>
  );
}

const LEVEL_WORD = (from: Exercise, to: Exercise) => {
  const d = LEVELS.indexOf(to.level) - LEVELS.indexOf(from.level);
  return d < 0 ? 'Easier' : d > 0 ? 'Harder' : 'Same level';
};

export function ExerciseScreen({ id }: { id: string }) {
  const { pop, push } = useApp();
  const toast = useToast();
  const e = exerciseById(id);
  const others = variationsOf(e);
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
      <Guide3dNote e={e} />
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill tone={TYPES[e.type].tone} icon={TYPES[e.type].icon}>
          {TYPES[e.type].name}
        </Pill>
        <Pill>{PATTERNS[e.pattern].name}</Pill>
        <Pill>{e.level}</Pill>
        <Pill icon={e.measure === 'reps' ? 'repeat' : e.measure === 'time' ? 'timer' : 'straighten'}>{e.measure === 'reps' ? 'Reps' : e.measure === 'time' ? 'Timed' : 'Distance'}</Pill>
      </div>
      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-[15px]">
        <dt className="text-ink-3">You need</dt>
        <dd className="text-ink">{kitLabel(e)}</dd>
        <dt className="text-ink-3">Where</dt>
        <dd className="text-ink">{e.places.map((p) => PLACES[p].name).join(', ')}</dd>
        <dt className="text-ink-3">Main muscles</dt>
        <dd className="font-semibold text-ink">{e.primary.map((m) => MUSCLES[m].name).join(', ')}</dd>
        {e.secondary.length ? (
          <>
            <dt className="text-ink-3">Helpers</dt>
            <dd className="text-ink-2">{e.secondary.map((m) => MUSCLES[m].name).join(', ')}</dd>
          </>
        ) : null}
      </dl>
      <h2 className="mt-6 mb-3 text-lg text-ink">How to do it</h2>
      <ol className="space-y-3">
        {e.steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="tabular flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-on-brand-soft">{i + 1}</span>
            <span className="pt-1 text-[15px] text-ink">{step}</span>
          </li>
        ))}
      </ol>
      {e.mistakes.length ? (
        <>
          <h2 className="mt-6 mb-3 text-lg text-ink">Common mistakes</h2>
          <ul className="space-y-2">
            {e.mistakes.map((m) => (
              <li key={m.n} className="rounded-lg bg-surface p-3 shadow-card">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <Icon name="error" size={18} className="text-warn" /> {m.n}
                </p>
                <p className="mt-1 text-[15px] text-ink-2">
                  <strong className="text-ink">Fix: </strong>
                  {m.fix}
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <Card className="mt-5 flex gap-3 bg-brand-soft">
        <Icon name="tips_and_updates" fill className="text-on-brand-soft" />
        <p className="text-[15px] text-on-brand-soft">{e.tip}</p>
      </Card>
      {others.length ? (
        <>
          <h2 className="mt-6 mb-3 text-lg text-ink">Other ways to do it</h2>
          <ul className="space-y-2">
            {others.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => push({ name: 'exercise', id: x.id })} className="flex min-h-14 w-full items-center gap-3 rounded-lg bg-surface p-3 text-start shadow-card hover:bg-raised">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{x.name}</span>
                    <span className="block text-sm text-ink-3">
                      {LEVEL_WORD(e, x)} · {kitLabel(x)}
                    </span>
                  </span>
                  <Icon name="chevron_right" className="text-ink-3" />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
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
                    {it.sets} sets × {it.reps} {e.measure === 'time' ? 'sec' : 'reps'}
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
