import { useState, type ReactNode } from 'react';

import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { Btn, PageHeader, Panel, Switch } from '../kit';

const field = 'tabular h-11 w-28 rounded-md border border-line bg-surface px-3 text-end text-base text-ink outline-none focus:border-brand';

function Row({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-sm text-ink-3">{note}</p>
      </div>
      {children}
    </div>
  );
}

const FLAGS = [
  { id: 'ramadan', label: 'Ramadan and fasting mode', note: 'Shifts meal windows and workouts', on: true },
  { id: 'leaderboards', label: 'Friend leaderboards', note: 'Opt-in only, never public by default', on: true },
  { id: 'voice', label: 'Voice coaching in the player', note: 'Spoken cues, Pro', on: true },
  { id: 'formcheck', label: 'Camera form check (v2)', note: 'On-device pose estimation, internal testers only', on: false },
  { id: 'urdu', label: 'Urdu interface', note: 'Nastaliq font, right-to-left layout', on: false },
];

export function SettingsPage() {
  const toast = useToast();
  const [floors, setFloors] = useState({ female: 1200, male: 1500, lossPct: 1 });
  const [cap, setCap] = useState(10);
  const [flags, setFlags] = useState(FLAGS);
  return (
    <>
      <PageHeader
        title="Coach and safety"
        description="Rules the AI coach can never break. They are checked in code before any plan change reaches a person."
        actions={
          <Btn variant="primary" icon="check" onClick={() => toast({ text: 'Settings saved and logged', icon: 'check_circle' })}>
            Save changes
          </Btn>
        }
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Safety guardrails">
          <div className="divide-y divide-line-soft">
            <Row title="Calorie floor, women" note="Targets never go below this">
              <label className="flex items-center gap-2 text-sm text-ink-3">
                <input className={field} type="number" value={floors.female} onChange={(e) => setFloors({ ...floors, female: Number(e.target.value) })} aria-label="Calorie floor for women" /> kcal
              </label>
            </Row>
            <Row title="Calorie floor, men" note="Targets never go below this">
              <label className="flex items-center gap-2 text-sm text-ink-3">
                <input className={field} type="number" value={floors.male} onChange={(e) => setFloors({ ...floors, male: Number(e.target.value) })} aria-label="Calorie floor for men" /> kcal
              </label>
            </Row>
            <Row title="Fastest weight loss allowed" note="Share of body weight per week before the coach slows things down">
              <label className="flex items-center gap-2 text-sm text-ink-3">
                <input className={field} type="number" step="0.1" value={floors.lossPct} onChange={(e) => setFloors({ ...floors, lossPct: Number(e.target.value) })} aria-label="Maximum weekly loss percent" /> %
              </label>
            </Row>
            <Row title="Medical words that pause the plan" note="Chest pain, fainting, pregnancy, eating disorder and 24 more">
              <Btn variant="secondary" icon="edit">
                Edit list
              </Btn>
            </Row>
          </div>
        </Panel>
        <Panel title="AI usage and models">
          <div className="divide-y divide-line-soft">
            <Row title="Free plan coach messages" note="Per day. Pro is unlimited within fair use">
              <label className="flex items-center gap-2 text-sm text-ink-3">
                <input className={field} type="number" value={cap} onChange={(e) => setCap(Number(e.target.value))} aria-label="Free plan daily message cap" /> / day
              </label>
            </Row>
            <Row title="Chat and weekly plans" note="Reasoning and explanations">
              <span className="rounded-md bg-sunken px-3 py-2 text-sm font-semibold text-ink">Claude Sonnet</span>
            </Row>
            <Row title="Quick replies and meal photos" note="Fast and cheap">
              <span className="rounded-md bg-sunken px-3 py-2 text-sm font-semibold text-ink">Claude Haiku</span>
            </Row>
            <Row title="Where the calls run" note="Keys never ship in the app">
              <span className="flex items-center gap-1.5 text-sm text-ink-2">
                <Icon name="lock" size={18} /> Server functions only
              </span>
            </Row>
          </div>
        </Panel>
      </div>
      <Panel title="Feature flags" className="mt-4">
        <ul className="divide-y divide-line-soft">
          {flags.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-semibold text-ink">{f.label}</p>
                <p className="text-sm text-ink-3">{f.note}</p>
              </div>
              <Switch on={f.on} label={f.label} onChange={(on) => setFlags(flags.map((x) => (x.id === f.id ? { ...x, on } : x)))} />
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
