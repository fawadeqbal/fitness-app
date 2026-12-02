import { useState } from 'react';

import { FRIENDS } from '../../data/rewards';
import { GhostButton, PrimaryButton } from '../../ui/button';
import { Card, SectionTitle } from '../../ui/card';
import { cn } from '../../ui/cn';
import { Segmented } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { Meter, Ring } from '../../ui/ring';
import { Dialog } from '../../ui/sheet';
import { useToast } from '../../ui/toast';
import { Avatar } from '../../ui/avatar';
import { PushedScreen } from '../shell';
import { useApp, xpNeeded } from '../store';

const AVATAR_STAGES = [
  { level: 1, label: 'Starter', icon: 'directions_walk' },
  { level: 5, label: 'Mover', icon: 'directions_run' },
  { level: 10, label: 'Athlete', icon: 'sports_gymnastics' },
  { level: 20, label: 'Legend', icon: 'sports_martial_arts' },
];

const WEEKS = [
  { label: 'Nov 10', done: 3, planned: 3 },
  { label: 'Nov 17', done: 2, planned: 3 },
  { label: 'Nov 24', done: 3, planned: 3 },
  { label: 'This week', done: 2, planned: 3 },
];

function SettingRow({ icon, label, value, onClick, danger }: { icon: string; label: string; value?: string; onClick?: () => void; danger?: boolean }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex min-h-14 w-full items-center gap-3 px-4 text-start hover:bg-sunken">
        <Icon name={icon} className={danger ? 'text-bad' : 'text-ink-2'} />
        <span className={cn('min-w-0 flex-1 font-medium', danger ? 'text-bad' : 'text-ink')}>{label}</span>
        {value ? <span className="text-sm text-ink-3">{value}</span> : null}
        <Icon name="chevron_right" className="text-ink-3" />
      </button>
    </li>
  );
}

