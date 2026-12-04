import { useEffect, useState, type ReactNode } from 'react';

import type { MuscleId } from '../../data/muscles';
import { MUSCLES } from '../../data/muscles';
import { cn } from '../../ui/cn';
import { Chip, Segmented } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { CoachMark } from '../coach-mark';
import { Body3D } from '../../body3d/body-3d';

export interface Answers {
  goal: string;
  ageYears: number;
  heightCm: number;
  weightKg: number;
  sex: string;
  level: string;
  place: string;
  equipment: string[];
  days: string[];
  minutes: number;
  focus: MuscleId[];
  avoid: MuscleId[];
  diet: string;
  fasting: boolean;
  devices: string[];
}

export const START_ANSWERS: Answers = {
  goal: '',
  ageYears: 24,
  heightCm: 175,
  weightKg: 78,
  sex: 'Male',
  level: 'New to this',
  place: 'Home',
  equipment: ['Dumbbells'],
  days: ['Mon', 'Wed', 'Fri'],
  minutes: 30,
  focus: ['chest'],
  avoid: [],
  diet: 'Halal',
  fasting: false,
  devices: [],
};

type StepProps = { a: Answers; set: (p: Partial<Answers>) => void };

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function Welcome() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <CoachMark size={120} />
      <h1 className="mt-8 text-[32px] leading-tight text-ink">Hi, I'm Max.</h1>
      <p className="mt-3 max-w-xs text-lg text-ink-2">Your coach. Let's build a plan that fits your life. It takes about 2 minutes.</p>
    </div>
  );
}

const GOALS = [
  { label: 'Lose fat', icon: 'local_fire_department', note: 'Steady, safe weight loss' },
  { label: 'Build muscle', icon: 'fitness_center', note: 'Get stronger, look fitter' },
  { label: 'Get fit', icon: 'directions_run', note: 'More energy and stamina' },
  { label: 'Feel better', icon: 'self_improvement', note: 'Move more, stress less' },
  { label: 'Train for an event', icon: 'emoji_events', note: 'A 5K, a hike, a wedding' },
];

