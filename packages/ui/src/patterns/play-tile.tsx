import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { BodyMap } from '../body/body-map';
import { sideForMuscles, type BodyMuscle } from '../body/body-shapes';
import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface PlayTileProps {
  /** e.g. "Quick legs". */
  title: string;
  /** e.g. "4 moves · 14 min". */
  meta: string;
  /** Muscles lit on the little body. */
  muscles: readonly BodyMuscle[];
  /** A short tag on the art, e.g. "Fresh" for the area worked least this week. */
  badge?: string;
  onPress: () => void;
  testID?: string;
}

/**
 * Something you can play right now: a small body with the worked muscles lit and a round play
 * mark on its corner, then the name and length. The whole tile is the button.
 */
export function PlayTile({ title, meta, muscles, badge, onPress, testID }: PlayTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={badge ? `${title}, ${meta}, ${badge}` : `${title}, ${meta}`}
      onPress={onPress}
      style={({ pressed }) => styles.tile(pressed)}
      {...(testID ? { testID } : {})}
    >
      <View style={styles.art} importantForAccessibility="no-hide-descendants">
        <BodyMap
          side={sideForMuscles(muscles)}
          size="card"
          mode={{ kind: 'highlight', primary: muscles, secondary: [] }}
          accessibilityLabel=""
        />
        {badge ? (
          <View style={styles.badge}>
            <Text variant="captionStrong" tone="onBrandSoft" numberOfLines={1}>
              {badge}
            </Text>
          </View>
        ) : null}
        <View style={styles.play}>
          <Icon name="play" size="md" tone="onBrand" isFilled />
        </View>
      </View>
      <View style={styles.text}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="label" tone="tertiary" numberOfLines={1}>
          {meta}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  tile: (isPressed: boolean) => ({
    width: theme.size.playTile.width,
    gap: theme.space.sm,
    padding: theme.space.sm,
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    backgroundColor: isPressed ? theme.color.bg.raised : theme.color.bg.surface,
    boxShadow: theme.elevation[1],
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  art: {
    height: theme.size.playTile.art,
    borderRadius: theme.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: theme.color.bg.sunken,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    top: theme.space.xs,
    start: theme.space.xs,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.soft,
  },
  text: { gap: theme.space.xxs, paddingHorizontal: theme.space.xs, paddingBottom: theme.space.xs },
  play: {
    position: 'absolute',
    bottom: theme.space.sm,
    end: theme.space.sm,
    width: theme.size.avatar.md,
    height: theme.size.avatar.md,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.solid,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: theme.elevation[2],
  },
}));