export function ProfileScreen() {
  const { s, set, jump } = useApp();
  const toast = useToast();
  const [style, setStyle] = useState('Calm');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const stage = [...AVATAR_STAGES].reverse().find((a) => s.level >= a.level) ?? AVATAR_STAGES[0]!;
  const nextStage = AVATAR_STAGES.find((a) => a.level > s.level);
  const week = s.weekDone;

  return (
    <PushedScreen title="You">
      <Card className="flex flex-col items-center text-center">
        <Ring value={s.xp / xpNeeded(s.level)} size={128} stroke={8} color="var(--c-xp)" label={`Level ${s.level}`}>
          <span className="flex size-24 items-center justify-center rounded-full bg-brand-soft text-on-brand-soft">
            <Icon name={stage.icon} size={56} fill />
          </span>
        </Ring>
        <h2 className="mt-3 text-2xl text-ink">
          {s.name} · Level {s.level}
        </h2>
        <p className="text-sm text-ink-3">
          {stage.label}
          {nextStage ? ` · evolves at level ${nextStage.level} into ${nextStage.label}` : ''}
        </p>
        <div className="mt-3 w-full">
          <Meter value={s.xp / xpNeeded(s.level)} color="var(--c-xp)" height={10} label="XP to next level" />
          <p className="tabular mt-1 text-sm text-ink-3">
            {s.xp} / {xpNeeded(s.level)} XP
          </p>
        </div>
      </Card>

      <Card className="mt-4">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-move-soft text-on-move-soft">
            <Icon name="local_fire_department" size={28} fill />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold text-ink">{s.streakWeeks}-week streak</p>
            <p className="text-sm text-ink-3">Hit 2 of 3 planned days to keep a week. Missing one day never breaks it.</p>
          </div>
        </div>
        <ul className="mt-4 grid grid-cols-4 gap-2">
          {WEEKS.map((w, i) => {
            const done = i === WEEKS.length - 1 ? week : w.done;
            const kept = done >= 2;
            return (
              <li key={w.label} className={cn('rounded-md p-2 text-center', kept ? 'bg-move-soft text-on-move-soft' : 'bg-sunken text-ink-3')}>
                <Icon name={kept ? 'check_circle' : 'radio_button_unchecked'} size={22} fill={kept} />
                <p className="tabular text-sm font-bold">
                  {done}/{w.planned}
                </p>
                <p className="text-[11px]">{w.label}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex items-center justify-between rounded-md bg-drink-soft px-3 py-2 text-sm text-on-drink-soft">
          <span className="flex items-center gap-2">
            <Icon name="ac_unit" size={20} /> {s.freezes} streak freeze saved
          </span>
          <span>Earn 1 every 4 weeks</span>
        </div>
      </Card>

      <SectionTitle title="Challenges" className="mt-4" />
      <Card>
        <div className="flex items-center justify-between">
          <p className="font-semibold text-ink">Step battle with friends</p>
          <span className="text-sm text-ink-3">3 days left</span>
        </div>
        <ol className="mt-3 space-y-2">
          {FRIENDS.map((f, i) => (
            <li key={f.name} className={cn('flex items-center gap-3 rounded-md px-2 py-1.5', f.name === 'You' && 'bg-brand-soft')}>
              <span className="tabular w-5 text-center font-bold text-ink-3">{i + 1}</span>
              <Avatar name={f.name === 'You' ? `${s.name} Khan` : f.name} size={36} />
              <span className="min-w-0 flex-1 font-medium text-ink">{f.name}</span>
              <span className="tabular text-sm font-semibold text-ink">{f.steps.toLocaleString()}</span>
            </li>
          ))}
        </ol>
      </Card>
      <Card className="mt-3">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-ink">December plank challenge</p>
          <span className="text-sm text-ink-3">Day 3 of 30</span>
        </div>
        <div className="mt-2">
          <Meter value={3 / 30} color="var(--c-move)" label="Plank challenge progress" />
        </div>
        <p className="mt-2 text-sm text-ink-3">12,408 people worldwide · 61% of the global goal</p>
      </Card>

      {!s.isPro ? (
        <div className="mt-4 rounded-lg p-4 text-white" style={{ background: 'linear-gradient(135deg, #593ec7, #30246c)' }}>
          <p className="font-display text-xl font-bold">Go Pro</p>
          <p className="mt-1 text-[15px] opacity-90">Max adapts your plan every week, logs meals from photos and unlocks every program.</p>
          <p className="tabular mt-2 text-sm opacity-90">Rs 1,100 a month or Rs 7,500 a year · 7 days free</p>
          <div className="mt-3">
            <PrimaryButton
              tone="xp"
              label="Start free trial"
              onClick={() => {
                set({ isPro: true });
                toast({ text: 'Pro trial started. Welcome!', icon: 'workspace_premium', undo: () => set({ isPro: false }) });
              }}
            />
          </div>
        </div>
      ) : null}

      <SectionTitle title="Coach style" className="mt-4" />
      <Segmented label="Coach style" value={style} onChange={setStyle} options={['Calm', 'Hype', 'Data nerd'].map((v) => ({ value: v, label: v }))} />

      <SectionTitle title="Settings" className="mt-4" />
      <ul className="divide-y divide-line-soft overflow-hidden rounded-lg bg-surface shadow-card">
        <SettingRow icon="straighten" label="Units" value="kg, cm" />
        <SettingRow icon="translate" label="Language" value="English · اردو" />
        <SettingRow icon="notifications" label="Reminders" value="Max 2 a day" />
        <SettingRow icon="watch" label="Connected devices" value="Health Connect" />
        <SettingRow icon="lock" label="Privacy and consent" />
        <SettingRow icon="download" label="Export my data" onClick={() => toast({ text: "We'll email your data export within 24 hours", icon: 'mail' })} />
        <SettingRow icon="delete_forever" label="Delete account" danger onClick={() => setConfirmDelete(true)} />
      </ul>
      <GhostButton label="Restart the demo from onboarding" icon="restart_alt" expand className="mt-6" onClick={() => jump({ stage: 'onboarding' })} />

      <Dialog
        inline
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete your account?"
        actions={
          <>
            <GhostButton label="Keep my account" onClick={() => setConfirmDelete(false)} />
            <button type="button" className="h-12 rounded-full bg-bad px-5 font-semibold text-on-bad" onClick={() => setConfirmDelete(false)}>
              Delete everything
            </button>
          </>
        }
      >
        This removes your workouts, meals, photos and coach history within 30 days. You can export your data first. This can't be undone.
      </Dialog>
    </PushedScreen>
  );
}
