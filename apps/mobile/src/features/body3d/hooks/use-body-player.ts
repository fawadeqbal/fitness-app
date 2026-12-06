import type { PlayerState } from '@fitness/body3d';
import { useBodyTones } from '@fitness/ui';
import { useCallback, useState } from 'react';

import { useReduceMotionEnabled, useScreenReaderEnabled } from '@/lib/accessibility';
import { useScreenFocused } from '@/lib/navigation-focus';

import { useBodyModel, usePlayerSlot, useRetryBodyModel } from './body3d-context';

/**
 * Everything a body needs to decide between the live 3D player and the 2D map: the shared
 * model's state, whether this screen owns the one player, and how the page is doing.
 */
export function useBodyPlayer() {
  const model = useBodyModel();
  const retryModel = useRetryBodyModel();
  const isScreenReader = useScreenReaderEnabled();
  const isOwner = usePlayerSlot(useScreenFocused() && !isScreenReader);
  const isReduceMotion = useReduceMotionEnabled();
  const { isDark, tones } = useBodyTones();
  const [playerState, setPlayerState] = useState<PlayerState>('idle');
  const onState = useCallback((state: PlayerState) => setPlayerState(state), []);
  const modelUri = model.kind === 'ready' ? model.uri : null;
  const isLive = isOwner && modelUri !== null && playerState !== 'error';
  const retry = useCallback(() => {
    setPlayerState('idle');
    retryModel();
  }, [retryModel]);
  return {
    model,
    /** The cached model file while this screen owns the live player; null shows the 2D body. */
    liveModelUri: isLive ? modelUri : null,
    /** The 3D body has drawn and covers the 2D one. */
    isDrawn: isLive && playerState === 'ready',
    isFailed: model.kind === 'error' || playerState === 'error',
    retry,
    onState,
    isReduceMotion,
    isDark,
    tones,
  };
}
