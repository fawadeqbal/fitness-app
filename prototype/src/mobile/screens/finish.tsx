import { useState } from 'react';

import { exerciseById, TODAY_WORKOUT } from '../../data/exercises';
import type { MuscleId } from '../../data/muscles';
import { GhostButton, PrimaryButton } from '../../ui/button';
import { Icon } from '../../ui/icon';
import { Meter } from '../../ui/ring';
import { Sheet } from '../../ui/sheet';
import { useToast } from '../../ui/toast';
import { BodyMap } from '../body/body-map';
import { StatusBar } from '../shell';
import { useApp, xpNeeded } from '../store';
import { WORKOUT_XP } from './player';

const CONFETTI_COLOURS = ['var(--c-move)', 'var(--c-eat)', 'var(--c-drink)', 'var(--c-xp)', 'var(--c-brand)'];

/** One short burst. Skipped by the reduced-motion rule in styles.css. */
export function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden" aria-hidden>
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-2 rounded-[2px]"
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
            ['--dx' as string]: `${((i * 53) % 120) - 60}px`,
            animation: `confetti ${1000 + ((i * 97) % 700)}ms ${(i % 6) * 60}ms cubic-bezier(0.2, 0, 0, 1) both`,
          }}
        />
      ))}
    </div>
  );
}

export function FinishScreen() {
  const { s, set } = useApp();
  const toast = useToast();
  const [share, setShare] = useState(false);
  const trained = [...new Set(TODAY_WORKOUT.items.flatMap((i) => exerciseById(i.exerciseId).primary))] as MuscleId[];
  const stats = [
    { label: 'Time', value: '31:04' },
    { label: 'Sets', value: '13' },
    { label: 'Volume', value: '1,840 kg' },
  ];
  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-canvas">
      <StatusBar />
      <Confetti />
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-4 text-center">
        <span className="mx-auto mt-4 flex size-24 animate-pop items-center justify-center rounded-full text-on-xp" style={{ background: 'var(--grad-xp)' }}>
          <Icon name="emoji_events" size={52} fill />
        </span>
        <h1 className="mt-4 text-[32px] leading-tight text-ink">Workout complete!</h1>
        <p className="mt-1 text-ink-2">That's {s.weekDone} of 3 this week. Your streak is safe.</p>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {stats.map((st) => (
            <div key={st.label} className="rounded-lg bg-surface p-3 shadow-card">
              <p className="tabular text-xl font-bold text-ink">{st.value}</p>
              <p className="text-xs text-ink-3">{st.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-lg bg-surface p-4 text-start shadow-card">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-ink">
              +{WORKOUT_XP} XP <span className="font-normal text-ink-3">· Level {s.level}</span>
            </p>
            <p className="tabular text-sm text-ink-3">
              {s.xp} / {xpNeeded(s.level)}
            </p>
          </div>
          <div className="mt-2">
            <Meter value={s.xp / xpNeeded(s.level)} color="var(--c-xp)" height={10} label="Progress to next level" />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 rounded-lg bg-xp-soft p-4 text-start">
          <span className="flex size-12 animate-pop items-center justify-center rounded-full bg-xp text-on-xp">
            <Icon name="emoji_events" size={26} fill />
          </span>
          <div>
            <p className="font-semibold text-on-xp-soft">New personal record</p>
            <p className="text-sm text-on-xp-soft">Goblet squat, 14 kg × 10. Up 2 kg from last week.</p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-lg bg-surface p-3 text-start shadow-card">
          <BodyMap side="front" mode={{ kind: 'demo', primary: trained, secondary: [] }} height={120} />
          <BodyMap side="back" mode={{ kind: 'demo', primary: trained, secondary: [] }} height={120} />
          <div className="min-w-0 flex-1 ps-1">
            <p className="font-semibold text-ink">Muscles worked</p>
            <p className="text-sm text-ink-3">Quads, glutes, chest, lats and core. Your heat map is updated.</p>
          </div>
        </div>
      </div>
      <div className="space-y-2 px-5 pt-2 pb-6">
        <PrimaryButton label="Done" onClick={() => set({ stack: [], tab: 'today' })} />
        <GhostButton label="Make a share card" icon="ios_share" expand onClick={() => setShare(true)} />
      </div>
      <Sheet open={share} onClose={() => setShare(false)} title="Share card">
        <div className="mx-auto aspect-[4/5] max-w-[260px] overflow-hidden rounded-xl p-5 text-start text-white" style={{ background: 'linear-gradient(160deg, #593ec7, #1d183e 60%, #391107)' }}>
          <p className="text-sm font-semibold opacity-80">Pulse · Week 2</p>
          <p className="mt-2 font-display text-3xl leading-tight font-extrabold">New PR!</p>
          <p className="mt-1 text-lg">Goblet squat 14 kg × 10</p>
          <div className="mt-6 flex items-center gap-2 text-sm">
            <Icon name="local_fire_department" fill /> {s.streakWeeks}-week streak
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Icon name="timer" /> 31 min · 1,840 kg lifted
          </div>
        </div>
        <div className="mt-4">
          <PrimaryButton
            label="Share"
            icon="ios_share"
            onClick={() => {
              setShare(false);
              toast({ text: 'Share sheet opens here on a real phone', icon: 'ios_share' });
            }}
          />
        </div>
      </Sheet>
    </div>
  );
}
