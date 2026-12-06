import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet as RNStyleSheet, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { canAnimate } from '../motion/reduce-motion';
import { duration } from '../tokens';

export interface ConfettiProps {
  /** How far the pieces fall, in dp: usually the height of the area they cover. */
  fallDp: number;
}

const PIECES = 22;
/** Golden-ratio spacing spreads pieces evenly without randomness (stable renders and tests). */
const GOLDEN = 0.618034;
const PIECE = { width: 10, height: 5 } as const;
const SPIN_TURNS = ['0deg', '540deg'];
const START_ABOVE = -24;

/**
 * A one-off confetti fall for big wins (workout finished, level up). Uses `duration.celebrate`,
 * transform and opacity only, never blocks touches, and does not render at all when Reduce
 * Motion is on or unknown.
 */
export function Confetti({ fallDp }: ConfettiProps) {
  const { theme } = useUnistyles();
  const [isShown] = useState(canAnimate);
  const [fall] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!isShown) return undefined;
    const animation = Animated.timing(fall, {
      toValue: 1,
      duration: duration.celebrate,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [isShown, fall]);
  if (!isShown) return null;
  const colors = [
    theme.color.accent.move,
    theme.color.accent.eat,
    theme.color.accent.drink,
    theme.color.accent.xp,
    theme.color.brand.solid,
  ];
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={RNStyleSheet.absoluteFill}
      testID="confetti"
    >
      {Array.from({ length: PIECES }, (_, index) => {
        const spread = (index * GOLDEN) % 1;
        const depth = ((index * GOLDEN * 2) % 1) * 0.6 + 0.4;
        return (
          <Animated.View
            key={index}
            style={[
              styles.piece(
                `${spread * 100}%`,
                colors[index % colors.length] ?? theme.color.brand.solid,
              ),
              {
                opacity: fall.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
                transform: [
                  {
                    translateY: fall.interpolate({
                      inputRange: [0, 1],
                      outputRange: [START_ABOVE, fallDp * depth],
                    }),
                  },
                  { rotate: fall.interpolate({ inputRange: [0, 1], outputRange: SPIN_TURNS }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  piece: (start: `${number}%`, color: string) => ({
    position: 'absolute',
    top: 0,
    start,
    width: PIECE.width,
    height: PIECE.height,
    borderRadius: theme.radius.sm / 4,
    backgroundColor: color,
  }),
}));
