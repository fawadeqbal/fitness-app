import { useState } from 'react';

import { EXERCISES, type Exercise } from '../../data/exercises';
import { equipmentOf, FREE_CLIPS, KIT, LEVELS, PATTERNS, placesOf, PLACES, TYPES, type ExerciseType, type Kit, type Pattern } from '../../data/library/taxonomy';
import { MUSCLES, type MuscleId } from '../../data/muscles';
import { BodyMap } from '../../mobile/body/body-map';
import { cn } from '../../ui/cn';
import { Chip } from '../../ui/chip';
import { useToast } from '../../ui/toast';
import { Badge, Btn, Drawer, Panel, SearchBox, Switch, td, th } from '../kit';

const BLANK: Exercise = {
  id: '', name: '', type: 'strength', pattern: 'squat', kit: [], places: ['home', 'gym'], level: 'Beginner', measure: 'reps',
  primary: [], secondary: [], steps: [''], tip: '', mistakes: [], equipment: 'None', model: 'pro', published: false,
};

const field = 'h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink outline-none focus:border-brand';
const label = 'mb-1 block text-sm font-semibold text-ink';

const modelBadge = (e: Exercise) =>
  e.model === 'free' ? <Badge tone="ok" dot>Free body: ready</Badge> : e.model === 'pro' ? <Badge tone="info" dot>Needs Pro clip</Badge> : <Badge dot>Body map only</Badge>;

/** Keeps the derived fields in step: the app never stores them separately. */
const withDerived = (e: Exercise): Exercise => ({
  ...e,
  equipment: equipmentOf(e.kit),
  places: e.places.includes('outdoor') ? [...new Set([...placesOf(e.kit), 'outdoor' as const])] : placesOf(e.kit),
  model: e.anim && (FREE_CLIPS as readonly string[]).includes(e.anim) ? 'free' : e.model === 'none' ? 'none' : 'pro',
});

