import { DAU, FUNNEL, REPORTS, USERS } from '../../data/admin';
import { EXERCISES } from '../../data/exercises';
import { Avatar } from '../../ui/avatar';
import { BarList, LineChart } from '../../ui/chart';
import { Icon } from '../../ui/icon';
import type { AdminPage } from '../admin-app';
import { Badge, PageHeader, Panel, StatCard } from '../kit';

const QUEUES: Array<{ label: string; count: number; icon: string; page: AdminPage; tone: 'warn' | 'bad' | 'info' }> = [
  { label: 'AI safety flags to review', count: REPORTS.filter((r) => r.kind === 'AI safety').length, icon: 'health_and_safety', page: 'moderation', tone: 'bad' },
  { label: 'Community reports', count: REPORTS.filter((r) => r.kind !== 'AI safety').length, icon: 'flag', page: 'moderation', tone: 'warn' },
  { label: 'Exercises waiting for a Pro 3D clip', count: EXERCISES.filter((e) => e.model === 'pro').length, icon: 'view_in_ar', page: 'content', tone: 'info' },
  { label: 'Foods waiting for review', count: 3, icon: 'restaurant', page: 'content', tone: 'info' },
];

export function OverviewPage({ go }: { go: (p: AdminPage) => void }) {
  const today = DAU[DAU.length - 1]?.value ?? 0;
  return (
    <>
      <PageHeader title="Good evening" description="Thursday 3 December. Sign-ups are up and the first-week fix is working: day-2 return is the best it has been." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active today" value={today.toLocaleString()} icon="person_play" tone="brand" trend={{ text: '4.2%', good: true }} hint="vs last Thursday" />
        <StatCard label="New sign-ups, 7 days" value="3,912" icon="person_add" tone="eat" trend={{ text: '2.9%', good: true }} hint="vs previous week" />
        <StatCard label="Day-30 retention" value="23.8%" icon="event_repeat" tone="drink" trend={{ text: '1.6 pts', good: true }} hint="target 20%" />
        <StatCard label="Pro subscribers" value="2,140" icon="workspace_premium" tone="xp" trend={{ text: '38', good: true }} hint="this week · MRR $14,980" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title="Daily active users, last 30 days" className="xl:col-span-2" action={<span className="text-xs text-ink-3">Hover for values</span>}>
          <LineChart data={DAU} color="var(--c-brand)" area height={240} label="Daily active users over the last 30 days" />
        </Panel>
        <Panel title="Needs attention" flush>
          <ul className="divide-y divide-line-soft">
            {QUEUES.map((q) => (
              <li key={q.label}>
                <button type="button" onClick={() => go(q.page)} className="flex min-h-14 w-full items-center gap-3 px-4 text-start hover:bg-sunken">
                  <Icon name={q.icon} className="text-ink-2" />
                  <span className="min-w-0 flex-1 text-sm text-ink">{q.label}</span>
                  <Badge tone={q.tone}>{q.count}</Badge>
                  <Icon name="chevron_right" size={20} className="text-ink-3" />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Onboarding funnel, last 7 days" action={<span className="text-xs text-ink-3">of 10,000 installs</span>}>
          <BarList rows={FUNNEL} color="var(--c-brand)" />
          <p className="mt-3 text-xs text-ink-3">Biggest drop: plan reveal to first win (26%). Worth testing a shorter starter.</p>
        </Panel>
        <Panel title="Newest people" flush>
          <ul className="divide-y divide-line-soft">
            {USERS.slice(0, 5).map((u) => (
              <li key={u.id} className="flex items-center gap-3 px-4 py-2.5">
                <Avatar name={u.name} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{u.name}</p>
                  <p className="truncate text-xs text-ink-3">
                    {u.goal} · {u.city}
                  </p>
                </div>
                <Badge tone={u.plan === 'Pro' ? 'xp' : u.plan === 'Trial' ? 'brand' : 'neutral'}>{u.plan}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
