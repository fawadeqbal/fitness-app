import { useMemo, useState } from 'react';

import { WEEK_HEAT } from '../../data/muscles';
import { BADGES } from '../../data/rewards';
import { GhostButton } from '../../ui/button';
import { Card, SectionTitle } from '../../ui/card';
import { cn } from '../../ui/cn';
import { Segmented } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { LineChart, WeekBars } from '../../ui/chart';
import { BodyMap, HeatLegend } from '../body/body-map';
import { TabScreen } from '../shell';

type Range = '1M' | '3M' | '1Y';
const DAYS: Record<Range, number> = { '1M': 30, '3M': 90, '1Y': 365 };
const START_KG = 81.6;
const NOW_KG = 76.4;

/** Daily weigh-ins (noisy) and the smoothed trend people should look at. Deterministic sample data. */
function weightSeries(days: number) {
  const total = 365;
  const raw = Array.from({ length: total }, (_, i) => {
    const t = i / (total - 1);
    const base = START_KG + (NOW_KG - START_KG) * t;
    return base + Math.sin(i * 1.7) * 0.35 + Math.sin(i * 0.37) * 0.25;
  });
  const trend = raw.map((_, i) => {
    const win = raw.slice(Math.max(0, i - 6), i + 1);
    return win.reduce((a, b) => a + b, 0) / win.length;
  });
  const from = total - days;
  const day = (i: number) => {
    const d = new Date(2026, 11, 3);
    d.setDate(d.getDate() - (total - 1 - i));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };
  return {
    data: raw.slice(from).map((v, k) => ({ label: day(from + k), value: Math.round(v * 10) / 10 })),
    trend: trend.slice(from).map((v) => Math.round(v * 10) / 10),
  };
}

const PRS = [
  { name: 'Goblet squat', value: '14 kg × 10', when: 'Today', isNew: true },
  { name: 'Push-up', value: '12 reps', when: '28 Nov', isNew: false },
  { name: 'Plank', value: '1 min 05 s', when: '24 Nov', isNew: false },
];

export function ProgressScreen() {
  const [range, setRange] = useState<Range>('3M');
  const { data, trend } = useMemo(() => weightSeries(DAYS[range]), [range]);
  const change = (trend[trend.length - 1] ?? 0) - (trend[0] ?? 0);
  return (
    <TabScreen title="Progress">
      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink-3">Weight trend</p>
            <p className="tabular font-display text-[32px] leading-tight font-extrabold text-ink">
              {NOW_KG} <span className="font-sans text-base font-semibold text-ink-3">kg</span>
            </p>
            <p className="text-sm font-semibold text-ok">
              <Icon name="trending_down" size={18} className="me-1 align-[-4px]" />
              {change.toFixed(1)} kg · {range === '1M' ? '30 days' : range === '3M' ? '3 months' : '1 year'}
            </p>
          </div>
          <Segmented label="Time range" className="w-40 shrink-0" value={range} onChange={setRange} options={(['1M', '3M', '1Y'] as const).map((v) => ({ value: v, label: v }))} />
        </div>
        <div className="mt-3">
          <LineChart data={data} trend={trend} color="var(--c-brand)" unit="kg" format={(n) => n.toFixed(1)} label={`Weight over ${range}`} />
        </div>
        <ul className="mt-2 flex gap-4 text-xs text-ink-3">
          <li className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-brand opacity-40" /> Daily weigh-in
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-brand" /> 7-day trend (what matters)
          </li>
        </ul>
      </Card>

      <Card>
        <div className="mb-3 flex items-baseline justify-between">
          <p className="font-semibold text-ink">Steps this week</p>
          <p className="tabular text-sm text-ink-3">avg 7,830 · goal 8,000</p>
        </div>
        <WeekBars values={[8420, 6210, 9870, 7340, 5120, 0, 0]} labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} color="var(--c-move)" goal={8000} unit="steps" todayIndex={3} />
      </Card>

      <Card>
        <p className="font-semibold text-ink">Muscles this week</p>
        <div className="my-2 flex justify-center gap-4">
          <BodyMap side="front" mode={{ kind: 'heat', levels: WEEK_HEAT }} height={200} />
          <BodyMap side="back" mode={{ kind: 'heat', levels: WEEK_HEAT }} height={200} />
        </div>
        <HeatLegend />
      </Card>

      <section>
        <SectionTitle title="Personal records" />
        <ul className="space-y-2">
          {PRS.map((p) => (
            <li key={p.name} className="flex min-h-14 items-center gap-3 rounded-lg bg-surface px-4 py-2 shadow-card">
              <Icon name="emoji_events" fill className={p.isNew ? 'text-xp' : 'text-ink-3'} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{p.name}</span>
                <span className="block text-sm text-ink-3">{p.when}</span>
              </span>
              <span className="tabular font-bold text-ink">{p.value}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle title="Badges" action={<span className="text-sm text-ink-3">{BADGES.filter((b) => b.earned).length} of {BADGES.length}</span>} />
        <ul className="grid grid-cols-4 gap-2">
          {BADGES.map((b) => (
            <li key={b.id} className="flex flex-col items-center gap-1 text-center" title={b.how}>
              <span className={cn('relative flex size-16 items-center justify-center rounded-lg', b.earned ? 'bg-xp-soft text-on-xp-soft' : 'bg-sunken text-disabled')}>
                <Icon name={b.icon} size={30} fill={b.earned} />
                {!b.earned ? <Icon name="lock" size={16} className="absolute end-1 bottom-1" /> : null}
              </span>
              <span className={cn('text-xs leading-tight', b.earned ? 'font-semibold text-ink' : 'text-ink-3')}>{b.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <Card className="flex flex-col items-center py-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-on-brand-soft">
          <Icon name="add_a_photo" size={28} />
        </span>
        <p className="mt-3 font-semibold text-ink">Progress photos</p>
        <p className="max-w-xs text-sm text-ink-3">Private to you, stored encrypted. Compare side by side or with a slider.</p>
        <GhostButton label="Add first photo" className="mt-3" />
      </Card>
    </TabScreen>
  );
}
