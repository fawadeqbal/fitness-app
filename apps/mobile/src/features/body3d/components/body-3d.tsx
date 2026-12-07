import type { BodyProgress, BodyScene, BodySide, BodyView } from '@fitness/body3d';
import type { MuscleId } from '@fitness/core';
import { BodyMap, BodyStage, Button, Pill, type BodyMapMode } from '@fitness/ui';
import { useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PlayerWebView, type PlayerController } from '@/lib/body3d/player-web-view';

import { useBodyPlayer } from '../hooks/use-body-player';
import { useFormChoice } from '../hooks/use-form-choice';
import { BodyPlayerBar, SPEED_RATE, type BodySpeed } from './body-player-bar';
import { FormStrip } from './form-strip';

export type Body3DSize = 'sm' | 'md' | 'lg';

export interface Body3DProps {
  scene: BodyScene;
  side: BodySide;
  size?: Body3DSize;
  /** Tapping a muscle (select scenes). The 2D body gives screen readers the same choice. */
  onTap?: (muscle: MuscleId) => void;
  /** What the body shows, e.g. "Main muscles: quads, glutes". */
  accessibilityLabel: string;
  /** Player controls under a moving body: play, pause, scrub, speed, angle, and good form
   *  against each common mistake. */
  hasControls?: boolean;
  /** A control pinned to the stage's top end corner (turn the body around). */
  action?: ReactNode;
}

export const BYTES_PER_MB = 1e6;
/** The 2D map size that sits inside each 3D stage height. */
const MAP_SIZE = { sm: 'sm', md: 'sm', lg: 'lg' } as const;

/** The 2D body for a scene: it stands in while the 3D body loads, and for screen readers. */
export const fallbackMode = (scene: BodyScene): BodyMapMode => {
  if (scene.kind === 'heat') return { kind: 'heat', levels: { ...scene.levels } };
  if (scene.kind === 'select') {
    return scene.avoid?.length || scene.selected.length > 1
      ? { kind: 'mark', focus: scene.selected, avoid: scene.avoid ?? [] }
      : { kind: 'select', selected: scene.selected[0] };
  }
  return { kind: 'highlight', primary: scene.primary, secondary: scene.secondary };
};

/**
 * The body, everywhere the app shows one. One shared player draws it in 3D once the model is
 * on the phone (downloaded once, then kept); until then, off screen, or with a screen reader
 * on, the 2D body map stands in. Only the screen in front runs the 3D player.
 */
export function Body3D({
  scene,
  side,
  size = 'lg',
  onTap,
  accessibilityLabel,
  hasControls = false,
  action,
}: Body3DProps) {
  const { t } = useTranslation();
  const player = useBodyPlayer();
  const { model, isDrawn } = player;
  const sceneWithSide = { ...scene, side };
  const controller = useRef<PlayerController>(null);
  const [progress, setProgress] = useState<BodyProgress | null>(null);
  const [speed, setSpeed] = useState<BodySpeed>('full');
  const [view, setView] = useState<BodyView>('auto');
  const motionId = scene.kind === 'exercise' ? scene.motionId : null;
  const isMoving = motionId !== null;
  const form = useFormChoice(motionId);
  const bar =
    hasControls && isMoving && isDrawn && progress ? (
      <BodyPlayerBar
        progress={progress}
        controller={controller}
        speed={speed}
        onSpeed={setSpeed}
        view={view}
        onView={setView}
      />
    ) : null;
  const formStrip =
    bar && form.mistakes.length > 0 ? (
      <FormStrip mistakes={form.mistakes} value={form.mistake} onChange={form.choose} />
    ) : null;

  const note =
    model.kind === 'idle'
      ? t('body3d.size', { size: (model.bytes / BYTES_PER_MB).toFixed(1) })
      : model.kind === 'downloading'
        ? t('body3d.downloading', {
            percent: Math.round((model.bytesWritten / model.bytes) * 100),
          })
        : null;

  const footer = player.isFailed ? (
    <Button
      label={t('body3d.retry')}
      variant="secondary"
      size="sm"
      leadingIcon="retry"
      onPress={player.retry}
    />
  ) : note ? (
    <Pill icon="download">{note}</Pill>
  ) : null;

  return (
    <>
      <BodyStage
        size={size}
        isLiveShown={isDrawn}
        footer={footer}
        action={action}
        base={
          isDrawn ? (
            <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} />
          ) : (
            <BodyMap
              side={side}
              size={MAP_SIZE[size]}
              mode={fallbackMode(scene)}
              {...(onTap ? { onSelect: onTap } : {})}
              accessibilityLabel={accessibilityLabel}
            />
          )
        }
        live={
          player.liveModelUri ? (
            <PlayerWebView
              modelUri={player.liveModelUri}
              scene={sceneWithSide}
              isDark={player.isDark}
              tones={player.tones}
              isReduceMotion={player.isReduceMotion}
              onState={player.onState}
              {...(onTap ? { onPick: onTap } : {})}
              view={view}
              speed={SPEED_RATE[speed]}
              onProgress={setProgress}
              onClip={form.onClip}
              mistake={form.mistake}
              controllerRef={controller}
            />
          ) : null
        }
      />
      {bar}
      {formStrip}
    </>
  );
}
