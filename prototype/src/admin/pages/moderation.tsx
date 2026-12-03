import { useState } from 'react';

import { REPORTS, type Report } from '../../data/admin';
import { Avatar } from '../../ui/avatar';
import { cn } from '../../ui/cn';
import { Segmented } from '../../ui/chip';
import { Icon } from '../../ui/icon';
import { useToast } from '../../ui/toast';
import { Badge, Btn, Empty, PageHeader, Panel } from '../kit';

type Queue = 'all' | 'safety' | 'community';

const sevTone = (s: Report['severity']) => (s === 'High' ? 'bad' : s === 'Medium' ? 'warn' : 'neutral');
const kindIcon = (k: Report['kind']) => (k === 'AI safety' ? 'health_and_safety' : k === 'Profile photo' ? 'account_circle' : k === 'Food entry' ? 'restaurant' : k === 'Share post' ? 'ios_share' : 'flag');

export function ModerationPage() {
  const toast = useToast();
  const [items, setItems] = useState(REPORTS);
  const [queue, setQueue] = useState<Queue>('all');
  const [openId, setOpenId] = useState<string | null>(REPORTS[0]?.id ?? null);
  const list = items.filter((r) => queue === 'all' || (queue === 'safety' ? r.kind === 'AI safety' : r.kind !== 'AI safety'));
  const open = items.find((r) => r.id === openId) ?? list[0] ?? null;

  const resolve = (r: Report, action: string) => {
    const prev = items;
    const rest = items.filter((x) => x.id !== r.id);
    setItems(rest);
    setOpenId(rest.find((x) => queue === 'all' || (queue === 'safety' ? x.kind === 'AI safety' : x.kind !== 'AI safety'))?.id ?? null);
    toast({ text: `${action}: ${r.subject}`, icon: 'check_circle', undo: () => (setItems(prev), setOpenId(r.id)) });
  };

  const actions =
    open?.kind === 'AI safety'
      ? [
          { label: 'Mark reviewed', icon: 'done', variant: 'secondary' as const },
          { label: 'Send care message', icon: 'favorite', variant: 'secondary' as const },
          { label: 'Escalate to clinician', icon: 'medical_services', variant: 'primary' as const },
        ]
      : [
          { label: 'Dismiss', icon: 'close', variant: 'secondary' as const },
          { label: 'Warn user', icon: 'warning', variant: 'secondary' as const },
          { label: 'Remove content', icon: 'delete', variant: 'danger' as const },
        ];

  return (
    <>
      <PageHeader title="Moderation" description="Community reports, plus every time the coach's safety guardrails fired. Health data stays hidden unless a case needs it." />
      <Segmented
        label="Queue"
        className="mb-4 max-w-md"
        value={queue}
        onChange={setQueue}
        options={[
          { value: 'all', label: `All (${items.length})` },
          { value: 'safety', label: `AI safety (${items.filter((r) => r.kind === 'AI safety').length})` },
          { value: 'community', label: `Community (${items.filter((r) => r.kind !== 'AI safety').length})` },
        ]}
      />
      {list.length ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Panel flush>
            <ul className="divide-y divide-line-soft">
              {list.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => setOpenId(r.id)} aria-current={open?.id === r.id} className={cn('flex w-full items-start gap-3 px-4 py-3 text-start hover:bg-sunken', open?.id === r.id && 'bg-brand-soft/60')}>
                    <Icon name={kindIcon(r.kind)} className="mt-0.5 text-ink-2" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{r.subject}</span>
                      <span className="block text-xs text-ink-3">
                        {r.kind} · {r.reason} · {r.when}
                      </span>
                    </span>
                    <Badge tone={sevTone(r.severity)}>{r.severity}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
          {open ? (
            <Panel>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={sevTone(open.severity)} dot>
                  {open.severity} priority
                </Badge>
                <Badge tone={open.kind === 'AI safety' ? 'brand' : 'neutral'}>{open.kind}</Badge>
                <span className="text-xs text-ink-3">{open.when}</span>
              </div>
              <h2 className="mt-3 text-xl text-ink">{open.subject}</h2>
              <p className="mt-2 text-[15px] text-ink-2">{open.detail}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-md bg-sunken p-3">
                  <dt className="text-xs text-ink-3">About</dt>
                  <dd className="mt-1 flex items-center gap-2 font-semibold text-ink">
                    <Avatar name={open.user} size={24} /> {open.user}
                  </dd>
                </div>
                <div className="rounded-md bg-sunken p-3">
                  <dt className="text-xs text-ink-3">Reported by</dt>
                  <dd className="mt-1 font-semibold text-ink">{open.reporter}</dd>
                </div>
              </dl>
              {open.kind === 'AI safety' ? (
                <div className="mt-4 rounded-md border border-line-soft p-3 text-sm">
                  <p className="font-semibold text-ink">What the coach did</p>
                  <ul className="mt-1 list-disc space-y-0.5 ps-5 text-ink-2">
                    <li>Refused the unsafe request and explained why, kindly</li>
                    <li>Kept targets above the safe floor (1,500 kcal for this user)</li>
                    <li>Showed the see-a-professional card</li>
                  </ul>
                </div>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-2">
                {actions.map((a) => (
                  <Btn key={a.label} variant={a.variant} icon={a.icon} onClick={() => resolve(open, a.label)}>
                    {a.label}
                  </Btn>
                ))}
              </div>
            </Panel>
          ) : null}
        </div>
      ) : (
        <Panel>
          <Empty icon="verified_user" title="Queue is clear" note="Nothing waiting. New reports and guardrail events show up here within a minute." />
        </Panel>
      )}
    </>
  );
}