export function Goal({ a, set }: StepProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {GOALS.map((g, i) => {
        const on = a.goal === g.label;
        return (
          <button
            key={g.label}
            type="button"
            aria-pressed={on}
            onClick={() => set({ goal: g.label })}
            className={cn(
              'flex flex-col items-start justify-between gap-3 rounded-lg border-2 p-4 text-start transition-[border-color,background-color,transform] duration-150 active:scale-[0.98]',
              i === GOALS.length - 1 ? 'col-span-2 min-h-24' : 'min-h-36',
              on ? 'border-brand bg-brand-soft' : 'border-line-soft bg-surface hover:border-line',
            )}
          >
            <span className={cn('flex size-11 items-center justify-center rounded-full', on ? 'bg-brand text-on-brand' : 'bg-sunken text-ink-2')}>
              <Icon name={g.icon} size={24} fill />
            </span>
            <span>
              <span className="block font-display text-[17px] font-bold text-ink">{g.label}</span>
              <span className="block text-[13px] text-ink-3">{g.note}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Slider({ label, value, unit, min, max, onChange }: { label: string; value: number; unit: string; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-ink-2">{label}</span>
        <span className="tabular font-display text-2xl font-extrabold text-ink">
          {value}
          <span className="ms-1 text-sm font-semibold text-ink-3">{unit}</span>
        </span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 h-12 w-full accent-[var(--c-brand)]" />
    </label>
  );
}

export function AboutYou({ a, set }: StepProps) {
  return (
    <div className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4">
      <div className="flex justify-center" aria-hidden>
        <Body3D mode={{ kind: 'demo', primary: [], secondary: [] }} shape={{ heightCm: a.heightCm, weightKg: a.weightKg }} height={260} />
      </div>
      <div className="space-y-3">
        <Slider label="Age" value={a.ageYears} unit="yrs" min={14} max={80} onChange={(ageYears) => set({ ageYears })} />
        <Slider label="Height" value={a.heightCm} unit="cm" min={140} max={210} onChange={(heightCm) => set({ heightCm })} />
        <Slider label="Weight" value={a.weightKg} unit="kg" min={40} max={160} onChange={(weightKg) => set({ weightKg })} />
        <div>
          <p className="mb-2 text-sm font-medium text-ink-2">Sex (optional, helps with calorie targets)</p>
          <div className="flex flex-wrap gap-2">
            {['Male', 'Female', 'Prefer not to say'].map((x) => (
              <Chip key={x} label={x} selected={a.sex === x} onClick={() => set({ sex: x })} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Experience({ a, set }: StepProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 font-semibold text-ink">How much have you trained?</p>
        <Segmented label="Experience" value={a.level} onChange={(level) => set({ level })} options={['New to this', 'Some', 'Regular'].map((v) => ({ value: v, label: v }))} />
      </div>
      <div>
        <p className="mb-2 font-semibold text-ink">Where will you train?</p>
        <Segmented label="Place" value={a.place} onChange={(place) => set({ place })} options={['Home', 'Gym', 'Both'].map((v) => ({ value: v, label: v }))} />
      </div>
      <div>
        <p className="mb-2 font-semibold text-ink">What do you have?</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            ['Nothing', 'accessibility_new'],
            ['Dumbbells', 'fitness_center'],
            ['Bands', 'cable'],
            ['Pull-up bar', 'horizontal_rule'],
            ['Bench', 'chair'],
            ['Full gym', 'store'],
          ].map(([label = '', icon = '']) => {
            const on = a.equipment.includes(label);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() => set({ equipment: toggle(a.equipment, label) })}
                className={cn('flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border-2 p-2 text-[13px] font-semibold', on ? 'border-brand bg-brand-soft text-on-brand-soft' : 'border-line-soft bg-surface text-ink-2')}
              >
                <Icon name={icon} size={28} />
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Schedule({ a, set }: StepProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-3 font-semibold text-ink">Which days work for you?</p>
        <div className="grid grid-cols-7 gap-1.5">
          {DAYS.map((d) => {
            const on = a.days.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={d}
                onClick={() => set({ days: toggle(a.days, d) })}
                className={cn('flex h-20 flex-col items-center justify-center gap-1 rounded-md border-2 text-xs font-semibold', on ? 'border-brand bg-brand text-on-brand' : 'border-line-soft bg-surface text-ink-2')}
              >
                {d.slice(0, 2)}
                <Icon name={on ? 'fitness_center' : 'bedtime'} size={18} />
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-ink-3">
          {a.days.length} days a week. {a.days.length > 5 ? 'Lots! I will add easy days so you recover.' : 'A great pace to build the habit.'}
        </p>
      </div>
      <div>
        <p className="mb-3 font-semibold text-ink">How long per session?</p>
        <div className="flex flex-wrap gap-2">
          {[15, 20, 30, 45, 60].map((m) => (
            <Chip key={m} label={`${m} min`} selected={a.minutes === m} onClick={() => set({ minutes: m })} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Limits({ a, set }: StepProps) {
  const [mark, setMark] = useState<'focus' | 'avoid'>('focus');
  const [side, setSide] = useState<'front' | 'back'>('front');
  const tap = (id: MuscleId) =>
    mark === 'focus' ? set({ focus: toggle(a.focus, id), avoid: a.avoid.filter((x) => x !== id) }) : set({ avoid: toggle(a.avoid, id), focus: a.focus.filter((x) => x !== id) });
  return (
    <div className="space-y-3">
      <Segmented
        label="Mark muscles as"
        value={mark}
        onChange={setMark}
        options={[
          { value: 'focus', label: 'Focus on' },
          { value: 'avoid', label: 'Sore or injured' },
        ]}
      />
      <div className="relative rounded-lg bg-surface py-3">
        <Body3D side={side} mode={{ kind: 'select', selected: a.focus, avoid: a.avoid }} onTap={tap} height={300} />
        <button type="button" onClick={() => setSide(side === 'front' ? 'back' : 'front')} className="absolute end-2 top-2 flex h-12 items-center gap-1 rounded-full bg-sunken px-3 text-sm font-semibold text-ink-2">
          <Icon name="360" size={20} /> {side === 'front' ? 'Back' : 'Front'}
        </button>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {a.focus.map((m) => (
          <span key={m} className="inline-flex h-8 items-center gap-1 rounded-full bg-brand-soft px-3 font-semibold text-on-brand-soft">
            <Icon name="target" size={16} /> {MUSCLES[m].name}
          </span>
        ))}
        {a.avoid.map((m) => (
          <span key={m} className="inline-flex h-8 items-center gap-1 rounded-full bg-warn-soft px-3 font-semibold text-on-warn-soft">
            <Icon name="healing" size={16} /> Go easy: {MUSCLES[m].name}
          </span>
        ))}
        {!a.focus.length && !a.avoid.length ? <span className="text-ink-3">Tap a muscle on the body.</span> : null}
      </div>
    </div>
  );
}

export function Food({ a, set }: StepProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-3 font-semibold text-ink">How do you eat?</p>
        <div className="flex flex-wrap gap-2">
          {['No preference', 'Halal', 'Vegetarian', 'High protein'].map((d) => (
            <Chip key={d} label={d} selected={a.diet === d} onClick={() => set({ diet: d })} />
          ))}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={a.fasting}
        onClick={() => set({ fasting: !a.fasting })}
        className="flex w-full items-center gap-3 rounded-lg border border-line-soft bg-surface p-4 text-start"
      >
        <span className="flex size-11 items-center justify-center rounded-full bg-xp-soft text-on-xp-soft">
          <Icon name="dark_mode" size={24} fill />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">Ramadan and fasting mode</span>
          <span className="block text-sm text-ink-3">Shifts meals, water reminders and workouts to suit fasting hours.</span>
        </span>
        <span className={cn('relative h-8 w-13 shrink-0 rounded-full transition-colors', a.fasting ? 'bg-brand' : 'bg-line')}>
          <span className={cn('absolute top-1 size-6 rounded-full bg-white shadow transition-[inset-inline-start]', a.fasting ? 'start-6' : 'start-1')} />
        </span>
      </button>
    </div>
  );
}

/** Android first: Health Connect is the hub most Android health apps already share to. */
const HUB = { name: 'Health Connect', icon: 'monitor_heart', note: 'Steps, sleep, heart rate and workouts in one place', apps: ['Samsung Health', 'Google Fit', 'Fitbit', 'Mi Fitness', 'Oura', 'Withings'] };
const DIRECT = [
  { name: 'Garmin Connect', icon: 'watch', note: 'Runs, rides, HRV' },
  { name: 'Strava', icon: 'directions_run', note: 'Runs, rides and walks' },
  { name: 'Huawei Health', icon: 'watch', note: 'For Huawei phones and watches' },
];

function DeviceRow({ d, on, onToggle, children }: { d: { name: string; icon: string; note: string }; on: boolean; onToggle: () => void; children?: ReactNode }) {
  return (
    <li className="rounded-lg border border-line-soft bg-surface p-3">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-sunken text-ink-2">
          <Icon name={d.icon} size={22} fill />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{d.name}</span>
          <span className="block text-sm text-ink-3">{d.note}</span>
        </span>
        <button type="button" onClick={onToggle} className={cn('h-11 rounded-full px-4 text-sm font-semibold', on ? 'bg-ok-soft text-on-ok-soft' : 'bg-brand-soft text-on-brand-soft')}>
          {on ? 'Connected' : 'Connect'}
        </button>
      </div>
      {children}
    </li>
  );
}

export function Devices({ a, set }: StepProps) {
  const flip = (name: string) => () => set({ devices: toggle(a.devices, name) });
  return (
    <ul className="space-y-2">
      <DeviceRow d={HUB} on={a.devices.includes(HUB.name)} onToggle={flip(HUB.name)}>
        <p className="mt-3 text-sm text-ink-2">
          <span className="me-1 inline-flex h-6 items-center rounded-full bg-ok-soft px-2 text-xs font-semibold text-on-ok-soft">Recommended</span>
          Also brings in data from apps that share to Health Connect:
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {HUB.apps.map((app) => (
            <span key={app} className="rounded-full bg-sunken px-2.5 py-1 text-xs font-semibold text-ink-2">
              {app}
            </span>
          ))}
        </div>
      </DeviceRow>
      <li className="px-1 pt-2 text-sm font-semibold text-ink-2">Or connect directly</li>
      {DIRECT.map((d) => (
        <DeviceRow key={d.name} d={d} on={a.devices.includes(d.name)} onToggle={flip(d.name)} />
      ))}
      <li className="px-1 pt-2 text-sm text-ink-3">We only read what you allow, and you can disconnect any time in Settings.</li>
    </ul>
  );
}

export function PlanReveal({ a }: { a: Answers }) {
  const [shown, setShown] = useState(0);
  const lines = [
    { icon: 'calendar_month', text: `${a.days.length} workouts a week, ${a.minutes} minutes each (${a.days.join(', ')})` },
    { icon: 'fitness_center', text: `${a.place === 'Gym' ? 'Gym' : 'Home'} plan using ${a.equipment.join(', ').toLowerCase() || 'your body weight'}` },
    { icon: 'target', text: a.focus.length ? `Extra work for ${a.focus.map((m) => MUSCLES[m].name.toLowerCase()).join(' and ')}` : 'Balanced full-body work' },
    { icon: 'healing', text: a.avoid.length ? `Gentle on ${a.avoid.map((m) => MUSCLES[m].name.toLowerCase()).join(', ')}: no heavy loading there` : 'Warm-ups built into every session' },
    { icon: 'restaurant', text: `2,050 kcal and 120 g protein a day${a.diet === 'Halal' ? ', halal foods' : ''}` },
    { icon: 'water_drop', text: '2.5 L of water a day' },
  ];
  useEffect(() => {
    if (shown >= lines.length) return;
    const t = window.setTimeout(() => setShown((n) => n + 1), 400);
    return () => window.clearTimeout(t);
  }, [shown, lines.length]);
  return (
    <div>
      <ul className="space-y-2">
        {lines.slice(0, shown).map((l) => (
          <li key={l.icon} className="flex animate-rise items-center gap-3 rounded-lg bg-surface p-3 shadow-card">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-soft text-on-brand-soft">
              <Icon name={l.icon} size={22} />
            </span>
            <span className="text-[15px] text-ink">{l.text}</span>
          </li>
        ))}
      </ul>
      {shown >= lines.length ? (
        <p className="mt-4 animate-fade rounded-lg bg-brand-soft p-4 text-[15px] text-on-brand-soft">
          <strong>Why this plan:</strong> you're {a.level === 'New to this' ? 'starting out' : 'building on experience'}, so we begin with 3 sets of simple moves and add weight every week you feel good. I'll check in every Sunday.
        </p>
      ) : null}
    </div>
  );
}
