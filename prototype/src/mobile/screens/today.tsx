import { exerciseById, TODAY_WORKOUT } from '../../data/exercises';
import { MUSCLES, type MuscleId } from '../../data/muscles';
import { GOALS, mealTotals } from '../../data/nutrition';
import { GhostButton, PrimaryButton, TextButton } from '../../ui/button';
import { Card, SectionTitle } from '../../ui/card';
import { cn } from '../../ui/cn';
import { Pill } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { ActivityRings, Ring } from '../../ui/ring';
import { useToast } from '../../ui/toast';
import { CoachMark } from '../coach-mark';
import { TabScreen } from '../shell';
import { addXp, useApp } from '../store';
import { Avatar } from '../../ui/avatar';

const MOODS = [
  { icon: 'sentiment_very_dissatisfied', label: 'Rough', reply: "Thanks for being honest. Today's plan is now a 15-minute easy session. Rest counts too." },
  { icon: 'sentiment_dissatisfied', label: 'Low', reply: "Let's keep it light today. I lowered the weights by 10%." },
  { icon: 'sentiment_neutral', label: 'Okay', reply: 'Okay is a fine place to start. A warm-up usually lifts it.' },
  { icon: 'sentiment_satisfied', label: 'Good', reply: "Nice! You're good to go as planned." },
  { icon: 'sentiment_very_satisfied', label: 'Great', reply: "Love it. If the squats feel easy, try one more rep on the last set." },
];

export function useTotals() {
  const { s } = useApp();
  const eaten = mealTotals(s.meals.flatMap((m) => m.items));
  const moveMin = s.workoutDone ? 46 : 18;
  return { eaten, moveMin };
}

