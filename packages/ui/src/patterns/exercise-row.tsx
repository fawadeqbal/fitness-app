import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { BodyMap } from '../body/body-map';
import { TagRow } from '../components/tag';
import { MUSCLE_SIDE, type BodyMuscle } from '../body/body-shapes';
import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface ExerciseRowProps {
  title: string;
  /** Equipment and level, e.g. "Dumbbells · Beginner". */
  subtitle: string;
  primary: readonly BodyMuscle[];
  secondary: readonly BodyMuscle[];
  onPress: () => void;
  accessibilityHint?: string;
  /** A short tag after the name, e.g. "3D" when the move has a 3D guide. Read out with the name. */
  badge?: string;
  /** The move's picture: the image-led row, with a large thumbnail and tags in place of the subtitle. */
  picture?: ImageSourcePropType;
  /** What it is and what it works, e.g. ["Isolation", "Chest"]; shown with a picture. */
  tags?: readonly string[];
}

/** Long names and kit lists wrap to a second line rather than being cut off mid-word. */
export const EXERCISE_ROW_MAX_LINES = 2;

/** One exercise in a list: a body thumbnail with its muscles lit, the name and its details. */
export function ExerciseRow({
  title,
  subtitle,
  primary,
  secondary,
  onPress,
  accessibilityHint,
  badge,
  picture,
  tags = [],
}: ExerciseRowProps) {
  if (picture) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[title, badge, ...tags].filter(Boolean).join(', ')}
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        style={({ pressed }) => styles.pictureRow(pressed)}
      >
        <Image
          source={picture}
          style={styles.picture}
          resizeMode="cover"
          importantForAccessibility="no"
          accessibilityIgnoresInvertColors
        />
        <View style={styles.text}>
          <Text variant="bodyStrong" numberOfLines={EXERCISE_ROW_MAX_LINES}>
            {title}
          </Text>
          <TagRow labels={badge ? [...tags, badge] : tags} />
        </View>
      </Pressable>
    );
  }
  const side = primary.some((muscle) => MUSCLE_SIDE[muscle] === 'back') ? 'back' : 'front';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, badge, subtitle].filter(Boolean).join(', ')}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => styles.row(pressed)}
    >
      <View style={styles.thumb} importantForAccessibility="no-hide-descendants">
        <BodyMap
          side={side}
          size="xs"
          mode={{ kind: 'highlight', primary, secondary }}
          accessibilityLabel=""
        />
      </View>
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <View style={styles.title}>
            <Text variant="bodyStrong" numberOfLines={EXERCISE_ROW_MAX_LINES}>
              {title}
            </Text>
          </View>
          {badge ? (
            <View style={styles.badge}>
              <Text variant="captionStrong" tone="onBrandSoft">
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
        <Text variant="label" tone="tertiary" numberOfLines={EXERCISE_ROW_MAX_LINES}>
          {subtitle}
        </Text>
      </View>
      <View style={styles.chevron}>
        <Icon name="forward" tone="tertiary" />
      </View>
    </Pressable>
  );
}

const ROW_MIN_HEIGHT = 64;

const styles = StyleSheet.create((theme, rt) => ({
  row: (isPressed: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: ROW_MIN_HEIGHT,
    padding: theme.space.sm,
    paddingEnd: theme.space.md,
    borderRadius: theme.radius.row,
    borderCurve: 'continuous',
    backgroundColor: isPressed ? theme.color.bg.raised : theme.color.bg.surface,
    boxShadow: theme.elevation[1],
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  pictureRow: (isPressed: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md + theme.space.xxs,
    paddingVertical: theme.space.xs,
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  picture: {
    width: theme.size.pictureThumb.width,
    height: theme.size.pictureThumb.height,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.spotlight.solid,
  },
  thumb: {
    width: theme.size.thumb.width,
    height: theme.size.thumb.height,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.bg.sunken,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: { flex: 1, gap: theme.space.xxs },
  // The badge drops under a long name instead of squeezing it to "Barbell bench …".
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.space.xs + theme.space.xxs,
  },
  title: { flexShrink: 1 },
  badge: {
    flexShrink: 0,
    paddingHorizontal: theme.space.xs + theme.space.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.soft,
  },
  chevron: { transform: [{ scaleX: rt.rtl ? -1 : 1 }] },
}));
