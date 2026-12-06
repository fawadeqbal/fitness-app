import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { BodyMap } from '../body/body-map';
import { MUSCLE_SIDE, type BodyMuscle } from '../body/body-shapes';
import type { IconBadgeTone } from '../components/icon-badge';
import { Icon, type IconName, type IconTone } from '../primitives/icon';
import { Text } from '../primitives/text';

type BrowseCardArt = { icon: IconName; tone?: IconBadgeTone } | { muscle: BodyMuscle };

export type BrowseCardProps = BrowseCardArt & {
  title: string;
  /** e.g. "Build muscle and strength · 31 moves". */
  meta: string;
  onPress: () => void;
};

const FOREGROUND: Readonly<Record<IconBadgeTone, IconTone>> = {
  neutral: 'secondary',
  brand: 'onBrandSoft',
  move: 'onMoveSoft',
  eat: 'onEatSoft',
  drink: 'onDrinkSoft',
  xp: 'onXpSoft',
  xpSolid: 'onXp',
  success: 'onEatSoft',
  danger: 'danger',
};

/**
 * A way into the library (a type, movement, muscle or piece of kit) with how many moves it
 * holds. Muscles show a small body with that muscle lit; everything else a tinted icon tile.
 */
export function BrowseCard(props: BrowseCardProps) {
  const { title, meta, onPress } = props;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${meta}`}
      onPress={onPress}
      style={({ pressed }) => styles.card(pressed)}
    >
      {'muscle' in props ? (
        <View style={styles.thumb} importantForAccessibility="no-hide-descendants">
          <BodyMap
            side={MUSCLE_SIDE[props.muscle]}
            size="xs"
            mode={{ kind: 'highlight', primary: [props.muscle], secondary: [] }}
            accessibilityLabel=""
          />
        </View>
      ) : (
        <View style={styles.tile(props.tone ?? 'neutral')}>
          <Icon name={props.icon} size="lg" tone={FOREGROUND[props.tone ?? 'neutral']} isFilled />
        </View>
      )}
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

const CARD_MIN_HEIGHT = 64;
/** The prototype's 44 dp tile and 40 x 48 dp muscle well. */
const TILE = 44;

const styles = StyleSheet.create((theme) => ({
  card: (isPressed: boolean) => ({
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: CARD_MIN_HEIGHT,
    padding: theme.space.md,
    borderRadius: theme.radius.row,
    backgroundColor: isPressed ? theme.color.bg.raised : theme.color.bg.surface,
    boxShadow: theme.elevation[1],
  }),
  tile: (tone: IconBadgeTone) => ({
    width: TILE,
    height: TILE,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: {
      neutral: theme.color.bg.sunken,
      brand: theme.color.brand.soft,
      move: theme.color.accent.moveSoft,
      eat: theme.color.accent.eatSoft,
      drink: theme.color.accent.drinkSoft,
      xp: theme.color.accent.xpSoft,
      xpSolid: theme.color.accent.xp,
      success: theme.color.status.successSoft,
      danger: theme.color.status.dangerSoft,
    }[tone],
  }),
  thumb: {
    width: theme.size.avatar.md,
    height: theme.size.thumb.width,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.bg.sunken,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: { flex: 1, gap: theme.space.xxs },
}));
