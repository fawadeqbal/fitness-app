import { useEffect, useState } from 'react';

import { exercisesFor, exerciseById, TODAY_WORKOUT } from '../../data/exercises';
import { GhostButton, IconButton, PrimaryButton } from '../../ui/button';
import { cn } from '../../ui/cn';
import { Icon } from '../../ui/icon';
import { Ring } from '../../ui/ring';
import { Dialog, Sheet } from '../../ui/sheet';
import { useToast } from '../../ui/toast';
import { BodyMap } from '../body/body-map';
import { StatusBar } from '../shell';
import { addXp, useApp } from '../store';

const STARTER = [
  { exerciseId: 'bodyweight-squat', sets: 1, reps: 10, weightKg: 0 },
  { exerciseId: 'push-up', sets: 1, reps: 6, weightKg: 0 },
  { exerciseId: 'glute-bridge', sets: 1, reps: 12, weightKg: 0 },
  { exerciseId: 'plank', sets: 1, reps: 20, weightKg: 0 },
];

const REST_S = 45;
const WEIGHT_STEP_KG = 2;
export const WORKOUT_XP = 120;

/** A big number with 64dp minus and plus buttons in the thumb zone. */
function Stepper({ label, value, unit, onChange, step = 1 }: { label: string; value: number; unit: string; onChange: (n: number) => void; step?: number }) {
  return (
    <div className="flex-1 rounded-xl bg-surface p-3 text-center">
      <p className="text-sm font-medium text-ink-3">{label}</p>
      <p className="tabular my-1 font-sans text-[40px] leading-[44px] font-bold text-ink" aria-live="polite">
        {value}
        <span className="ms-1 text-base font-semibold text-ink-3">{unit}</span>
      </p>
      <div className="flex justify-center gap-2">
        <IconButton icon="remove" label={`Less ${label.toLowerCase()}`} size={64} onClick={() => onChange(Math.max(0, value - step))} />
        <IconButton icon="add" label={`More ${label.toLowerCase()}`} size={64} onClick={() => onChange(value + step)} />
      </div>
    </div>
  );
}

