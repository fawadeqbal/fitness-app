import { useEffect, useState } from 'react';

import { itemTotals, mealTotals, PHOTO_GUESS, SEARCH_FOODS, type MealItem, type MealType } from '../../data/nutrition';
import { PrimaryButton } from '../../ui/button';
import { Chip, Segmented } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { CoachMark } from '../coach-mark';
import { PushedScreen } from '../shell';
import { useApp } from '../store';

type Step = 'camera' | 'thinking' | 'review';
const THINK_MS = 1400;

/** The sample plate the "camera" sees. */
function Plate() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      <circle cx="100" cy="100" r="86" fill="#f4f1ea" />
      <circle cx="100" cy="100" r="70" fill="#ebe6db" />
      <path d="M48,96C52,64 86,48 112,54C140,60 152,86 144,108C130,128 96,132 70,122C56,116 47,108 48,96Z" fill="#e7a83c" />
      {Array.from({ length: 22 }, (_, i) => (
        <ellipse key={i} cx={64 + ((i * 29) % 76)} cy={70 + ((i * 17) % 46)} rx="4" ry="1.6" fill="#fff6dc" transform={`rotate(${(i * 40) % 180} ${64 + ((i * 29) % 76)} ${70 + ((i * 17) % 46)})`} />
      ))}
      <circle cx="84" cy="88" r="8" fill="#a5532a" />
      <circle cx="118" cy="98" r="7" fill="#a5532a" />
      <circle cx="128" cy="140" r="20" fill="#fbfbf7" stroke="#e1ddd2" strokeWidth="2" />
      <circle cx="122" cy="136" r="2" fill="#6cae5a" />
      <circle cx="132" cy="142" r="2" fill="#6cae5a" />
      <ellipse cx="74" cy="142" rx="18" ry="11" fill="#7a3e1d" />
      <ellipse cx="74" cy="139" rx="14" ry="6" fill="#94512a" />
    </svg>
  );
}

export function LogMealScreen() {
  const { set, pop } = useApp();
  const toast = useToast();
  const [step, setStep] = useState<Step>('camera');
  const [type, setType] = useState<MealType>('Dinner');
  const [items, setItems] = useState<MealItem[]>(PHOTO_GUESS);

  useEffect(() => {
    if (step !== 'thinking') return;
    const t = window.setTimeout(() => setStep('review'), THINK_MS);
    return () => window.clearTimeout(t);
  }, [step]);

  const total = mealTotals(items);
  const save = () => {
    const id = `m${Date.now()}`;
    set((p) => ({ meals: [...p.meals, { id, type, time: '8:05 PM', items, viaPhoto: true }] }));
    pop();
    toast({ text: `${type} logged · ${total.kcal} kcal`, icon: 'check_circle', undo: () => set((p) => ({ meals: p.meals.filter((m) => m.id !== id) })) });
  };

  if (step !== 'review') {
    return (
      <PushedScreen title="Log a meal">
        <Segmented
          label="Meal"
          value={type}
          onChange={setType}
          options={(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const).map((v) => ({ value: v, label: v }))}
        />
        <div className="relative mt-4 aspect-square overflow-hidden rounded-xl bg-[#262a2f]">
          <div className="absolute inset-6">
            <Plate />
          </div>
          {step === 'thinking' ? (
            <div className="absolute inset-0 flex animate-fade flex-col items-center justify-center gap-3 bg-black/55 text-white">
              <span className="size-12 animate-spin rounded-full border-4 border-white/25 border-t-white" />
              <p className="font-semibold">Finding the foods on your plate…</p>
            </div>
          ) : (
            <div className="pointer-events-none absolute inset-8 rounded-xl border-2 border-dashed border-white/60" />
          )}
        </div>
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            aria-label="Take photo"
            disabled={step === 'thinking'}
            onClick={() => setStep('thinking')}
            className="flex size-20 items-center justify-center rounded-full border-4 border-brand bg-surface transition-transform active:scale-95 disabled:opacity-50"
          >
            <span className="size-14 rounded-full" style={{ background: 'var(--grad-brand)' }} />
          </button>
        </div>
        <p className="mt-6 mb-2 text-sm font-semibold text-ink-2">Or add it another way</p>
        <div className="flex flex-wrap gap-2">
          <Chip label="Scan barcode" icon="barcode_scanner" />
          <Chip label="Search foods" icon="search" onClick={() => (setItems([]), setStep('review'))} />
          <Chip label="Same as yesterday" icon="history" />
        </div>
      </PushedScreen>
    );
  }

  return (
    <PushedScreen title={`Check your ${type.toLowerCase()}`} footer={<PrimaryButton label={`Add to ${type} · ${total.kcal} kcal`} icon="check" disabled={!items.length} onClick={save} />}>
      {items.length ? (
        <p className="flex items-center gap-2 rounded-lg bg-brand-soft p-3 text-sm text-on-brand-soft">
          <Icon name="auto_awesome" size={20} fill />
          AI estimate. Slide to fix any portion before saving.
        </p>
      ) : null}
      <ul className="mt-3 space-y-3">
        {items.map((it, idx) => {
          const t = itemTotals(it);
          return (
            <li key={it.name} className="rounded-lg bg-surface p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-ink">{it.name}</p>
                <button type="button" aria-label={`Remove ${it.name}`} className="flex size-11 items-center justify-center rounded-full text-ink-3 hover:bg-sunken" onClick={() => setItems(items.filter((_, i) => i !== idx))}>
                  <Icon name="close" size={20} />
                </button>
              </div>
              <label className="mt-1 block">
                <span className="tabular flex justify-between text-sm text-ink-3">
                  <span>
                    <strong className="text-ink">{it.grams} g</strong> portion
                  </span>
                  <span>
                    {t.kcal} kcal · {t.protein} g protein
                  </span>
                </span>
                <input
                  type="range"
                  min={10}
                  max={Math.max(500, it.grams * 2)}
                  step={10}
                  value={it.grams}
                  aria-label={`${it.name} portion in grams`}
                  onChange={(e) => setItems(items.map((x, i) => (i === idx ? { ...x, grams: Number(e.target.value) } : x)))}
                  className="h-11 w-full accent-[var(--c-eat)]"
                />
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 mb-2 text-sm font-semibold text-ink-2">{items.length ? 'Add something else' : 'Search foods'}</p>
      <ul className="space-y-2">
        {SEARCH_FOODS.filter((f) => !items.some((i) => i.name === f.name)).map((f) => (
          <li key={f.name}>
            <button type="button" onClick={() => setItems([...items, f])} className="flex min-h-14 w-full items-center gap-3 rounded-lg bg-surface px-4 text-start shadow-card">
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">{f.name}</span>
                <span className="tabular block text-sm text-ink-3">
                  {f.grams} g · {itemTotals(f).kcal} kcal
                </span>
              </span>
              <Icon name="add_circle" className="text-eat" fill />
            </button>
          </li>
        ))}
      </ul>
      {items.length ? (
        <div className="mt-5 flex gap-3 rounded-lg bg-surface p-4 shadow-card">
          <CoachMark size={32} />
          <p className="text-[15px] text-ink-2">
            Good pick after training: {total.protein} g of protein. The raita adds calcium too. You'll still have about {Math.max(0, 2050 - 1190 - total.kcal)} kcal left.
          </p>
        </div>
      ) : null}
    </PushedScreen>
  );
}
