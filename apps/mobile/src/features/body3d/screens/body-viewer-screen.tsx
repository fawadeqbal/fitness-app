import type { BodyProgress, BodyScene } from '@fitness/body3d';
import {
  BodyMap,
  BodyStage,
  BodyViewerLayout,
  Button,
  DarkScope,
  IconButton,
  Pill,
  Stack,
} from '@fitness/ui';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';

import { PlayerWebView, type PlayerController } from '@/lib/body3d/player-web-view';

import { BYTES_PER_MB, fallbackMode } from '../components/body-3d';
import { CameraRail } from '../components/camera-rail';
import { GestureSheet } from '../components/gesture-sheet';
import { ToolsSheet } from '../components/tools-sheet';
import { ViewStrip } from '../components/view-strip';
import { ViewerControls } from '../components/viewer-controls';
import { ViewerTopBar } from '../components/viewer-top-bar';
import { useGestureGuide } from '../hooks/body3d-context';
import { useBodyPlayer } from '../hooks/use-body-player';
import { useViewerStore } from '../store/viewer-store';

export interface BodyViewerScreenProps {
  scene: BodyScene;
  /** The move's name. */
  title: string;
  /** The muscles in words, for the body's label. */
  musclesLabel: string;
  onClose: () => void;
}

const START: BodyProgress = { t: 0, isPlaying: false, speed: 1 };
const PERCENT = 100;

/**
 * The full-screen 3D view: the body fills the phone, with every camera angle, close-ups, camera
 * buttons beside the gestures, frame stepping and speeds, and layers. Always dark, like the gym.
 */
export function BodyViewerScreen({ scene, title, musclesLabel, onClose }: BodyViewerScreenProps) {
  const { t } = useTranslation();
  const player = useBodyPlayer();
  const guide = useGestureGuide();
  const controller = useRef<PlayerController>(null);
  const [progress, setProgress] = useState<BodyProgress>(START);
  const [hasAngles, setHasAngles] = useState(false);
  const { view, look, cameraMode, speed, isChromeShown, setChromeShown, startOver } =
    useViewerStore(
      useShallow((state) => ({
        view: state.view,
        look: state.look,
        cameraMode: state.cameraMode,
        speed: state.speed,
        isChromeShown: state.isChromeShown,
        setChromeShown: state.setChromeShown,
        startOver: state.startOver,
      })),
    );
  // Each opening starts from the move's best angle at normal speed; the layers stay as set.
  useEffect(() => startOver(), [startOver]);

  const viewName = t(`body3d.viewer.views.${view}`);
  const label = t('body3d.viewer.bodyLabel', { view: viewName, muscles: musclesLabel });
  const { model } = player;
  const notice = player.isDrawn ? null : player.isFailed ? (
    <Stack gap="sm" align="center">
      <Pill icon="info">{t('body3d.viewer.unavailable')}</Pill>
      <Button
        label={t('body3d.retry')}
        variant="secondary"
        leadingIcon="retry"
        onPress={player.retry}
      />
    </Stack>
  ) : (
    <Pill icon="download">
      {model.kind === 'downloading'
        ? t('body3d.downloading', {
            percent: Math.round((model.bytesWritten / model.bytes) * PERCENT),
          })
        : model.kind === 'idle'
          ? t('body3d.size', { size: (model.bytes / BYTES_PER_MB).toFixed(1) })
          : t('body3d.viewer.loading')}
    </Pill>
  );

  return (
    <DarkScope>
      <BodyViewerLayout
        isChromeShown={isChromeShown}
        stage={
          <BodyStage
            size="full"
            isLiveShown={player.isDrawn}
            base={
              player.isDrawn ? (
                <View accessible accessibilityRole="image" accessibilityLabel={label} />
              ) : (
                <BodyMap
                  side="front"
                  size="lg"
                  mode={fallbackMode(scene)}
                  accessibilityLabel={label}
                />
              )
            }
            live={
              player.liveModelUri ? (
                <PlayerWebView
                  modelUri={player.liveModelUri}
                  scene={scene}
                  isDark
                  tones={player.tones}
                  isReduceMotion={player.isReduceMotion}
                  onState={player.onState}
                  view={view}
                  speed={speed}
                  look={look}
                  cameraMode={cameraMode}
                  onProgress={setProgress}
                  onClip={(clip) => setHasAngles(clip.hasAngles)}
                  controllerRef={controller}
                />
              ) : null
            }
          />
        }
        notice={notice}
        top={
          <ViewerTopBar
            title={title}
            subtitle={t('body3d.viewer.subtitle', { view: viewName })}
            onClose={onClose}
          />
        }
        rail={<CameraRail controller={controller} />}
        bottom={
          <>
            <ViewStrip />
            <ViewerControls progress={progress} controller={controller} />
          </>
        }
        hidden={
          <IconButton
            icon="visibility"
            accessibilityLabel={t('body3d.viewer.showControls')}
            onPress={() => setChromeShown(true)}
          />
        }
      />
      <ToolsSheet hasAngles={hasAngles} isReduceMotion={player.isReduceMotion} />
      <GestureSheet isOpen={guide.isShown && player.isDrawn} onDone={guide.dismiss} />
    </DarkScope>
  );
}
