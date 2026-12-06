import type { BodyProgress } from '@fitness/body3d';
import { BodyViewerTransport } from '@fitness/ui';
import { useRef, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import type { PlayerController } from '@/lib/body3d/player-web-view';

import { useViewerStore } from '../store/viewer-store';

/** One frame of a rep at 30 frames a second over a typical three-second rep. */
const FRAME = 1 / 90;
const PERCENT = 100;
const clamp = (t: number) => Math.min(Math.max(t, 0), 1);

interface ViewerControlsProps {
  progress: BodyProgress;
  controller: RefObject<PlayerController | null>;
}

/**
 * Playback for the full-screen viewer. Dragging pauses and picks up again on release if it was
 * playing; stepping a frame pauses, so the person can study one point of the rep.
 */
export function ViewerControls({ progress, controller }: ViewerControlsProps) {
  const { t } = useTranslation();
  const speed = useViewerStore((state) => state.speed);
  const nextSpeed = useViewerStore((state) => state.nextSpeed);
  const wasPlaying = useRef(false);
  const speedLabel = t('body3d.viewer.speedValue', { speed });
  const step = (delta: number) => {
    controller.current?.setPlaying(false);
    controller.current?.seek(clamp(progress.t + delta));
  };
  return (
    <BodyViewerTransport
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
      speedLabel={speedLabel}
      onSpeed={nextSpeed}
      onStepBack={() => step(-FRAME)}
      onStepForward={() => step(FRAME)}
      copy={{
        play: t('body3d.controls.play'),
        pause: t('body3d.controls.pause'),
        position: t('body3d.controls.position'),
        positionValue: t('body3d.controls.positionValue', {
          percent: Math.round(progress.t * PERCENT),
        }),
        speed: t('body3d.viewer.speed', { speed: speedLabel }),
        stepBack: t('body3d.viewer.stepBack'),
        stepForward: t('body3d.viewer.stepForward'),
      }}
    />
  );
}
