import type { ReactNode } from 'react';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** One progress ring. `value` is 0..1. The caller always shows the number too. */
export function Ring({
  value,
  size = 64,
  stroke = 8,
  color,
  track = 'var(--c-sunken)',
  children,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color: string;
  track?: string;
  children?: ReactNode;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} role={label ? 'img' : undefined} aria-label={label}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c * clamp01(value)} ${c}`}
          style={{ transition: 'stroke-dasharray 400ms cubic-bezier(0.2, 0, 0, 1)' }}
        />
      </svg>
      {children ? <span className="relative flex flex-col items-center">{children}</span> : null}
    </span>
  );
}

export interface RingSpec {
  key: string;
  value: number;
  color: string;
}

/** Three nested rings (Move outside, Eat, Drink inside), like the Today dashboard. */
export function ActivityRings({ rings, size = 152, stroke = 14, label }: { rings: RingSpec[]; size?: number; stroke?: number; label: string }) {
  const gap = 3;
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      {rings.map((ring, i) => {
        const s = size - i * (stroke + gap) * 2;
        return (
          <span key={ring.key} className="absolute" style={{ inset: i * (stroke + gap) }}>
            <Ring value={ring.value} size={s} stroke={stroke} color={ring.color} track={`color-mix(in oklab, ${ring.color} 16%, transparent)`} />
          </span>
        );
      })}
    </span>
  );
}

/** A thin horizontal meter. */
export function Meter({ value, color, height = 8, label }: { value: number; color: string; height?: number; label?: string }) {
  return (
    <span className="block w-full overflow-hidden rounded-full bg-sunken" style={{ height }} role={label ? 'progressbar' : undefined} aria-label={label} aria-valuenow={Math.round(clamp01(value) * 100)} aria-valuemin={0} aria-valuemax={100}>
      <span className="block h-full rounded-full transition-[width] duration-[400ms] ease-standard" style={{ width: `${clamp01(value) * 100}%`, background: color }} />
    </span>
  );
}
