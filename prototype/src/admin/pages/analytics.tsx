import { useState } from 'react';

import { AI_COST, COHORTS, FEATURE_USE, FUNNEL } from '../../data/admin';
import { BarList, LineChart } from '../../ui/chart';
import { Segmented } from '../../ui/chip';
import { PageHeader, Panel, StatCard, td, th } from '../kit';

const WEEKS = 9;
/** Above this share the cell is dark enough to need light text. */
const DARK_CELL_PCT = 50;

export function AnalyticsPage() {
  const [range, setRange] = useState('8w');
  return (
    <>
      <PageHeader
        title="Analytics"
        description="Retention is the number that matters most: most fitness apps lose the majority of people in month one."
        actions={
          <Segmented
            label="Range"
            className="w-72"
            value={range}
            onChange={setRange}
            options={[
              { value: '4w', label: '4 weeks' },
              { value: '8w', label: '8 weeks' },
              { value: '12w', label: '12 weeks' },
            ]}
          />
        }
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Day-1 retention" value="72%" icon="looks_one" tone="brand" trend={{ text: '3 pts', good: true }} hint="since the first-win step" />
        <StatCard label="Workouts per active user" value="2.6 / wk" icon="fitness_center" tone="move" trend={{ text: '0.2', good: true }} />
        <StatCard label="Trial to paid" value="31%" icon="workspace_premium" tone="xp" trend={{ text: '1 pt', good: false }} hint="7-day trial" />
        <StatCard label="AI cost per Pro user" value="$0.29 / wk" icon="memory" tone="info" trend={{ text: '$0.12 lower', good: true }} hint="Haiku for quick replies" />
      </div>

      <Panel title="Weekly retention by sign-up week" className="mt-4" flush>
        <div className="overflow-x-auto p-4">
          <table className="w-full min-w-[720px] border-separate border-spacing-1">
            <thead>
              <tr>
                <th className={th}>Signed up</th>
                <th className={th}>People</th>
                {Array.from({ length: WEEKS }, (_, i) => (
                  <th key={i} className={`${th} text-center`}>
                    Wk {i}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COHORTS.map((c) => (
                <tr key={c.week}>
                  <td className={`${td} font-semibold whitespace-nowrap text-ink`}>{c.week}</td>
                  <td className={`${td} tabular`}>{c.size.toLocaleString()}</td>
                  {Array.from({ length: WEEKS }, (_, i) => {
                    const v = c.kept[i];
                    return (
                      <td
                        key={i}
                        title={v === undefined ? 'Not yet' : `${c.week} cohort, week ${i}: ${v}% still active`}
                        className="tabular h-10 rounded-[6px] text-center text-sm font-semibold"
                        style={v === undefined ? undefined : { background: `color-mix(in oklab, var(--c-brand) ${v}%, var(--c-surface))`, color: v > DARK_CELL_PCT ? 'var(--c-on-brand)' : 'var(--c-ink)' }}
                      >
                        {v === undefined ? '' : `${v}%`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-ink-3">Darker means more people still active. Newer cohorts keep more people in weeks 1 and 2 since the onboarding change on 26 Oct.</p>
        </div>
      </Panel>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title="Onboarding funnel">
          <BarList rows={FUNNEL} color="var(--c-brand)" />
        </Panel>
        <Panel title="Weekly actives using each feature">
          <BarList rows={FEATURE_USE} color="var(--c-move)" format={(n) => `${n}%`} max={100} />
        </Panel>
        <Panel title="AI coach cost per Pro user, weekly">
          <LineChart data={AI_COST} color="var(--c-drink)" height={200} unit="USD" format={(n) => `$${n.toFixed(2)}`} label="AI coach cost per Pro user per week" />
        </Panel>
      </div>
    </>
  );
}
