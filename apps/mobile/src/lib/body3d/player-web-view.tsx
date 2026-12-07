import {
  commandScript,
  DEFAULT_CAMERA_MODE,
  DEFAULT_LOOK,
  parsePlayerEvent,
  type BodyLook,
  type BodyProgress,
  type BodyScene,
  type BodyTones,
  type BodyView,
  type CameraMode,
  type CameraMove,
  type FormMistakeId,
  type PlayerCommand,
  type PlayerState,
} from '@fitness/body3d';
import type { MuscleId } from '@fitness/core';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { AppState, StyleSheet as RNStyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

/** The library's default props type parameter collapses to never; any object widens it back. */
type PageView = WebView<object>;

import { loadPlayerPageUri } from './player-page';

export interface PlayerWebViewProps {
  modelUri: string;
  scene: BodyScene;
  isDark: boolean;
  tones: BodyTones;
  isReduceMotion: boolean;
  onState: (state: PlayerState) => void;
  onPick?: (muscle: MuscleId) => void;
  /** The camera angle; 'auto' lets each move pick its own. */
  view?: BodyView;
  /** Playback speed, 0.25 to 2. */
  speed?: number;
  /** Where the move is, while it plays and after every change. */
  onProgress?: (progress: BodyProgress) => void;
  /** What the stage draws: body style, joint angles, equipment and floor. */
  look?: BodyLook;
  /** Lock, slow orbit and mirror. */
  cameraMode?: CameraMode;
  /** What the current move can show, each time the move changes. */
  onClip?: (clip: { hasAngles: boolean; mistakes: readonly FormMistakeId[] }) => void;
  /** A common mistake for the body to act out, or null for good form. */
  mistake?: FormMistakeId | null;
  /** Play, pause and seek: moments, not state, so the page stays the one source of truth. */
  controllerRef?: Ref<PlayerController>;
}

export interface PlayerController {
  setPlaying: (isPlaying: boolean) => void;
  /** Jump to a point in the rep, 0 to 1. */
  seek: (t: number) => void;
  /** Back to the view's start, or a step closer or further. */
  moveCamera: (move: CameraMove) => void;
}

/**
 * Adapter over react-native-webview: hosts the shared player page and speaks its protocol.
 * The page reads the cached model from the phone, so nothing here touches the network.
 * It is hidden from screen readers; the owner gives the body its label and controls.
 */
export function PlayerWebView({
  modelUri,
  scene,
  isDark,
  tones,
  isReduceMotion,
  onState,
  onPick,
  view = 'auto',
  speed = 1,
  onProgress,
  look = DEFAULT_LOOK,
  cameraMode = DEFAULT_CAMERA_MODE,
  onClip,
  mistake = null,
  controllerRef,
}: PlayerWebViewProps) {
  const ref = useRef<PageView>(null);
  const [pageUri, setPageUri] = useState<string | null>(null);
  const [isPageReady, setPageReady] = useState(false);
  const send = (command: PlayerCommand) => ref.current?.injectJavaScript(commandScript(command));

  useEffect(() => {
    let isMounted = true;
    loadPlayerPageUri()
      .then((uri) => isMounted && setPageUri(uri))
      .catch(() => isMounted && onState('error'));
    return () => {
      isMounted = false;
    };
  }, [onState]);

  // Commands go to the page only once it is listening; init carries the first scene.
  const sceneKey = JSON.stringify(scene);
  useEffect(() => {
    if (isPageReady) send({ type: 'scene', scene });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-send only when the scene's content changes
  }, [sceneKey, isPageReady]);
  const toneKey = JSON.stringify(tones);
  useEffect(() => {
    if (isPageReady) send({ type: 'theme', dark: isDark, tones });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-send only when the colours change
  }, [isDark, toneKey, isPageReady]);
  useEffect(() => {
    if (isPageReady) send({ type: 'view', view });
  }, [view, isPageReady]);
  // After the scene: a new move starts in good form on the page, so the choice is sent again.
  useEffect(() => {
    if (isPageReady) send({ type: 'mistake', id: mistake });
  }, [mistake, sceneKey, isPageReady]);
  useEffect(() => {
    if (isPageReady) send({ type: 'playback', speed });
  }, [speed, isPageReady]);
  const lookKey = JSON.stringify(look);
  useEffect(() => {
    if (isPageReady) send({ type: 'look', look });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-send only when the look changes
  }, [lookKey, isPageReady]);
  const modeKey = JSON.stringify(cameraMode);
  useEffect(() => {
    if (isPageReady) send({ type: 'cameraMode', ...cameraMode });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-send only when the mode changes
  }, [modeKey, isPageReady]);
  useImperativeHandle(
    controllerRef,
    () => ({
      setPlaying: (isPlaying) => send({ type: 'playback', playing: isPlaying }),
      seek: (t) => send({ type: 'playback', t }),
      moveCamera: (move) => send({ type: 'camera', move }),
    }),
    [],
  );
  // In the background the page stops drawing entirely.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) =>
      send({ type: 'visible', visible: status === 'active' }),
    );
    return () => subscription.remove();
  }, []);

  if (!pageUri) return null;
  return (
    <WebView<object>
      ref={ref}
      source={{ uri: pageUri }}
      originWhitelist={['file://*']}
      allowFileAccess
      allowFileAccessFromFileURLs
      javaScriptEnabled
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      setBuiltInZoomControls={false}
      androidLayerType="hardware"
      style={styles.web}
      containerStyle={styles.web}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      onMessage={(event) => {
        const message = parsePlayerEvent(event.nativeEvent.data);
        if (!message) return;
        if (message.type === 'page-ready') {
          setPageReady(true);
          send({
            type: 'init',
            modelUri,
            dark: isDark,
            tones,
            reduceMotion: isReduceMotion,
            scene,
          });
        } else if (message.type === 'status') onState(message.state);
        else if (message.type === 'clip') {
          onClip?.({ hasAngles: message.hasAngles, mistakes: message.mistakes });
        } else if (message.type === 'progress') {
          onProgress?.({ t: message.t, isPlaying: message.isPlaying, speed: message.speed });
        } else onPick?.(message.muscle);
      }}
      onError={() => onState('error')}
      // If the page's process dies (low memory), fall back to the 2D body instead of a blank stage.
      onRenderProcessGone={() => onState('error')}
      onContentProcessDidTerminate={() => onState('error')}
    />
  );
}

/** Transparent so the stage behind shows through; React Native's own sheet for a third-party view. */
const styles = RNStyleSheet.create({ web: { flex: 1, backgroundColor: 'transparent' } });
