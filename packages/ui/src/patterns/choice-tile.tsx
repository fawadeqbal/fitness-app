import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface ChoiceTileProps {
  title: string;
  subtitle?: string;
  icon: IconName;
  isSelected: boolean;
  onPress: () => void;
  /** `radio` for one-of-many (a goal), `checkbox` for any-of (equipment, days). */
  role?: 'radio' | 'checkbox';
  /** `tile`: icon above text (grids). `row`: icon beside text (lists). `compact`: small square. */
  layout?: 'tile' | 'row' | 'compact';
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
      <View style={styles.well(isSelected, layout)}>
        <Icon
          name={icon}
          size={layout === 'compact' ? 'md' : 'lg'}
          tone={isSelected ? 'onBrand' : 'secondary'}
          isFilled={isSelected}
        />
      </View>
      <View style={styles.text(layout)}>
        <Text
          variant={layout === 'compact' ? 'captionStrong' : 'bodyStrong'}
          align={layout === 'compact' ? 'center' : 'start'}
        >
          {title}
        </Text>
        {subtitle && layout !== 'compact' ? (
          <Text variant="label" tone="tertiary">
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

const styles = StyleSheet.create((theme) => ({
  tile: (isSelected: boolean, isPressed: boolean, layout: 'tile' | 'row' | 'compact') => ({
    flexDirection: layout === 'row' ? 'row' : 'column',
    alignItems: layout === 'tile' ? 'flex-start' : 'center',
    justifyContent: layout === 'tile' ? 'space-between' : 'center',
    gap: layout === 'compact' ? theme.space.xs : theme.space.md,
    minHeight: layout === 'tile' ? theme.size.badge * 2 : theme.size.touchMin + theme.space.lg,
    padding: layout === 'compact' ? theme.space.sm : theme.space.lg,
    borderRadius: theme.radius.lg,
    borderWidth: theme.size.border.thick,
    borderColor: isSelected
      ? theme.color.brand.solid
      : isPressed
        ? theme.color.border.strong
        : theme.color.border.soft,
    backgroundColor: isSelected ? theme.color.brand.soft : theme.color.bg.surface,
    transform: [{ scale: isPressed ? PRESSED_SCALE : 1 }],
  }),
  well: (isSelected: boolean, layout: 'tile' | 'row' | 'compact') => ({
    width: layout === 'compact' ? theme.size.avatar.sm : theme.size.avatar.md,
    height: layout === 'compact' ? theme.size.avatar.sm : theme.size.avatar.md,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isSelected ? theme.color.brand.solid : theme.color.bg.sunken,
  }),
  text: (layout: 'tile' | 'row' | 'compact') => ({
    flex: layout === 'row' ? 1 : undefined,
    gap: theme.space.xxs,
  }),
}));

const PRESSED_SCALE = 0.98;
