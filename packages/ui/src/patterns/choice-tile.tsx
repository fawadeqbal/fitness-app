import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text, type TextTone } from '../primitives/text';
import type { AppTheme, TextVariant } from '../tokens';

type TileLayout = 'tile' | 'wide' | 'row' | 'compact' | 'square';

export interface ChoiceTileProps {
  title: string;
  subtitle?: string;
  icon: IconName;
  isSelected: boolean;
  onPress: () => void;
  /** `radio` for one-of-many (a goal), `checkbox` for any-of (equipment, days). */
  role?: 'radio' | 'checkbox';
  /**
   * `tile`: icon above text (grids). `wide`: a shorter full-width tile. `row`: icon beside text
   * (lists). `compact`: small square. `square`: a big bare icon over a short label (equipment).
   */
  layout?: TileLayout;
  testID?: string;
}

/**
 * A big, obvious choice: a 2 dp brand border and a check when selected, so state never relies
 * on colour alone. At least 48 dp tall in every layout.
 */
export function ChoiceTile({
  title,
  subtitle,
  icon,
  isSelected,
  onPress,
  role = 'radio',
  layout = 'tile',
  testID,
}: ChoiceTileProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ checked: isSelected }}
      style={({ pressed }) => styles.tile(isSelected, pressed, layout)}
    >
      {layout === 'square' || layout === 'compact' ? (
        <Icon
          name={icon}
          size="tile"
          tone={isSelected ? 'onBrandSoft' : layout === 'compact' ? 'tertiary' : 'secondary'}
          isFilled={layout === 'compact' && isSelected}
        />
      ) : (
        <View style={styles.well(isSelected, layout)}>
          <Icon name={icon} size="lg" tone={isSelected ? 'onBrand' : 'secondary'} isFilled />
        </View>
      )}
      <View style={styles.text(layout)}>
        <Text
          variant={TITLE_VARIANT[layout]}
          tone={titleTone(layout, isSelected)}
          align={isCentred(layout) ? 'center' : 'start'}
        >
          {title}
        </Text>
        {subtitle && !isCentred(layout) ? (
          <Text variant="footnote" tone="tertiary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {isSelected && layout === 'row' ? (
        <Icon name="checkCircle" size="lg" tone="brand" isFilled />
      ) : null}
    </Pressable>
  );
}

const TITLE_VARIANT: Readonly<Record<TileLayout, TextVariant>> = {
  tile: 'tileTitle',
  wide: 'tileTitle',
  row: 'bodyStrong',
  compact: 'caption',
  square: 'footnoteStrong',
};

const titleTone = (layout: TileLayout, isSelected: boolean): TextTone => {
  if (layout !== 'square' && layout !== 'compact') return 'primary';
  if (isSelected) return 'onBrandSoft';
  return layout === 'compact' ? 'tertiary' : 'secondary';
};

const isCentred = (layout: TileLayout) => layout === 'compact' || layout === 'square';

const minHeightFor = (theme: AppTheme, layout: TileLayout): number => {
  switch (layout) {
    case 'tile':
      return theme.size.tile.goal;
    case 'wide':
      return theme.size.tile.wide;
    case 'square':
      return theme.size.tile.square;
    case 'compact':
      return theme.size.tile.mood;
    default:
      return theme.size.touchMin + theme.space.lg;
  }
};

const styles = StyleSheet.create((theme) => ({
  tile: (isSelected: boolean, isPressed: boolean, layout: TileLayout) => ({
    flexDirection: layout === 'row' ? 'row' : 'column',
    alignItems: isCentred(layout) || layout === 'row' ? 'center' : 'flex-start',
    justifyContent: isCentred(layout) || layout === 'row' ? 'center' : 'space-between',
    gap:
      layout === 'compact' ? theme.space.xs : layout === 'square' ? theme.space.sm : theme.space.md,
    minHeight: minHeightFor(theme, layout),
    padding: isCentred(layout) ? theme.space.sm : theme.space.lg,
    borderRadius: theme.radius.row,
    borderWidth: theme.size.border.thick,
    borderColor: isSelected
      ? theme.color.brand.solid
      : isPressed
        ? theme.color.border.strong
        : theme.color.border.soft,
    backgroundColor: isSelected ? theme.color.brand.soft : theme.color.bg.surface,
    transform: [{ scale: isPressed ? PRESSED_SCALE : 1 }],
    // Compact picks (mood) are borderless wells: the filled icon marks the choice.
    ...(layout === 'compact'
      ? {
          gap: theme.space.xxs,
          padding: theme.space.xs,
          borderRadius: theme.radius.md,
          borderWidth: 0,
          backgroundColor: isSelected
            ? theme.color.brand.soft
            : isPressed
              ? theme.color.bg.tintPressed
              : theme.color.bg.sunken,
        }
      : {}),
  }),
  well: (isSelected: boolean, layout: TileLayout) => ({
    width: layout === 'compact' ? theme.size.avatar.sm : theme.size.iconWell,
    height: layout === 'compact' ? theme.size.avatar.sm : theme.size.iconWell,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isSelected ? theme.color.brand.solid : theme.color.bg.sunken,
  }),
  text: (layout: TileLayout) => ({
    flex: layout === 'row' ? 1 : undefined,
    gap: theme.space.xxs,
  }),
}));

const PRESSED_SCALE = 0.98;
