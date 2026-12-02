import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';

/** Three round tick values inside [min, max]. */
function niceTicks(min: number, max: number): number[] {
  const raw = (max - min) / 3;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const first = Math.ceil(min / step) * step;
  return [first, first + step, first + step * 2].filter((t) => t <= max);
}

/** Width of an element, kept up to date. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export interface Point {
  label: string;
  value: number;
}

/**
 * Single-series line (or area) chart with a crosshair tooltip.
 * With `trend`, raw values become faint dots and the smoothed trend is the line (daily noise shouldn't discourage).
 */
export function LineChart({
  data,
  trend,
  color,
  height = 180,
  unit = '',
  area = false,
  format = (n: number) => n.toLocaleString(),
  label,
}: {
  data: Point[];
  trend?: number[];
  color: string;
  height?: number;
  unit?: string;
  area?: boolean;
  format?: (n: number) => string;
  label: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const all = [...data.map((d) => d.value), ...(trend ?? [])];
  const rawMin = Math.min(...all);
  const rawMax = Math.max(...all);
  const span = rawMax - rawMin || 1;
  const min = area ? 0 : rawMin - span * 0.15;
  const max = rawMax + span * 0.15;
  const ticks = niceTicks(min, max);
  const pad = { t: 12, r: 8, b: 24, l: Math.max(...ticks.map((t) => format(t).length)) * 7 + 14 };
  const w = Math.max(0, width - pad.l - pad.r);
  const h = height - pad.t - pad.b;
  const x = (i: number) => pad.l + (data.length < 2 ? 0 : (i / (data.length - 1)) * w);
  const y = (v: number) => pad.t + h - ((v - min) / (max - min)) * h;
  const path = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const line = path(data.map((d) => d.value));
  const every = Math.ceil(data.length / (width < 420 ? 4 : 7));

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left - pad.l) / (w || 1)) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };
  const hp = hover !== null ? data[hover] : undefined;

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {width > 0 ? (
        <svg width={width} height={height} role="img" aria-label={label} onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="touch-pan-y">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke="var(--c-line-soft)" />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--c-ink-3)" className="tabular">
                {format(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) =>
            i % every === 0 ? (
              <text key={d.label} x={x(i)} y={height - 6} textAnchor="middle" fontSize="11" fill="var(--c-ink-3)">
                {d.label}
              </text>
            ) : null,
          )}
          {area ? <path d={`${line}L${x(data.length - 1)},${pad.t + h}L${x(0)},${pad.t + h}Z`} fill={color} opacity={0.14} /> : null}
          {trend ? (
            <>
              {data.map((d, i) => (
                <circle key={d.label + i} cx={x(i)} cy={y(d.value)} r={data.length > 120 ? 1.5 : 2.5} fill={color} opacity={0.3} />
              ))}
              <path d={path(trend)} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            </>
          ) : (
            <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          )}
          {hp && hover !== null ? (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + h} stroke="var(--c-line-strong)" strokeDasharray="3 3" />
              <circle cx={x(hover)} cy={y(hp.value)} r={5} fill={color} stroke="var(--c-surface)" strokeWidth={2} />
            </g>
          ) : null}
        </svg>
      ) : null}
      {hp && hover !== null ? (
        <div
          className="pointer-events-none absolute top-0 rounded-md bg-inverse px-2.5 py-1.5 text-xs text-ink-inverse shadow-pop"
          style={{ left: Math.min(Math.max(x(hover) - 50, 0), width - 110), minWidth: 100 }}
        >
          <div className="opacity-80">{hp.label}</div>
          <div className="tabular text-sm font-semibold">
            {format(hp.value)} {unit}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Horizontal bars as HTML rows: label, bar, value. Single hue. */
export function BarList({ rows, color, format = (n: number) => n.toLocaleString(), max }: { rows: Point[]; color: string; format?: (n: number) => string; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm" title={`${r.label}: ${format(r.value)}`}>
          <span className="truncate text-ink-2">{r.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-sunken">
            <span className="block h-full rounded-full" style={{ width: `${(r.value / top) * 100}%`, background: color }} />
          </span>
          <span className="tabular text-end font-semibold text-ink">{format(r.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Vertical bars for a week (steps, minutes). Today's bar is full strength, others softer. */
export function WeekBars({ values, labels, color, goal, unit, todayIndex }: { values: number[]; labels: string[]; color: string; goal?: number; unit: string; todayIndex: number }) {
  const top = Math.max(...values, goal ?? 0, 1);
  return (
    <div className="flex h-32 items-end gap-2" role="img" aria-label={`This week: ${values.map((v, i) => `${labels[i]} ${v} ${unit}`).join(', ')}`}>
      {values.map((v, i) => (
        <div key={labels[i]} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${labels[i]}: ${v.toLocaleString()} ${unit}`}>
          <div className="relative flex w-full flex-1 items-end justify-center">
            {goal ? <span className="absolute inset-x-0 border-t border-dashed border-line-strong" style={{ bottom: `${(goal / top) * 100}%` }} /> : null}
            <span className="w-full max-w-7 rounded-t-[4px]" style={{ height: `${Math.max(4, (v / top) * 100)}%`, background: color, opacity: i === todayIndex ? 1 : 0.55 }} />
          </div>
          <span className={`text-xs ${i === todayIndex ? 'font-bold text-ink' : 'text-ink-3'}`}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