function ExerciseForm({ draft, set }: { draft: Exercise; set: (e: Exercise) => void }) {
  const put = (p: Partial<Exercise>) => set(withDerived({ ...draft, ...p }));
  const toggleMuscle = (m: MuscleId) => put({ primary: draft.primary.includes(m) ? draft.primary.filter((x) => x !== m) : [...draft.primary, m] });
  const toggleKit = (k: Kit) => put({ kit: draft.kit.includes(k) ? draft.kit.filter((x) => x !== k) : [...draft.kit, k] });
  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      <label className="block">
        <span className={label}>Name</span>
        <input className={field} value={draft.name} onChange={(e) => put({ name: e.target.value })} placeholder="e.g. Bulgarian split squat" />
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="block">
          <span className={label}>Type</span>
          <select className={field} value={draft.type} onChange={(e) => put({ type: e.target.value as ExerciseType })}>
            {(Object.keys(TYPES) as ExerciseType[]).map((t) => (
              <option key={t} value={t}>{TYPES[t].name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={label}>Movement</span>
          <select className={field} value={draft.pattern} onChange={(e) => put({ pattern: e.target.value as Pattern })}>
            {(Object.keys(PATTERNS) as Pattern[]).map((p) => (
              <option key={p} value={p}>{PATTERNS[p].name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={label}>Level</span>
          <select className={field} value={draft.level} onChange={(e) => put({ level: e.target.value as Exercise['level'] })}>
            {LEVELS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
      <div>
        <span className={label}>Main muscles</span>
        <div className="grid grid-cols-[120px_minmax(0,1fr)] items-start gap-3">
          <div className="flex rounded-md bg-sunken py-2">
            <BodyMap side="front" mode={{ kind: 'demo', primary: draft.primary, secondary: [] }} height={130} />
            <BodyMap side="back" mode={{ kind: 'demo', primary: draft.primary, secondary: [] }} height={130} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MUSCLES) as MuscleId[]).map((m) => (
              <Chip key={m} label={MUSCLES[m].name} selected={draft.primary.includes(m)} onClick={() => toggleMuscle(m)} className="h-9 px-3" />
            ))}
          </div>
        </div>
      </div>
      <div>
        <span className={label}>Equipment needed (none selected = bodyweight)</span>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(KIT) as Kit[]).map((k) => (
            <Chip key={k} label={KIT[k].name} selected={draft.kit.includes(k)} onClick={() => toggleKit(k)} className="h-9 px-3" />
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-3">
          Where the app offers it: <strong className="text-ink">{draft.places.map((p) => PLACES[p].name).join(', ')}</strong> (worked out from the equipment)
        </p>
      </div>
      <label className="block">
        <span className={label}>Steps (one per line)</span>
        <textarea className={cn(field, 'h-28 py-2')} value={draft.steps.join('\n')} onChange={(e) => put({ steps: e.target.value.split('\n') })} />
      </label>
      <label className="block">
        <span className={label}>Common mistakes (one per line: mistake | fix)</span>
        <textarea
          className={cn(field, 'h-24 py-2')}
          value={draft.mistakes.map((m) => `${m.n} | ${m.fix}`).join('\n')}
          onChange={(e) => put({ mistakes: e.target.value.split('\n').map((line) => { const [n = '', fix = ''] = line.split('|'); return { n: n.trim(), fix: fix.trim() }; }) })}
        />
      </label>
      <label className="block">
        <span className={label}>Form tip</span>
        <input className={field} value={draft.tip} onChange={(e) => put({ tip: e.target.value })} />
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Variation group</span>
          <input className={field} value={draft.family ?? ''} onChange={(e) => put({ family: e.target.value || undefined })} placeholder="e.g. squat" />
        </label>
        <label className="block">
          <span className={label}>3D animation clip</span>
          <select className={field} value={draft.anim ?? ''} onChange={(e) => put({ anim: e.target.value || undefined })}>
            <option value="">None yet (body map; Pro clip later)</option>
            {FREE_CLIPS.map((c) => (
              <option key={c} value={c}>{c} (free body)</option>
            ))}
          </select>
        </label>
      </div>
      <div className="rounded-md bg-sunken p-3 text-sm text-ink-2">
        <p className="font-semibold text-ink">How 3D works</p>
        <p>Each exercise names a clip. One shared body plays every clip, so adding a move never adds another model. Status: {modelBadge(draft)}</p>
      </div>
      <div className="flex items-center justify-between rounded-md bg-sunken p-3">
        <span className="text-sm text-ink">
          <strong>Published</strong> · visible in the app's library
        </span>
        <Switch on={draft.published} onChange={(published) => put({ published })} label="Published" />
      </div>
    </form>
  );
}

export function Exercises() {
  const toast = useToast();
  const [rows, setRows] = useState(EXERCISES);
  const [q, setQ] = useState('');
  const [type, setType] = useState<ExerciseType | null>(null);
  const [draft, setDraft] = useState<Exercise | null>(null);
  const list = rows.filter((e) => (!type || e.type === type) && e.name.toLowerCase().includes(q.trim().toLowerCase()));
  const save = () => {
    if (!draft) return;
    setRows((all) => (draft.id ? all.map((e) => (e.id === draft.id ? draft : e)) : [{ ...draft, id: `new-${all.length}` }, ...all]));
    toast({ text: `${draft.name || 'Exercise'} saved. The app picks it up on its next refresh.`, icon: 'check_circle' });
    setDraft(null);
  };
  const free = rows.filter((e) => e.model === 'free').length;
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Search exercises" />
        <Btn variant="primary" icon="add" onClick={() => setDraft(BLANK)}>
          Add exercise
        </Btn>
      </div>
      <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
        <Chip label={`All (${rows.length})`} selected={!type} onClick={() => setType(null)} className="h-9 px-3" />
        {(Object.keys(TYPES) as ExerciseType[]).map((t) => (
          <Chip key={t} label={`${TYPES[t].name} (${rows.filter((e) => e.type === t).length})`} selected={type === t} onClick={() => setType(type === t ? null : t)} className="h-9 px-3" />
        ))}
      </div>
      <p className="mb-3 text-sm text-ink-3">
        3D coverage: {free} moves play on the free body today; {rows.filter((e) => e.model === 'pro').length} get a clip from the Pro body later.
      </p>
      <Panel flush>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse">
            <thead className="border-b border-line-soft">
              <tr>
                <th className={th}>Exercise</th>
                <th className={th}>Type</th>
                <th className={th}>Movement</th>
                <th className={th}>Main muscles</th>
                <th className={th}>Equipment</th>
                <th className={th}>Where</th>
                <th className={th}>Level</th>
                <th className={th}>3D</th>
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
                  <td className={td}>{TYPES[e.type].name}</td>
                  <td className={td}>{PATTERNS[e.pattern].name}</td>
                  <td className={td}>{e.primary.map((m) => MUSCLES[m].name).join(', ')}</td>
                  <td className={td}>{e.kit.length ? e.kit.map((k) => KIT[k].name).join(', ') : 'None'}</td>
                  <td className={td}>{e.places.map((p) => PLACES[p].name).join(', ')}</td>
                  <td className={td}>{e.level}</td>
                  <td className={td}>{modelBadge(e)}</td>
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
