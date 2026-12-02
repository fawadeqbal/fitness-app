import { useState } from 'react';

import { USERS, type AdminUser, type Plan } from '../../data/admin';
import { Avatar } from '../../ui/avatar';
import { cn } from '../../ui/cn';
import { Chip } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { Dialog } from '../../ui/sheet';
import { useToast } from '../../ui/toast';
import { Badge, Btn, Drawer, Empty, PageHeader, Panel, SearchBox, td, th } from '../kit';

type Filter = 'All' | Plan | 'Flagged';
const PAGE_SIZE = 10;

const planTone = (p: Plan) => (p === 'Pro' ? 'xp' : p === 'Trial' ? 'brand' : 'neutral');
const statusTone = (s: AdminUser['status']) => (s === 'Active' ? 'ok' : s === 'Flagged' ? 'warn' : 'bad');

function UserDrawer({ user, onClose, onChange }: { user: AdminUser | null; onClose: () => void; onChange: (u: AdminUser) => void }) {
  const toast = useToast();
  const [confirm, setConfirm] = useState<'suspend' | 'delete' | null>(null);
  if (!user) return null;
  const stats = [
    { label: 'Level', value: user.level },
    { label: 'Streak', value: `${user.streakWeeks} wk` },
    { label: 'Workouts, 30 d', value: user.workouts30d },
    { label: 'Meals, 30 d', value: user.meals30d },
  ];
  const suspended = user.status === 'Suspended';
  return (
    <Drawer
      open
      onClose={onClose}
      title={user.name}
      footer={
        <>
          <Btn variant="ghost" icon="download" onClick={() => toast({ text: `Data export for ${user.name} queued`, icon: 'download' })}>
            Export data
          </Btn>
          <Btn variant="secondary" icon={suspended ? 'lock_open' : 'block'} onClick={() => (suspended ? onChange({ ...user, status: 'Active' }) : setConfirm('suspend'))}>
            {suspended ? 'Restore' : 'Suspend'}
          </Btn>
          <Btn variant="danger" icon="delete" onClick={() => setConfirm('delete')}>
            Delete
          </Btn>
        </>
      }
    >
      <div className="flex items-center gap-3">
        <Avatar name={user.name} size={56} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{user.email}</p>
          <p className="text-sm text-ink-3">
            {user.city} · joined {user.joined} · id {user.id}
          </p>
          <div className="mt-1 flex gap-1.5">
            <Badge tone={planTone(user.plan)}>{user.plan}</Badge>
            <Badge tone={statusTone(user.status)} dot>
              {user.status}
            </Badge>
          </div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-md bg-sunken p-3">
            <p className="tabular text-lg font-semibold text-ink">{s.value}</p>
            <p className="text-xs text-ink-3">{s.label}</p>
          </div>
        ))}
      </div>
      <h3 className="mt-6 mb-2 font-sans text-sm font-semibold text-ink">Plan</h3>
      <div className="rounded-md border border-line-soft p-3 text-sm text-ink-2">
        <p>
          <strong className="text-ink">Beginner Full Body</strong>, week 2 of 4 · goal: {user.goal.toLowerCase()} · coach style: calm
        </p>
        <p className="mt-1 text-ink-3">Last plan change accepted 30 Nov (squat 10 to 12 kg).</p>
      </div>
      <h3 className="mt-6 mb-2 font-sans text-sm font-semibold text-ink">Subscription</h3>
      <div className="flex items-center justify-between gap-3 rounded-md border border-line-soft p-3">
        <p className="text-sm text-ink-2">{user.plan === 'Free' ? 'Free plan. Grant Pro for support cases or creators.' : `${user.plan} via Google Play, renews 2 Jan 2027.`}</p>
        <Btn
          variant="secondary"
          icon="workspace_premium"
          onClick={() => {
            const prev = user;
            onChange({ ...user, plan: user.plan === 'Free' ? 'Pro' : 'Free' });
            toast({ text: user.plan === 'Free' ? 'Pro granted for 30 days' : 'Pro removed', icon: 'workspace_premium', undo: () => onChange(prev) });
          }}
        >
          {user.plan === 'Free' ? 'Grant Pro' : 'Remove Pro'}
        </Btn>
      </div>
      <h3 className="mt-6 mb-2 font-sans text-sm font-semibold text-ink">Health data</h3>
      <p className="rounded-md bg-sunken p-3 text-sm text-ink-3">
        <Icon name="lock" size={16} className="me-1 align-[-3px]" />
        Weight, meals, photos and coach chats are hidden from staff. Access needs a support ticket and the user's consent, and is logged.
      </p>

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === 'delete' ? `Delete ${user.name}?` : `Suspend ${user.name}?`}
        actions={
          <>
            <Btn variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Btn>
            <Btn
              variant="danger"
              onClick={() => {
                if (confirm === 'suspend') {
                  onChange({ ...user, status: 'Suspended' });
                  toast({ text: `${user.name} suspended`, icon: 'block', undo: () => onChange(user) });
                } else {
                  toast({ text: `Deletion of ${user.name} scheduled (30 days)`, icon: 'delete' });
                  onClose();
                }
                setConfirm(null);
              }}
            >
              {confirm === 'delete' ? 'Delete account' : 'Suspend'}
            </Btn>
          </>
        }
      >
        {confirm === 'delete'
          ? 'All their data is erased within 30 days, as the privacy policy promises. Their subscription is cancelled. This cannot be undone.'
          : 'They will be signed out and cannot sign in until restored. Their streak is frozen, not lost.'}
      </Dialog>
    </Drawer>
  );
}

