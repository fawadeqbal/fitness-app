import { Animated, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Confetti } from '../illustrations/confetti';
import { Illustration } from '../illustrations/illustration';
import { useEntrance } from '../motion/use-entrance';

/** The medal grows in, overshoots a touch, and settles while confetti falls past it. */
const POP_AT = [0, 0.7, 1];
const POP_SCALE = [0.6, 1.08, 1];
/** Confetti falls through the medal and a little past it. */
const FALL_SHARE = 1.6;

/**
 * The top of the finish screen: a big drawn medal and a burst of confetti. Decorative (the
 * heading under it says what happened); with Reduce Motion it simply shows the medal.
 */
export function CelebrationMedal() {
  const { theme } = useUnistyles();
  const pop = useEntrance();
  const height = theme.size.illustration.hero;
  return (
    <View style={styles.box} testID="celebration-medal">
      <Confetti fallDp={height * FALL_SHARE} />
      <Animated.View
        style={{
          opacity: pop,
          transform: [{ scale: pop.interpolate({ inputRange: POP_AT, outputRange: POP_SCALE }) }],
        }}
      >
        <Illustration name="medal" size="hero" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  box: { alignSelf: 'stretch', alignItems: 'center', paddingTop: theme.space.sm },
}));
