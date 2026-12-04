import {
  commandScript,
  parsePlayerEvent,
  type BodyScene,
  type BodyTones,
  type PlayerCommand,
  type PlayerState,
} from '@fitness/body3d';
import type { MuscleId } from '@fitness/core';
import { useEffect, useRef, useState } from 'react';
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
        else onPick?.(message.muscle);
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
