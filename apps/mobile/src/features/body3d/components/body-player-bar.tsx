import type { BodyProgress, BodyView } from '@fitness/body3d';
import { BodyPlayerControls } from '@fitness/ui';
import { useRef, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import type { PlayerController } from '@/lib/body3d/player-web-view';

export type BodySpeed = 'half' | 'full';

/** Playback rate for each speed choice. */
export const SPEED_RATE: Readonly<Record<BodySpeed, number>> = { half: 0.5, full: 1 };

const SPEEDS: readonly BodySpeed[] = ['half', 'full'];
/** The compact bar keeps four angles; the full-screen view offers them all. */
const VIEWS = ['auto', 'front', 'side', 'back'] as const satisfies readonly BodyView[];
const PERCENT = 100;

interface BodyPlayerBarProps {
  progress: BodyProgress;
  controller: RefObject<PlayerController | null>;
  speed: BodySpeed;
  onSpeed: (speed: BodySpeed) => void;
  view: BodyView;
  onView: (view: BodyView) => void;
}

/**
 * The 3D move's player controls. Dragging pauses the move and picks it up again on release
 * if it was playing, so the person can study one point of the rep.
 */
export function BodyPlayerBar({
  progress,
  controller,
  speed,
  onSpeed,
  view,
  onView,
}: BodyPlayerBarProps) {
  const { t } = useTranslation();
  const wasPlaying = useRef(false);
  return (
    <BodyPlayerControls
      isPlaying={progress.isPlaying}
      onTogglePlay={() => controller.current?.setPlaying(!progress.isPlaying)}
      progress={progress.t}
      onSeek={(position) => controller.current?.seek(position)}
      onSeekStart={() => {
        wasPlaying.current = progress.isPlaying;
        controller.current?.setPlaying(false);
      }}
      onSeekEnd={() => {
        if (wasPlaying.current) controller.current?.setPlaying(true);
      }}
      speed={speed}
      speeds={SPEEDS.map((value) => ({ value, label: t(`body3d.controls.${value}`) }))}
      onSpeed={onSpeed}
      view={view}
      views={VIEWS.map((value) => ({ value, label: t(`body3d.controls.${value}`) }))}
      onView={onView}
      copy={{
        play: t('body3d.controls.play'),
        pause: t('body3d.controls.pause'),
        position: t('body3d.controls.position'),
        positionValue: t('body3d.controls.positionValue', {
          percent: Math.round(progress.t * PERCENT),
        }),
        speed: t('body3d.controls.speed'),
        view: t('body3d.controls.view'),
      }}
    />
  );
}
