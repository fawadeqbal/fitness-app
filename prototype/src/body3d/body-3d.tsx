import { useEffect, useRef, useSyncExternalStore } from 'react';

import { MUSCLES, type MuscleId } from '../data/muscles';
import { cn } from '../ui/cn';
import { Icon } from '../ui/icon';
import { BodyMap, type BodyMode } from '../mobile/body/body-map';
import { attach, detach, getStatus, load, subscribe, update, type PlayerScene } from './player';

export type Body3DMode = BodyMode | { kind: 'exercise'; exerciseId: string; primary: MuscleId[]; secondary: MuscleId[] };

const toScene = (mode: Body3DMode, side: 'front' | 'back', onTap?: (id: MuscleId) => void, shape?: { heightCm: number; weightKg: number }): PlayerScene => {
  if (mode.kind === 'exercise') return { ...mode, side };
  if (mode.kind === 'select') return { kind: 'select', selected: mode.selected, avoid: mode.avoid, onTap, side };
  if (mode.kind === 'heat') return { kind: 'heat', levels: mode.levels, side };
  return { kind: 'highlight', primary: mode.primary, secondary: mode.secondary, side, shape };
};

const describe = (mode: Body3DMode): string => {
  const names = (ids: MuscleId[]) => ids.map((m) => MUSCLES[m].name).join(', ') || 'none';
  if (mode.kind === 'select') return `Selected: ${names(mode.selected)}${mode.avoid?.length ? `. Sore: ${names(mode.avoid)}` : ''}`;
  if (mode.kind === 'heat') return 'Muscles trained this week';
  return `Main muscles: ${names(mode.primary)}`;
};

/**
 * The 3D body, everywhere the app shows a body. One shared player renders it (see player.js);
 * until the body has downloaded (once, then it is kept on the device) the 2D map stands in,
 * with progress. With `onTap`, a list of muscle buttons gives keyboard and screen-reader users
 * the same choice as tapping the body.
 */
export function Body3D({
  mode,
  side = 'front',
  onTap,
  height = 360,
  shape,
  className,
}: {
  mode: Body3DMode;
  side?: 'front' | 'back';
  onTap?: (id: MuscleId) => void;
  height?: number;
  shape?: { heightCm: number; weightKg: number };
  className?: string;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const status = useSyncExternalStore(subscribe, getStatus);
  const scene = toScene(mode, side, onTap, shape);
  const sceneKey = JSON.stringify(scene);

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    attach(el, scene);
    return () => detach(el);
    // Attach once per mount; scene changes go through update below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (slot.current) update(slot.current, scene);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey, onTap]);

  const isReady = status.state === 'ready';
  const fallbackMode: BodyMode = mode.kind === 'exercise' ? { kind: 'demo', primary: mode.primary, secondary: mode.secondary } : mode;
  return (
    <div className={cn('relative w-full', className)} style={{ height }} role={onTap ? 'group' : 'img'} aria-label={`3D body. ${describe(mode)}`}>
      <div ref={slot} className={cn('absolute inset-0 transition-opacity duration-250', isReady ? 'opacity-100' : 'opacity-0')} />
      {!isReady ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <BodyMap side={side} mode={fallbackMode} height={height - 8} />
          <span className="absolute bottom-2 start-1/2 inline-flex h-7 -translate-x-1/2 items-center gap-1 rounded-full bg-black/45 px-2.5 text-xs font-semibold whitespace-nowrap text-white backdrop-blur rtl:translate-x-1/2">
            {status.state === 'error' ? (
              <button type="button" onClick={() => void load()} className="inline-flex items-center gap-1">
                <Icon name="refresh" size={16} /> 3D body unavailable · Retry
              </button>
            ) : (
              <>
                <Icon name="downloading" size={16} /> 3D body {status.bytes ? `${(status.bytes / 1e6).toFixed(1)} MB` : '…'}
              </>
            )}
          </span>
        </div>
      ) : null}
      {onTap ? (
        <ul className="sr-only">
          {(Object.keys(MUSCLES) as MuscleId[]).map((m) => (
            <li key={m}>
              <button type="button" onClick={() => onTap(m)}>
                {MUSCLES[m].name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
