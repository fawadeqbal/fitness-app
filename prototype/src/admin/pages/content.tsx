import { useState } from 'react';

import { FOODS } from '../../data/admin';
import { EXERCISES, PROGRAMS, type Exercise } from '../../data/exercises';
import { MUSCLES, type MuscleId } from '../../data/muscles';
import { BodyMap } from '../../mobile/body/body-map';
import { cn } from '../../ui/cn';
import { Chip, Segmented, TONE_CLASS } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { Badge, Btn, Drawer, PageHeader, Panel, SearchBox, Switch, td, th } from '../kit';

type Tab = 'exercises' | 'programs' | 'foods';

const assetTone = (a: Exercise['asset']) => (a === 'Ready' ? 'ok' : a === 'In production' ? 'info' : 'warn');

const BLANK: Exercise = { id: '', name: '', primary: [], secondary: [], equipment: 'None', level: 'Beginner', steps: [''], tip: '', asset: 'Missing', published: false };

const field = 'h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink outline-none focus:border-brand';

function ExerciseForm({ draft, set }: { draft: Exercise; set: (e: Exercise) => void }) {
  const toggle = (m: MuscleId) => set({ ...draft, primary: draft.primary.includes(m) ? draft.primary.filter((x) => x !== m) : [...draft.primary, m] });
  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-ink">Name</span>
        <input className={field} value={draft.name} onChange={(e) => set({ ...draft, name: e.target.value })} placeholder="e.g. Bulgarian split squat" />
      </label>
      <div>
        <span className="mb-1 block text-sm font-semibold text-ink">Main muscles</span>
        <div className="grid grid-cols-[120px_minmax(0,1fr)] items-start gap-3">
          <div className="flex rounded-md bg-sunken py-2">
            <BodyMap side="front" mode={{ kind: 'demo', primary: draft.primary, secondary: [] }} height={130} />
            <BodyMap side="back" mode={{ kind: 'demo', primary: draft.primary, secondary: [] }} height={130} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MUSCLES) as MuscleId[]).map((m) => (
              <Chip key={m} label={MUSCLES[m].name} selected={draft.primary.includes(m)} onClick={() => toggle(m)} className="h-9 px-3" />
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Equipment</span>
          <select className={field} value={draft.equipment} onChange={(e) => set({ ...draft, equipment: e.target.value as Exercise['equipment'] })}>
            {['None', 'Dumbbells', 'Gym', 'Bands'].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">Level</span>
          <select className={field} value={draft.level} onChange={(e) => set({ ...draft, level: e.target.value as Exercise['level'] })}>
            {['Beginner', 'Intermediate', 'Advanced'].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-ink">Steps (one per line)</span>
        <textarea className={cn(field, 'h-28 py-2')} value={draft.steps.join('\n')} onChange={(e) => set({ ...draft, steps: e.target.value.split('\n') })} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-ink">Form tip</span>
        <input className={field} value={draft.tip} onChange={(e) => set({ ...draft, tip: e.target.value })} />
      </label>
      <div className="rounded-md border-2 border-dashed border-line p-4 text-center">
        <Icon name="view_in_ar" size={28} className="text-ink-3" />
        <p className="mt-1 text-sm font-semibold text-ink">3D demo (glTF) and fallback video</p>
        <p className="text-xs text-ink-3">Drop files here. Status: {draft.asset}.</p>
      </div>
      <div className="flex items-center justify-between rounded-md bg-sunken p-3">
        <span className="text-sm text-ink">
          <strong>Published</strong> · visible in the app's library
        </span>
        <Switch on={draft.published} onChange={(published) => set({ ...draft, published })} label="Published" />
      </div>
    </form>
  );
}

function Exercises() {
  const toast = useToast();
  const [rows, setRows] = useState(EXERCISES);
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<Exercise | null>(null);
  const list = rows.filter((e) => e.name.toLowerCase().includes(q.trim().toLowerCase()));
  const save = () => {
    if (!draft) return;
    setRows((all) => (draft.id ? all.map((e) => (e.id === draft.id ? draft : e)) : [{ ...draft, id: `new-${all.length}` }, ...all]));
    toast({ text: `${draft.name || 'Exercise'} saved`, icon: 'check_circle' });
    setDraft(null);
  };
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Search exercises" />
        <Btn variant="primary" icon="add" onClick={() => setDraft(BLANK)}>
          Add exercise
        </Btn>
      </div>
      <Panel flush>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead className="border-b border-line-soft">
              <tr>
                <th className={th}>Exercise</th>
                <th className={th}>Main muscles</th>
                <th className={th}>Equipment</th>
                <th className={th}>Level</th>
                <th className={th}>3D demo</th>
                <th className={th}>Published</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {list.map((e) => (
                <tr key={e.id} className="hover:bg-sunken">
                  <td className={td}>
                    <button type="button" onClick={() => setDraft(e)} className="text-start font-semibold text-ink hover:text-link">
                      {e.name}
                    </button>
                  </td>
                  <td className={td}>{e.primary.map((m) => MUSCLES[m].name).join(', ')}</td>
                  <td className={td}>{e.equipment === 'None' ? 'None' : e.equipment}</td>
                  <td className={td}>{e.level}</td>
                  <td className={td}>
                    <Badge tone={assetTone(e.asset)} dot>
                      {e.asset}
                    </Badge>
                  </td>
                  <td className={td}>
                    <Switch
                      on={e.published}
                      label={`Published: ${e.name}`}
                      onChange={(published) => {
                        setRows((all) => all.map((x) => (x.id === e.id ? { ...x, published } : x)));
                        toast({ text: `${e.name} ${published ? 'published' : 'hidden from the app'}`, icon: published ? 'visibility' : 'visibility_off', undo: () => setRows((all) => all.map((x) => (x.id === e.id ? { ...x, published: !published } : x))) });
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Drawer
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? `Edit ${draft.name}` : 'New exercise'}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setDraft(null)}>
              Cancel
            </Btn>
            <Btn variant="primary" icon="check" onClick={save}>
              Save
            </Btn>
          </>
        }
      >
        {draft ? <ExerciseForm draft={draft} set={setDraft} /> : null}
      </Drawer>
    </>
  );
}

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
      <PageHeader title="Content library" description="Exercises with their 3D demos, programs, and the food database the app searches." />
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
