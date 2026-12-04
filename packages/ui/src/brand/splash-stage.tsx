import { useEffect, useEffectEvent, useState } from 'react';
import { Animated, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { duration } from '../tokens';
import { size } from '../tokens/space';
import { BrandMark, brandMarkBox, type BrandMarkPart } from './brand-mark';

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

const SPARK_TWINKLE_SCALE = 1.2;
const SPARK_TWINKLE_TURN = '18deg';
const HALO_START_SCALE = 0.6;
const HALO_PULSE_SCALE = 1.25;
/** One heartbeat on the halo while waiting: three slow steps, about 50 a minute. */
const PULSE_MS = duration.slow * 3;
const EXIT_SCALE = 1.08;

const timing = (value: Animated.Value, toValue: number, ms: number) =>
  Animated.timing(value, { toValue, duration: ms, useNativeDriver: true });

/**
 * The launch splash: the logo on the brand violet, full screen. The spark twinkles and the
 * tracer halo appears (intro), the halo beats while loading (waiting), then the stage fades
 * away (exiting). Transform and opacity only; with Reduce Motion it only fades.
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
  const [spark] = useState(() => new Animated.Value(0));
  const [halo] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const introDone = useEffectEvent(onIntroDone);
  const exitDone = useEffectEvent(onExitDone);

  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    if (phase === 'intro') {
      if (isReduceMotion) {
        halo.setValue(1);
        introDone();
        return;
      }
      animation = Animated.parallel([
        Animated.sequence([timing(spark, 1, duration.slow), timing(spark, 0, duration.base)]),
        timing(halo, 1, duration.slow),
      ]);
      animation.start(({ finished }) => finished && introDone());
    } else if (phase === 'waiting' && !isReduceMotion) {
      animation = Animated.loop(
        Animated.sequence([timing(pulse, 1, PULSE_MS), timing(pulse, 0, 0)]),
      );
      animation.start();
    } else if (phase === 'exiting') {
      animation = timing(exit, 1, isReduceMotion ? duration.fast : duration.base);
      animation.start(({ finished }) => finished && exitDone());
    }
    return () => animation?.stop();
  }, [phase, isReduceMotion, spark, halo, pulse, exit]);

  const sparkStyle = {
    transform: [
      { scale: spark.interpolate({ inputRange: [0, 1], outputRange: [1, SPARK_TWINKLE_SCALE] }) },
      {
        rotate: spark.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', SPARK_TWINKLE_TURN],
        }),
      },
    ],
  };
  const haloStyle = {
    opacity: Animated.multiply(
      halo,
      pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    ),
    transform: [
      {
        scale: Animated.add(
          halo.interpolate({ inputRange: [0, 1], outputRange: [HALO_START_SCALE, 1] }),
          pulse.interpolate({ inputRange: [0, 1], outputRange: [0, HALO_PULSE_SCALE - 1] }),
        ),
      },
    ],
  };
  const markStyle = isReduceMotion
    ? null
    : {
        transform: [
          { scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, EXIT_SCALE] }) },
        ],
      };
  const part = (name: BrandMarkPart, style: object | null) => (
    <Animated.View style={[styles.part(brandMarkBox(name, markSize)), style]}>
      <BrandMark size={markSize} part={name} />
    </Animated.View>
  );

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
        {part('halo', haloStyle)}
        {part('base', null)}
        {part('spark', sparkStyle)}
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
  part: (box: { left: number; top: number; width: number; height: number }) => ({
    position: 'absolute',
    ...box,
  }),
  // Below the centred mark without moving it, so the handoff from the native splash stays still.
  message: {
    position: 'absolute',
    start: theme.space.xl,
    end: theme.space.xl,
    bottom: theme.space['3xl'],
  },
}));
