import type { ReactNode } from 'react';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { TagRow } from '../components/tag';
import { Text } from '../primitives/text';

export interface PictureCardProps {
  picture: ImageSourcePropType;
  title: string;
  /** A short line under the title, e.g. "6 moves · about 45 min". */
  meta?: string;
  /** What it is and what it works, e.g. ["Isolation", "Chest"]. */
  tags?: readonly string[];
  /** A label over the picture's corner, e.g. "Today's workout". */
  badge?: string;
  /** `hero` fills the width with a tall picture; `rail` is a fixed-width card in a sideways rail. */
  size?: 'hero' | 'rail';
  /** Opens the card. Leave out when the card holds its own buttons (`children`). */
  onPress?: () => void;
  /** Buttons under the tags, e.g. Start workout. */
  children?: ReactNode;
  testID?: string;
}

/**
 * The image-led card: a picture of the move on its dark stage, then the title, a short line and
 * tags. The picture is decoration; the title and tags carry the meaning for screen readers.
 */
export function PictureCard({
  picture,
  title,
  meta,
  tags = [],
  badge,
  size = 'rail',
  onPress,
  children,
  testID,
}: PictureCardProps) {
  const body = (
    <>
      <View style={styles.picture(size)}>
        <Image
          source={picture}
          style={styles.image}
          resizeMode="cover"
          importantForAccessibility="no"
          accessibilityIgnoresInvertColors
        />
        {badge ? (
          <View style={styles.badge}>
            <Text variant="captionStrong" tone="onAccent">
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <View style={styles.titles}>
          <Text
            variant={size === 'hero' ? 'titleLarge' : 'tileTitle'}
            numberOfLines={2}
            {...(onPress ? {} : { accessibilityRole: 'header' as const })}
          >
            {title}
          </Text>
          {meta ? (
            <Text variant="label" tone="tertiary">
              {meta}
            </Text>
          ) : null}
        </View>
        {tags.length > 0 ? <TagRow labels={tags} /> : null}
        {children}
      </View>
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.card(size, false)} testID={testID}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[badge, title, meta, ...tags].filter(Boolean).join(', ')}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => styles.card(size, pressed)}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: (size: 'hero' | 'rail', isPressed: boolean) => ({
    width: size === 'rail' ? theme.size.pictureCard.rail : '100%',
    backgroundColor: theme.color.bg.surface,
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
    overflow: 'hidden',
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  picture: (size: 'hero' | 'rail') => ({
    height: size === 'hero' ? theme.size.pictureCard.heroImage : theme.size.pictureCard.railImage,
    backgroundColor: theme.color.spotlight.solid,
  }),
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: theme.space.md,
    start: theme.space.md,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.scrim,
  },
  body: { padding: theme.space.lg, gap: theme.space.md },
  titles: { gap: theme.space.xxs },
}));
