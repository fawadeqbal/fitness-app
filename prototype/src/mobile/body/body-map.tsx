import type { KeyboardEvent } from 'react';

import { MUSCLES, type MuscleId } from '../../data/muscles';

type Side = 'front' | 'back';

/** Left-side shapes (viewer's left); the right side is the mirror image. viewBox 0 0 200 410. */
const SHAPES: Record<Side, Partial<Record<MuscleId, string[]>>> = {
  front: {
    shoulders: ['M71,71C58,71 49,82 49,97C49,104 52,109 57,110C61,99 68,90 79,84C80,77 77,71 71,71Z'],
    chest: ['M98,79L82,79C71,84 64,95 64,108C71,119 86,121 98,117Z'],
    biceps: ['M53,113C48,124 47,138 50,150C56,153 62,151 65,147C67,134 65,121 61,111C58,109 55,110 53,113Z'],
    forearms: ['M50,155C46,170 44,186 44,198C48,201 52,201 56,199C61,185 64,170 65,152C60,155 55,156 50,155Z'],
    abs: ['M87,122h11v16h-11z', 'M87,141h11v16h-11z', 'M87,160h11v16h-11z', 'M88,179h10v20h-10z'],
    obliques: ['M84,123C75,125 69,135 69,149C69,165 73,181 82,198L84,198Z'],
    quads: ['M79,208C69,222 65,250 67,280C69,296 74,304 81,304C87,300 93,289 96,270C98,250 98,227 96,211Z'],
    calves: ['M73,326C69,346 69,370 73,390L84,390C88,370 90,346 88,326C84,323 77,323 73,326Z'],
  },
  back: {
    traps: ['M100,61L100,112C93,101 85,90 73,80C81,73 90,67 100,61Z'],
    shoulders: ['M71,71C58,71 49,82 49,97C49,104 52,109 57,110C61,99 68,90 77,83C77,77 76,72 71,71Z'],
    lats: ['M98,114C88,109 79,97 71,90C66,104 66,124 72,140C80,152 90,160 98,165Z'],
    triceps: ['M53,113C48,124 47,138 50,150C56,153 62,151 65,147C67,134 65,121 61,111C58,109 55,110 53,113Z'],
    forearms: ['M50,155C46,170 44,186 44,198C48,201 52,201 56,199C61,185 64,170 65,152C60,155 55,156 50,155Z'],
    lowerBack: ['M98,168C90,166 84,168 82,172L82,198L98,198Z'],
    glutes: ['M98,202C86,200 74,206 70,218C68,234 76,248 90,248C96,246 98,240 98,232Z'],
    hamstrings: ['M72,252C68,272 68,290 72,304C78,308 88,306 94,300C96,284 96,267 94,252C86,254 78,254 72,252Z'],
    calves: ['M71,324C65,340 66,358 74,368C80,370 84,364 86,358C90,346 90,333 86,324C81,321 75,321 71,324Z'],
  },
};

/** Parts that are not muscles: drawn in the neutral tone so the figure reads as a body. */
const FRAME =
  'M100,12C88,12 80,22 80,36C80,48 87,57 93,59L92,69L108,69L107,59C113,57 120,48 120,36C120,22 112,12 100,12Z' +
  'M42,203C38,209 38,218 42,224C46,228 52,227 55,222C57,215 56,207 55,202Z' +
  'M158,203C162,209 162,218 158,224C154,228 148,227 145,222C143,215 144,207 145,202Z' +
  'M82,198L118,198L120,206C112,210 104,212 100,212C96,212 88,210 80,206Z' +
  'M74,306C72,312 72,320 75,324L88,324C91,318 91,310 88,305Z' +
  'M126,306C128,312 128,320 125,324L112,324C109,318 109,310 112,305Z' +
  'M72,392C68,398 68,404 74,406L88,406C90,401 88,396 85,392Z' +
  'M128,392C132,398 132,404 126,406L112,406C110,401 112,396 115,392Z';

export type BodyMode = { kind: 'select'; selected: MuscleId[]; avoid?: MuscleId[] } | { kind: 'heat'; levels: Partial<Record<MuscleId, number>> } | { kind: 'demo'; primary: MuscleId[]; secondary: MuscleId[] };

function fillFor(id: MuscleId, mode: BodyMode): string {
  if (mode.kind === 'select') return mode.selected.includes(id) ? 'var(--c-brand)' : mode.avoid?.includes(id) ? 'var(--c-xp)' : 'var(--c-heat-0)';
  if (mode.kind === 'heat') return `var(--c-heat-${mode.levels[id] ?? 0})`;
  if (mode.primary.includes(id)) return 'var(--c-move)';
  if (mode.secondary.includes(id)) return 'var(--c-heat-2)';
  return 'var(--c-heat-0)';
}

/** Interactive muscle map. Every muscle is a labelled button; the searchable muscle list is the non-visual alternative. */
export function BodyMap({
  side,
  mode,
  onTap,
  height = 360,
  pulse = false,
}: {
  side: Side;
  mode: BodyMode;
  onTap?: (id: MuscleId) => void;
  height?: number;
  pulse?: boolean;
}) {
  const shapes = SHAPES[side];
  const ids = Object.keys(shapes) as MuscleId[];
  const key = (id: MuscleId) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTap?.(id);
    }
  };
  return (
    <svg viewBox="0 0 200 410" style={{ height }} className="mx-auto block w-auto max-w-full select-none" role={onTap ? 'group' : 'img'} aria-label={`Body, ${side} view`}>
      <path d={FRAME} fill="var(--c-heat-0)" opacity={0.7} />
      {ids.map((id) => {
        const fill = fillFor(id, mode);
        const isLit = mode.kind === 'demo' && mode.primary.includes(id);
        const muscle = MUSCLES[id];
        return (
          <g
            key={id}
            role={onTap ? 'button' : undefined}
            tabIndex={onTap ? 0 : undefined}
            aria-label={onTap ? muscle.name : undefined}
            onClick={onTap ? () => onTap(id) : undefined}
            onKeyDown={onTap ? key(id) : undefined}
            className={onTap ? 'cursor-pointer outline-none [&:focus-visible>path]:stroke-[var(--c-focus)] [&:focus-visible>path]:stroke-[3] [&:hover>path]:brightness-110' : undefined}
            style={isLit && pulse ? { animation: 'pulse-ring 1.6s ease-in-out infinite' } : undefined}
          >
            {(shapes[id] ?? []).map((d) => (
              <g key={d}>
                <path d={d} fill={fill} stroke="var(--c-surface)" strokeWidth={1.5} style={{ transition: 'fill 250ms' }} />
                <path d={d} fill={fill} stroke="var(--c-surface)" strokeWidth={1.5} transform="matrix(-1 0 0 1 200 0)" style={{ transition: 'fill 250ms' }} />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export const HEAT_WORDS = ['Not yet', 'Light', 'Solid', 'Hard', 'Max'] as const;

/** Legend with words, so the heat map never relies on colour alone. */
export function HeatLegend() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-ink-2">
      {HEAT_WORDS.map((w, i) => (
        <li key={w} className="flex items-center gap-1.5">
          <span className="size-3 rounded-[4px]" style={{ background: `var(--c-heat-${i})` }} aria-hidden />
          {w}
        </li>
      ))}
    </ul>
  );
}
