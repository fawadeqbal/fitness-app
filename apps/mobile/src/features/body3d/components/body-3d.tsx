import type { BodyProgress, BodyScene, BodySide, BodyView, PlayerState } from '@fitness/body3d';
import type { MuscleId } from '@fitness/core';
import { BodyMap, BodyStage, Button, Pill, useBodyTones, type BodyMapMode } from '@fitness/ui';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useReduceMotionEnabled, useScreenReaderEnabled } from '@/lib/accessibility';
import { PlayerWebView, type PlayerController } from '@/lib/body3d/player-web-view';
import { useScreenFocused } from '@/lib/navigation-focus';

import { useBodyModel, usePlayerSlot, useRetryBodyModel } from '../hooks/body3d-context';
import { BodyPlayerBar, SPEED_RATE, type BodySpeed } from './body-player-bar';

export type Body3DSize = 'sm' | 'md' | 'lg';

export interface Body3DProps {
  scene: BodyScene;
  side: BodySide;
  size?: Body3DSize;
  /** Tapping a muscle (select scenes). The 2D body gives screen readers the same choice. */
  onTap?: (muscle: MuscleId) => void;
  /** What the body shows, e.g. "Main muscles: quads, glutes". */
  accessibilityLabel: string;
  /** Player controls under a moving body: play, pause, scrub, speed and angle. */
  hasControls?: boolean;
  /** A control pinned to the stage's top end corner (turn the body around). */
  action?: ReactNode;
}

const BYTES_PER_MB = 1e6;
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
  const model = useBodyModel();
  const retry = useRetryBodyModel();
  const isScreenReader = useScreenReaderEnabled();
  const isOwner = usePlayerSlot(useScreenFocused() && !isScreenReader);
  const isReduceMotion = useReduceMotionEnabled();
  const { isDark, tones } = useBodyTones();
  const [playerState, setPlayerState] = useState<PlayerState>('idle');
  const onState = useCallback((state: PlayerState) => setPlayerState(state), []);
  const isLive = isOwner && model.kind === 'ready' && playerState !== 'error';
  const isDrawn = isLive && playerState === 'ready';
  const sceneWithSide = { ...scene, side };
  const controller = useRef<PlayerController>(null);
  const [progress, setProgress] = useState<BodyProgress | null>(null);
  const [speed, setSpeed] = useState<BodySpeed>('full');
  const [view, setView] = useState<BodyView>('auto');
  const isMoving = scene.kind === 'exercise' && scene.motionId !== null;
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

  const note =
    model.kind === 'idle'
      ? t('body3d.size', { size: (model.bytes / BYTES_PER_MB).toFixed(1) })
      : model.kind === 'downloading'
        ? t('body3d.downloading', {
            percent: Math.round((model.bytesWritten / model.bytes) * 100),
          })
        : null;

  const footer =
    model.kind === 'error' || playerState === 'error' ? (
      <Button
        label={t('body3d.retry')}
        variant="secondary"
        size="sm"
        leadingIcon="retry"
        onPress={() => {
          setPlayerState('idle');
          retry();
        }}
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
          isLive ? (
            <PlayerWebView
              modelUri={model.uri}
              scene={sceneWithSide}
              isDark={isDark}
              tones={tones}
              isReduceMotion={isReduceMotion}
              onState={onState}
              {...(onTap ? { onPick: onTap } : {})}
              view={view}
              speed={SPEED_RATE[speed]}
              onProgress={setProgress}
              controllerRef={controller}
            />
          ) : null
        }
      />
      {bar}
    </>
  );
}