export function TodayScreen() {
  const { s, set, push, goTab } = useApp();
  const toast = useToast();
  const { eaten, moveMin } = useTotals();
  const muscles = [...new Set(TODAY_WORKOUT.items.flatMap((i) => exerciseById(i.exerciseId).primary))] as MuscleId[];
  const mood = s.mood !== null ? MOODS[s.mood] : undefined;

  const rings = [
    { key: 'move', label: 'Move', icon: 'directions_run', value: moveMin, goal: GOALS.moveMin, unit: 'min', color: 'var(--c-move)' },
    { key: 'eat', label: 'Eat', icon: 'restaurant', value: eaten.kcal, goal: GOALS.kcal, unit: 'kcal', color: 'var(--c-eat)' },
    { key: 'drink', label: 'Drink', icon: 'water_drop', value: s.waterMl / 1000, goal: GOALS.waterMl / 1000, unit: 'L', color: 'var(--c-drink)' },
  ];

  const moveToTomorrow = () => {
    set({ movedToTomorrow: true });
    toast({ text: 'Moved to tomorrow. Your streak is safe.', icon: 'event', undo: () => set({ movedToTomorrow: false }) });
  };

  return (
    <TabScreen
      subtitle="Thursday, 3 December"
      title={`Good morning, ${s.name}`}
      actions={
        <button type="button" onClick={() => push({ name: 'profile' })} aria-label="Your profile and rewards" className="rounded-full">
          <Avatar name={`${s.name} Khan`} size={44} ring />
        </button>
      }
    >
      <div className="flex flex-wrap gap-2">
        <Pill tone="move" icon="local_fire_department">
          {s.streakWeeks}-week streak
        </Pill>
        <Pill tone="brand" icon="star">
          Level {s.level}
        </Pill>
        {s.ramadan ? (
          <Pill tone="xp" icon="dark_mode">
            Iftar 5:24 PM
          </Pill>
        ) : null}
      </div>

      <Card className="flex items-center gap-5">
        <ActivityRings label={`Move ${moveMin} of 30 minutes, eat ${eaten.kcal} of ${GOALS.kcal} kcal, drink ${s.waterMl / 1000} of 2.5 litres`} rings={rings.map((r) => ({ key: r.key, value: r.value / r.goal, color: r.color }))} size={128} stroke={12} />
        <ul className="min-w-0 flex-1 space-y-2.5">
          {rings.map((r) => (
            <li key={r.key}>
              <button type="button" onClick={() => goTab(r.key === 'move' ? 'train' : 'eat')} className="flex w-full items-center gap-2 text-start">
                <Icon name={r.icon} size={20} fill style={{ color: r.color }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-ink-3">{r.label}</span>
                  <span className="tabular block text-[15px] font-bold text-ink">
                    {r.value.toLocaleString()}
                    <span className="font-medium text-ink-3">
                      {' '}
                      / {r.goal.toLocaleString()} {r.unit}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {s.workoutDone ? (
        <Card className="flex items-center gap-4 border-ok/30">
          <span className="flex size-14 animate-pop items-center justify-center rounded-full bg-ok-soft text-on-ok-soft">
            <Icon name="check" size={32} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold text-ink">Workout done</p>
            <p className="text-sm text-ink-3">Full body B, 31 min. Next: Saturday, mobility.</p>
          </div>
          <TextButton onClick={() => push({ name: 'finish' })}>Recap</TextButton>
        </Card>
      ) : s.movedToTomorrow ? (
        <Card className="flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-full bg-sunken text-ink-2">
            <Icon name="event" size={26} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">Rest day today</p>
            <p className="text-sm text-ink-3">Full body B moved to Friday.</p>
          </div>
          <TextButton onClick={() => set({ movedToTomorrow: false })}>Undo</TextButton>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-lg bg-surface shadow-card">
          <div className="relative px-4 pt-4 pb-3" style={{ background: 'linear-gradient(160deg, var(--c-move-soft), transparent 70%)' }}>
            <p className="text-sm font-semibold text-on-move-soft">Today's workout · Week 2, day 3</p>
            <h2 className="mt-1 text-2xl text-ink">{TODAY_WORKOUT.name}</h2>
            <p className="mt-1 text-sm text-ink-2">
              {TODAY_WORKOUT.minutes} min · {TODAY_WORKOUT.items.length} moves · dumbbells
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {muscles.slice(0, 5).map((m) => (
                <span key={m} className="rounded-full bg-surface/80 px-2.5 py-1 text-xs font-semibold text-ink-2">
                  {MUSCLES[m].name}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-2 p-4 pt-2">
            <PrimaryButton label="Start workout" icon="play_arrow" onClick={() => push({ name: 'player' })} />
            <div className="flex gap-2">
              <GhostButton label="Preview" icon="visibility" expand onClick={() => push({ name: 'workout' })} />
              <GhostButton label="Tomorrow" icon="event" expand onClick={moveToTomorrow} />
            </div>
          </div>
        </div>
      )}

      <Card>
        <div className="flex items-center gap-4">
          <Ring value={0.78} size={64} stroke={7} color="var(--c-ok)" label="Readiness 78 out of 100">
            <span className="tabular text-lg font-bold text-ink">78</span>
          </Ring>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">Readiness: good to train</p>
            <p className="text-sm text-ink-3">Slept 7h 20m · resting HR 61</p>
          </div>
        </div>
        <p className="mt-4 mb-2 text-sm font-semibold text-ink-2">How do you feel today?</p>
        <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="How do you feel today?">
          {MOODS.map((m, i) => (
            <button
              key={m.label}
              type="button"
              role="radio"
              aria-checked={s.mood === i}
              onClick={() => set({ mood: i })}
              className={cn('flex h-16 flex-col items-center justify-center gap-0.5 rounded-md text-xs font-medium transition-colors', s.mood === i ? 'bg-brand-soft text-on-brand-soft' : 'bg-sunken text-ink-3 hover:text-ink')}
            >
              <Icon name={m.icon} size={26} fill={s.mood === i} />
              {m.label}
            </button>
          ))}
        </div>
        {mood ? (
          <p key={s.mood} className="mt-3 flex animate-rise gap-2 text-sm text-ink-2">
            <CoachMark size={24} />
            <span className="min-w-0 flex-1">{mood.reply}</span>
          </p>
        ) : null}
      </Card>

      <section>
        <SectionTitle title="Daily quests" action={<span className="text-sm text-ink-3">Bonus XP</span>} />
        <ul className="space-y-2">
          {s.quests.map((q) => (
            <li key={q.id}>
              <button
                type="button"
                aria-pressed={q.done}
                onClick={() =>
                  set((prev) => ({
                    quests: prev.quests.map((x) => (x.id === q.id ? { ...x, done: !x.done } : x)),
                    ...addXp(prev, q.done ? 0 : q.xp),
                  }))
                }
                className="flex min-h-14 w-full items-center gap-3 rounded-lg bg-surface px-4 py-2 text-start shadow-card"
              >
                <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full border-2', q.done ? 'border-ok bg-ok text-surface' : 'border-line-strong')}>
                  {q.done ? <Icon name="check" size={18} /> : null}
                </span>
                <span className={cn('min-w-0 flex-1 text-[15px]', q.done ? 'text-ink-3 line-through' : 'text-ink')}>{q.text}</span>
                <span className="tabular rounded-full bg-xp-soft px-2 py-0.5 text-xs font-bold text-on-xp-soft">+{q.xp} XP</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <button type="button" onClick={() => goTab('coach')} className="flex w-full items-start gap-3 rounded-lg bg-brand-soft p-4 text-start">
        <CoachMark size={40} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-on-brand-soft">Max says</span>
          <span className="block text-[15px] text-ink">You've hit your protein 4 days running. That's what builds muscle. Keep it up!</span>
        </span>
        <Icon name="chevron_right" className="text-on-brand-soft" />
      </button>
    </TabScreen>
  );
}
