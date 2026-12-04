import { useState } from 'react';

import { FOODS } from '../../data/admin';
import { EXERCISES, PROGRAMS } from '../../data/exercises';
import { cn } from '../../ui/cn';
import { Segmented, TONE_CLASS } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { Badge, Btn, PageHeader, Panel, td, th } from '../kit';
import { Exercises } from './exercise-editor';

type Tab = 'exercises' | 'programs' | 'foods';

function Programs() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {PROGRAMS.map((p) => (
        <Panel key={p.id}>
          <div className="flex items-start gap-3">
            <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-md', TONE_CLASS[p.tone])}>
              <Icon name={p.icon} size={26} fill />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{p.name}</p>
              <p className="text-sm text-ink-3">
                {p.weeks} weeks · {p.perWeek}x a week · {p.minutes} min · {p.level}
              </p>
            </div>
            {p.isPro ? <Badge tone="xp">Pro</Badge> : <Badge>Free</Badge>}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="tabular text-sm text-ink-2">{p.members.toLocaleString()} people on it</span>
            <Btn variant="ghost" icon="edit">
              Edit days
            </Btn>
          </div>
        </Panel>
      ))}
      <button type="button" className="flex min-h-32 items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line font-semibold text-ink-2 hover:border-line-strong">
        <Icon name="add" /> New program
      </button>
    </div>
  );
}

function Foods() {
  const toast = useToast();
  const [rows, setRows] = useState(FOODS);
  const decide = (name: string, status: string) => {
    const prev = rows;
    setRows(rows.map((f) => (f.name === name ? { ...f, status } : f)));
    toast({ text: `${name}: ${status.toLowerCase()}`, icon: 'check_circle', undo: () => setRows(prev) });
  };
  return (
    <Panel flush>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse">
          <thead className="border-b border-line-soft">
            <tr>
              <th className={th}>Food</th>
              <th className={th}>Region</th>
              <th className={cn(th, 'text-end')}>kcal / 100 g</th>
              <th className={th}>Source</th>
              <th className={th}>Status</th>
              <th className={th}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {rows.map((f) => (
              <tr key={f.name} className="hover:bg-sunken">
                <td className={cn(td, 'font-semibold text-ink')}>{f.name}</td>
                <td className={td}>{f.region}</td>
                <td className={cn(td, 'tabular text-end')}>{f.kcal}</td>
                <td className={td}>{f.source}</td>
                <td className={td}>
                  <Badge tone={f.status === 'Live' ? 'ok' : f.status === 'Flagged' ? 'warn' : 'info'} dot>
                    {f.status}
                  </Badge>
                </td>
                <td className={cn(td, 'text-end whitespace-nowrap')}>
                  {f.status !== 'Live' ? (
                    <span className="inline-flex gap-1">
                      <Btn variant="ghost" onClick={() => decide(f.name, 'Live')}>
                        Approve
                      </Btn>
                      <Btn variant="ghost" onClick={() => decide(f.name, 'Rejected')}>
                        Reject
                      </Btn>
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function ContentPage() {
  const [tab, setTab] = useState<Tab>('exercises');
  return (
    <>
      <PageHeader title="Content library" description="Every type of exercise with its 3D clip, programs, and the food database the app searches." />
      <Segmented
        label="Library section"
        className="mb-4 max-w-md"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'exercises', label: `Exercises (${EXERCISES.length})` },
          { value: 'programs', label: `Programs (${PROGRAMS.length})` },
          { value: 'foods', label: `Foods (${FOODS.length})` },
        ]}
      />
      {tab === 'exercises' ? <Exercises /> : tab === 'programs' ? <Programs /> : <Foods />}
    </>
  );
}
