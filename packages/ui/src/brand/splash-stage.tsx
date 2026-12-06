import { useEffect, useEffectEvent, useState } from 'react';
import { Animated, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { duration } from '../tokens';
import { size } from '../tokens/space';
import { BrandMark } from './brand-mark';

/** What the stage shows. `still` is the first frame: identical to the native splash. */
export type SplashPhase = 'still' | 'intro' | 'waiting' | 'exiting';

export interface SplashStageProps {
  phase: SplashPhase;
  logoLabel: string;
  /** A kind line under the mark, e.g. when loading is slow. */
  message?: string | null;
  isReduceMotion: boolean;
  /** The first frame is on screen: the native splash can hide. */
  onFirstFrame: () => void;
  onIntroDone: () => void;
  onExitDone: () => void;
}

/** The intro heartbeat: the mark swells a little, then settles. */
const BEAT_SCALE = 1.06;
/** A softer beat while waiting: three slow steps, about 50 a minute. */
const PULSE_SCALE = 1.03;
const PULSE_MS = duration.slow * 3;
const EXIT_SCALE = 1.08;

const timing = (value: Animated.Value, toValue: number, ms: number) =>
  Animated.timing(value, { toValue, duration: ms, useNativeDriver: true });

/**
 * The launch splash: the logo on the brand violet, full screen. The mark beats once (intro),
 * beats softly while loading (waiting), then the stage fades away as the mark grows (exiting).
 * Transform and opacity only; with Reduce Motion it only fades.
 */
export function SplashStage({
  phase,
  logoLabel,
  message,
  isReduceMotion,
  onFirstFrame,
  onIntroDone,
  onExitDone,
}: SplashStageProps) {
  const markSize = size.splashMark;
  const [beat] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const introDone = useEffectEvent(onIntroDone);
  const exitDone = useEffectEvent(onExitDone);

  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    if (phase === 'intro') {
      if (isReduceMotion) {
        introDone();
        return;
      }
      animation = Animated.sequence([
        timing(beat, 1, duration.slow),
        timing(beat, 0, duration.base),
      ]);
      animation.start(({ finished }) => finished && introDone());
    } else if (phase === 'waiting' && !isReduceMotion) {
      animation = Animated.loop(
        Animated.sequence([timing(pulse, 1, PULSE_MS / 2), timing(pulse, 0, PULSE_MS / 2)]),
      );
      animation.start();
    } else if (phase === 'exiting') {
      animation = timing(exit, 1, isReduceMotion ? duration.fast : duration.base);
      animation.start(({ finished }) => finished && exitDone());
    }
    return () => animation?.stop();
  }, [phase, isReduceMotion, beat, pulse, exit]);

  const markStyle = isReduceMotion
    ? null
    : {
        transform: [
          {
            scale: Animated.add(
              Animated.add(
                beat.interpolate({ inputRange: [0, 1], outputRange: [1, BEAT_SCALE] }),
                pulse.interpolate({ inputRange: [0, 1], outputRange: [0, PULSE_SCALE - 1] }),
              ),
              exit.interpolate({ inputRange: [0, 1], outputRange: [0, EXIT_SCALE - 1] }),
            ),
          },
        ],
      };

  return (
    <Animated.View
      style={[
        styles.stage,
        { opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) },
      ]}
      pointerEvents={phase === 'exiting' ? 'none' : 'auto'}
      onLayout={onFirstFrame}
      testID="splash-stage"
    >
      <Animated.View
        accessible
        accessibilityRole="image"
        accessibilityLabel={logoLabel}
        style={[styles.mark(markSize), markStyle]}
      >
        <BrandMark size={markSize} />
      </Animated.View>
      <View style={styles.message}>
        {message ? (
          <Text variant="body" tone="onBrandField" align="center" accessibilityLiveRegion="polite">
            {message}
          </Text>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create((theme) => ({
  stage: {
    ...StyleSheet.absoluteFillObject,
    zIndex: theme.zIndex.splash,
    backgroundColor: theme.color.brandMark.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: (size: number) => ({ width: size, height: size }),
  // Below the centred mark without moving it, so the handoff from the native splash stays still.
  message: {
    position: 'absolute',
    start: theme.space.xl,
    end: theme.space.xl,
    bottom: theme.space['3xl'],
  },
}));
