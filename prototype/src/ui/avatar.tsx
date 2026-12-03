import { cn } from './cn';

const HUES = ['bg-brand-soft text-on-brand-soft', 'bg-move-soft text-on-move-soft', 'bg-eat-soft text-on-eat-soft', 'bg-drink-soft text-on-drink-soft', 'bg-xp-soft text-on-xp-soft'];

/** Initials avatar; the hue comes from the name so a person keeps one colour. */
export function Avatar({ name, size = 40, ring = false, className }: { name: string; size?: number; ring?: boolean; className?: string }) {
  const initials = name
    .split(' ')
    .map((p) => p[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const hue = HUES[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % HUES.length];
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-bold', hue, ring && 'ring-2 ring-brand ring-offset-2 ring-offset-canvas', className)}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