/** Guided workout player: work, log, rest, repeat. A small state machine (work → rest → work … → finish). */
export function PlayerScreen({ starter = false }: { starter?: boolean }) {
  const { set, pop } = useApp();
  const toast = useToast();
  const [plan, setPlan] = useState(starter ? STARTER : TODAY_WORKOUT.items);
  const [ex, setEx] = useState(0);
  const [setNo, setSetNo] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest'>('work');
  const [restLeft, setRestLeft] = useState(REST_S);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);
  const item = plan[ex] ?? plan[0]!;
  const e = exerciseById(item.exerciseId);
  const [reps, setReps] = useState(item.reps);
  const [kg, setKg] = useState(item.weightKg);
  const isTimed = e.id === 'plank';
  const totalSets = plan.reduce((a, b) => a + b.sets, 0);
  const doneSets = plan.slice(0, ex).reduce((a, b) => a + b.sets, 0) + setNo - 1;

  useEffect(() => {
    if (phase !== 'rest') return;
    if (restLeft <= 0) {
      setPhase('work');
      return;
    }
    const t = window.setTimeout(() => setRestLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [phase, restLeft]);

  const goTo = (nextEx: number) => {
    const nextItem = plan[nextEx];
    if (!nextItem) return;
    setEx(nextEx);
    setSetNo(1);
    setReps(nextItem.reps);
    setKg(nextItem.weightKg);
  };

  const finish = () => {
    set((s) => ({ workoutDone: true, weekDone: s.weekDone + 1, ...addXp(s, WORKOUT_XP), stack: [...s.stack.slice(0, -1), { name: 'finish' }] }));
  };

  const logSet = () => {
    if (kg > item.weightKg && item.weightKg > 0) toast({ text: `New personal record: ${e.name}, ${kg} kg!`, icon: 'emoji_events' });
    if (setNo < item.sets) setSetNo(setNo + 1);
    else if (ex < plan.length - 1) goTo(ex + 1);
    else return finish();
    setRestLeft(REST_S);
    setPhase('rest');
  };

  const next = plan[ex + (setNo < item.sets ? 0 : 1)];

  return (
    <div className="force-dark absolute inset-0 z-50 flex animate-fade flex-col bg-canvas text-ink">
      <StatusBar />
      <div className="flex items-center gap-2 px-3">
        <IconButton icon="close" label="End workout" onClick={() => setConfirmEnd(true)} />
        <div className="flex flex-1 gap-1" aria-label={`${doneSets} of ${totalSets} sets done`} role="img">
          {Array.from({ length: totalSets }, (_, i) => (
            <span key={i} className={cn('h-1.5 flex-1 rounded-full', i < doneSets ? 'bg-move' : 'bg-raised')} />
          ))}
        </div>
        <IconButton icon="volume_up" label="Voice coaching on" />
      </div>

      {phase === 'rest' ? (
        <div className="flex flex-1 animate-fade flex-col items-center justify-center px-6 text-center">
          <p className="text-lg font-semibold text-ink-2">Rest</p>
          <Ring value={restLeft / REST_S} size={220} stroke={12} color="var(--c-drink)" label={`${restLeft} seconds of rest left`}>
            <span className="tabular text-[64px] leading-[68px] font-bold">{restLeft}</span>
            <span className="text-sm text-ink-3">seconds</span>
          </Ring>
          {next ? (
            <p className="mt-6 text-ink-2">
              Up next: <strong className="text-ink">{exerciseById(next.exerciseId).name}</strong>
            </p>
          ) : null}
          <div className="mt-8 flex w-full gap-3">
            <GhostButton label="+15 s" size="lg" expand onClick={() => setRestLeft((n) => n + 15)} />
            <GhostButton label="Skip rest" size="lg" expand onClick={() => setPhase('work')} />
          </div>
        </div>
      ) : (
        <div key={`${ex}-${setNo}`} className="no-scrollbar flex min-h-0 flex-1 animate-rise flex-col overflow-y-auto px-5">
          <div className="relative mt-2 rounded-xl bg-surface">
            <BodyMap side={e.primary.includes('glutes') || e.primary.includes('lats') ? 'back' : 'front'} mode={{ kind: "demo", primary: e.primary, secondary: e.secondary }} height={190} pulse />
            <button type="button" onClick={() => setSwapOpen(true)} className="absolute end-2 top-2 inline-flex h-12 items-center gap-1 rounded-full bg-raised px-4 text-sm font-semibold">
              <Icon name="swap_horiz" size={20} /> Swap
            </button>
          </div>
          <p className="mt-4 text-sm font-semibold text-move">
            Set {setNo} of {item.sets}
          </p>
          <h1 className="text-[28px] leading-tight">{e.name}</h1>
          <p className="mt-1 text-sm text-ink-3">
            Last time: {item.sets} × {item.reps}
            {item.weightKg ? ` @ ${item.weightKg} kg` : ''} · {e.tip}
          </p>
          <div className="mt-4 flex gap-3">
            <Stepper label={isTimed ? 'Seconds' : 'Reps'} value={reps} unit={isTimed ? 's' : ''} onChange={setReps} step={isTimed ? 5 : 1} />
            {item.weightKg ? <Stepper label="Weight" value={kg} unit="kg" onChange={setKg} step={WEIGHT_STEP_KG} /> : null}
          </div>
          <div className="flex-1" />
        </div>
      )}

      {phase === 'work' ? (
        <div className="px-5 pt-3 pb-6">
          <PrimaryButton size="xl" tone="move" label={doneSets + 1 === totalSets ? 'Log last set and finish' : 'Log set'} icon="check" onClick={logSet} />
        </div>
      ) : null}

      <Sheet open={swapOpen} onClose={() => setSwapOpen(false)} title="Swap this move">
        <p className="mb-3 text-sm text-ink-3">Same muscles, different move. Your plan keeps the swap for today only.</p>
        <ul className="space-y-2">
          {exercisesFor(e.primary[0] ?? 'quads')
            .filter((x) => x.type === e.type)
            .filter((x) => x.id !== e.id)
            .slice(0, 4)
            .map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPlan(plan.map((p, i) => (i === ex ? { ...p, exerciseId: x.id, weightKg: x.equipment === 'None' ? 0 : p.weightKg } : p)));
                    setKg(x.equipment === 'None' ? 0 : item.weightKg);
                    setSwapOpen(false);
                    toast({ text: `Swapped to ${x.name}`, icon: 'swap_horiz' });
                  }}
                  className="flex min-h-14 w-full items-center gap-3 rounded-lg bg-sunken px-4 text-start"
                >
                  <span className="min-w-0 flex-1 font-semibold">{x.name}</span>
                  <span className="text-sm text-ink-3">{x.equipment === 'None' ? 'No equipment' : x.equipment}</span>
                </button>
              </li>
            ))}
        </ul>
      </Sheet>

      <Dialog
        inline
        open={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        title="End this workout?"
        actions={
          <>
            <GhostButton label="Keep going" onClick={() => setConfirmEnd(false)} />
            <GhostButton
              label="Save and end"
              onClick={() => {
                setConfirmEnd(false);
                if (doneSets > 0) finish();
                else pop();
              }}
            />
          </>
        }
      >
        {doneSets > 0 ? `You've done ${doneSets} sets. We'll save them, and every set counts toward your week.` : "No sets logged yet. That's okay, you can start again any time today."}
      </Dialog>
    </div>
  );
}
