import { Icon } from '../ui/icon';

/** Max, the coach: a soft violet orb with a spark. Stands in for the animated character. */
export function CoachMark({ size = 40, talking = false }: { size?: number; talking?: boolean }) {
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center rounded-full text-on-brand" style={{ width: size, height: size, background: 'var(--grad-brand)', boxShadow: size > 60 ? 'var(--glow-brand)' : undefined }} aria-hidden>
      {talking ? <span className="absolute inset-0 rounded-full ring-4 ring-brand/30" style={{ animation: 'pulse-ring 1.6s ease-in-out infinite' }} /> : null}
      <Icon name="bolt" size={size * 0.5} fill />
    </span>
  );
}
