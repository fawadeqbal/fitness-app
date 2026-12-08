import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface PosterCardProps {
  picture: ImageSourcePropType;
  title: string;
  subtitle?: string;
  onPress: () => void;
  testID?: string;
}

/** A picture that fills the card, with the words on a dark scrim at the bottom: a way into a place. */
export function PosterCard({ picture, title, subtitle, onPress, testID }: PosterCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle].filter(Boolean).join(', ')}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => styles.card(pressed)}
    >
      <Image
        source={picture}
        style={styles.image}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={styles.scrim}>
        <View style={styles.words}>
          <Text variant="title" tone="onAccent">
            {title}
          </Text>
          {subtitle ? (
            <Text variant="label" tone="onAccent">
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View style={styles.go}>
          <Icon name="forward" tone="onBrand" />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  card: (isPressed: boolean) => ({
    height: theme.size.pictureCard.poster,
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: theme.color.spotlight.solid,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  image: { position: 'absolute', width: '100%', height: '100%' },
  scrim: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.space.md,
    padding: theme.space.lg,
    paddingTop: theme.space['3xl'],
    backgroundImage: `linear-gradient(180deg, transparent, ${theme.color.bg.scrim})`,
  },
  words: { flex: 1, gap: theme.space.xxs },
  go: {
    width: theme.size.iconWell,
    height: theme.size.iconWell,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.solid,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scaleX: rt.rtl ? -1 : 1 }],
  },
}));