export function UsersPage() {
  const [users, setUsers] = useState(USERS);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const list = users.filter((u) => {
    const text = `${u.name} ${u.email} ${u.city}`.toLowerCase();
    const okFilter = filter === 'All' || (filter === 'Flagged' ? u.status !== 'Active' : u.plan === filter);
    return okFilter && text.includes(q.trim().toLowerCase());
  });
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const shown = list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const open = users.find((u) => u.id === openId) ?? null;

  return (
    <>
      <PageHeader title="Users" description="48,213 people. Showing a sample of 36 in this prototype." actions={<Btn icon="download">Export CSV</Btn>} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={(v) => (setQ(v), setPage(0))} placeholder="Search name, email or city" />
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Free', 'Trial', 'Pro', 'Flagged'] as const).map((f) => (
            <Chip key={f} label={f} selected={filter === f} onClick={() => (setFilter(f), setPage(0))} className="h-9 px-3" />
          ))}
        </div>
      </div>
      <Panel flush>
        {shown.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="border-b border-line-soft">
                <tr>
                  <th className={th}>Person</th>
                  <th className={th}>Plan</th>
                  <th className={th}>Goal</th>
                  <th className={cn(th, 'text-end')}>Streak</th>
                  <th className={cn(th, 'text-end')}>Workouts, 30 d</th>
                  <th className={th}>Last active</th>
                  <th className={th}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {shown.map((u) => (
                  <tr key={u.id} className="cursor-pointer hover:bg-sunken" onClick={() => setOpenId(u.id)}>
                    <td className={td}>
                      <button type="button" className="flex items-center gap-2.5 text-start" onClick={() => setOpenId(u.id)}>
                        <Avatar name={u.name} size={32} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-ink">{u.name}</span>
                          <span className="block text-xs text-ink-3">{u.email}</span>
                        </span>
                      </button>
                    </td>
                    <td className={td}>
                      <Badge tone={planTone(u.plan)}>{u.plan}</Badge>
                    </td>
                    <td className={td}>{u.goal}</td>
                    <td className={cn(td, 'tabular text-end')}>{u.streakWeeks} wk</td>
                    <td className={cn(td, 'tabular text-end')}>{u.workouts30d}</td>
                    <td className={cn(td, 'whitespace-nowrap')}>{u.lastActive}</td>
                    <td className={td}>
                      <Badge tone={statusTone(u.status)} dot>
                        {u.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty icon="person_search" title="No one matches" note="Try another name or clear the filters." action={<Btn onClick={() => (setQ(''), setFilter('All'))}>Clear filters</Btn>} />
        )}
        <div className="flex items-center justify-between gap-3 border-t border-line-soft px-4 py-2 text-sm text-ink-3">
          <span className="tabular">
            {list.length ? `${page * PAGE_SIZE + 1}–${Math.min(list.length, (page + 1) * PAGE_SIZE)} of ${list.length}` : '0 results'}
          </span>
          <span className="flex gap-1">
            <Btn variant="ghost" icon="chevron_left" onClick={() => setPage(Math.max(0, page - 1))}>
              Prev
            </Btn>
            <Btn variant="ghost" onClick={() => setPage(Math.min(pages - 1, page + 1))}>
              Next <Icon name="chevron_right" size={18} />
            </Btn>
          </span>
        </div>
      </Panel>
      <UserDrawer key={openId ?? 'none'} user={open} onClose={() => setOpenId(null)} onChange={(u) => setUsers((all) => all.map((x) => (x.id === u.id ? u : x)))} />
    </>
  );
}
