import { GOALS, mealTotals, type Meal } from '../../data/nutrition';
import { IconButton, PrimaryButton } from '../../ui/button';
import { Card, SectionTitle } from '../../ui/card';
import { cn } from '../../ui/cn';
import { Pill } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { Meter } from '../../ui/ring';
import { useToast } from '../../ui/toast';
import { TabScreen } from '../shell';
import { useApp } from '../store';
import { useTotals } from './today';

const GLASS_ML = 250;

/** Water glass that fills as you drink (height animates, transform-free but cheap: one rect). */
function WaterGlass({ ml }: { ml: number }) {
  const pct = Math.min(1, ml / GOALS.waterMl);
  const top = 12 + (1 - pct) * 96;
  return (
    <svg viewBox="0 0 80 120" width="72" height="108" role="img" aria-label={`${ml} of ${GOALS.waterMl} ml`}>
      <defs>
        <clipPath id="glass">
          <path d="M10,10 L70,10 L62,112 L18,112 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#glass)">
        <rect x="0" y={top} width="80" height="120" fill="var(--c-drink)" opacity="0.85" style={{ transition: 'y 400ms cubic-bezier(0.2,0,0,1)' }} />
        <path d={`M0,${top} q10,-5 20,0 t20,0 t20,0 t20,0 v6 h-80 z`} fill="var(--c-drink)" style={{ transition: 'd 400ms' }} />
      </g>
      <path d="M10,10 L70,10 L62,112 L18,112 Z" fill="none" stroke="var(--c-line-strong)" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

function MealCard({ meal, onRemove }: { meal: Meal; onRemove: () => void }) {
  const t = mealTotals(meal.items);
  return (
    <Card className="p-0">
      <div className="flex items-center gap-3 px-4 pt-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-eat-soft text-on-eat-soft">
          <Icon name={meal.type === 'Breakfast' ? 'egg_alt' : meal.type === 'Lunch' ? 'lunch_dining' : meal.type === 'Dinner' ? 'dinner_dining' : 'cookie'} size={22} fill />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">
            {meal.type} {meal.viaPhoto ? <Icon name="photo_camera" size={16} className="ms-1 align-[-2px] text-ink-3" label="Logged with a photo" /> : null}
          </p>
          <p className="text-sm text-ink-3">{meal.time}</p>
        </div>
        <p className="tabular font-bold text-ink">{t.kcal} kcal</p>
        <IconButton icon="delete" label={`Remove ${meal.type}`} size={44} className="bg-transparent text-ink-3" onClick={onRemove} />
      </div>
      <ul className="px-4 pt-1 pb-3 text-sm text-ink-2">
        {meal.items.map((i) => (
          <li key={i.name} className="flex justify-between gap-2 py-0.5">
            <span className="truncate">{i.name}</span>
            <span className="tabular shrink-0 text-ink-3">{i.grams} g</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function EatScreen() {
  const { s, set, push } = useApp();
  const toast = useToast();
  const { eaten } = useTotals();
  const left = GOALS.kcal - eaten.kcal;
  const macros = [
    { label: 'Protein', value: eaten.protein, goal: GOALS.protein },
    { label: 'Carbs', value: eaten.carbs, goal: GOALS.carbs },
    { label: 'Fat', value: eaten.fat, goal: GOALS.fat },
  ];
  const addWater = (ml: number) => {
    set((p) => ({ waterMl: Math.max(0, p.waterMl + ml) }));
    if (ml > 0) toast({ text: `+${ml} ml water`, icon: 'water_drop', undo: () => set((p) => ({ waterMl: Math.max(0, p.waterMl - ml) })) });
  };
  const remove = (m: Meal) => {
    set((p) => ({ meals: p.meals.filter((x) => x.id !== m.id) }));
    toast({ text: `${m.type} removed`, icon: 'delete', undo: () => set((p) => ({ meals: [...p.meals, m].sort((a, b) => a.id.localeCompare(b.id)) })) });
  };

  return (
    <TabScreen title="Eat" actions={<Pill tone="eat" icon="eco">{s.ramadan ? 'Fasting mode' : 'Training day'}</Pill>}>
      <Card>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink-3">{left >= 0 ? 'Left today' : 'Over today'}</p>
            <p className="tabular font-display text-[40px] leading-none font-extrabold text-ink">
              {Math.abs(left).toLocaleString()}
              <span className="ms-1 font-sans text-base font-semibold text-ink-3">kcal</span>
            </p>
          </div>
          <p className="tabular text-end text-sm text-ink-3">
            {eaten.kcal.toLocaleString()} eaten
            <br />
            goal {GOALS.kcal.toLocaleString()}
          </p>
        </div>
        <div className="mt-3">
          <Meter value={eaten.kcal / GOALS.kcal} color="var(--c-eat)" height={10} label="Calories eaten" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {macros.map((m) => (
            <div key={m.label}>
              <p className="text-xs font-medium text-ink-3">{m.label}</p>
              <p className="tabular text-[15px] font-bold text-ink">
                {m.value}
                <span className="font-medium text-ink-3"> / {m.goal} g</span>
              </p>
              <div className="mt-1">
                <Meter value={m.value / m.goal} color="var(--c-eat)" height={6} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <PrimaryButton label="Snap a meal" icon="photo_camera" onClick={() => push({ name: 'logMeal' })} />

      <Card className="flex items-center gap-4">
        <WaterGlass ml={s.waterMl} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink-3">Water</p>
          <p className="tabular text-2xl font-bold text-ink">
            {(s.waterMl / 1000).toFixed(2)} <span className="text-base font-semibold text-ink-3">/ 2.5 L</span>
          </p>
          <p className="text-sm text-ink-3">{s.waterMl >= GOALS.waterMl ? 'Goal reached. Nice!' : `${Math.ceil((GOALS.waterMl - s.waterMl) / GLASS_ML)} glasses to go`}</p>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => addWater(GLASS_ML)} className="inline-flex h-12 items-center gap-1 rounded-full bg-drink-soft px-4 font-semibold text-on-drink-soft">
              <Icon name="add" size={20} /> Glass
            </button>
            <button type="button" onClick={() => addWater(500)} className="inline-flex h-12 items-center gap-1 rounded-full bg-sunken px-4 font-semibold text-ink-2">
              <Icon name="add" size={20} /> Bottle
            </button>
          </div>
        </div>
      </Card>

      <button
        type="button"
        role="switch"
        aria-checked={s.ramadan}
        onClick={() => set({ ramadan: !s.ramadan })}
        className="flex min-h-16 w-full items-center gap-3 rounded-lg bg-surface px-4 py-3 text-start shadow-card"
      >
        <Icon name="dark_mode" fill className="text-on-xp-soft" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">Ramadan mode</span>
          <span className="block text-sm text-ink-3">{s.ramadan ? 'Sehri ends 5:31 AM · Iftar 5:24 PM · water reminders after iftar' : 'Shift meals, water and workouts around fasting'}</span>
        </span>
        <span className={cn('relative h-8 w-13 shrink-0 rounded-full transition-colors', s.ramadan ? 'bg-brand' : 'bg-line')}>
          <span className={cn('absolute top-1 size-6 rounded-full bg-white shadow transition-[inset-inline-start]', s.ramadan ? 'start-6' : 'start-1')} />
        </span>
      </button>

      <section>
        <SectionTitle title="Today's meals" />
        {s.meals.length ? (
          <div className="space-y-2">
            {s.meals.map((m) => (
              <MealCard key={m.id} meal={m} onRemove={() => remove(m)} />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center py-8 text-center">
            <Icon name="restaurant" size={32} className="text-ink-3" />
            <p className="mt-2 font-semibold text-ink">Nothing logged yet</p>
            <p className="text-sm text-ink-3">Snap your next plate. It takes 5 seconds.</p>
          </Card>
        )}
      </section>
    </TabScreen>
  );
}
