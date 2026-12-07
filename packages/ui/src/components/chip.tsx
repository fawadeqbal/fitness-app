import { Pressable, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface ChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  icon?: IconName;
  testID?: string;
}

/**
 * A filter or choice chip: a 40 dp pill with hit slop to the 48 dp target. Selection is shown
 * by a soft brand fill and a check, never colour alone.
 */
export function Chip({ label, isSelected, onPress, icon, testID }: ChipProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected }}
      hitSlop={CHIP_HIT_SLOP}
      style={({ pressed }) => styles.chip(isSelected, pressed)}
    >
      {isSelected ? (
        <Icon name="check" size="md" tone="onBrandSoft" />
      ) : icon ? (
        <Icon name={icon} size="md" tone="secondary" />
      ) : null}
      <Text variant="labelStrong" tone={isSelected ? 'onBrandSoft' : 'secondary'}>
        {label}
      </Text>
    </Pressable>
  );
}

export interface FilterChipProps {
  label: string;
  /** Read out as the button's name, e.g. "Remove filter Yoga". */
  removeLabel: string;
  onRemove: () => void;
}

/** An applied filter: a filled chip with a close mark that removes it. */
export function FilterChip({ label, removeLabel, onRemove }: FilterChipProps) {
  return (
    <Pressable
      onPress={onRemove}
      accessibilityRole="button"
      accessibilityLabel={removeLabel}
      hitSlop={CHIP_HIT_SLOP}
      style={({ pressed }) => styles.filter(pressed)}
    >
      <Text variant="labelStrong" tone="onBrandSoft">
        {label}
      </Text>
      <Icon name="close" size="sm" tone="onBrandSoft" />
    </Pressable>
  );
}

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
}

export interface ChipGroupProps<T extends string> {
  /** Names the group for screen readers, e.g. "Equipment". */
  label: string;
  options: readonly ChipOption<T>[];
  value: T | undefined;
  /** Called with undefined when the selected chip is pressed again (when `isClearable`). */
  onChange: (value: T | undefined) => void;
  isClearable?: boolean;
  /** Scrolls sideways instead of wrapping. */
  isScrollable?: boolean;
  /**
   * Inside a card: the scrolling row reaches the card's edges, so chips slide out under the
   * edge instead of being cut at the card's padding. Matches Card's default padding.
   */
  isEdgeToEdge?: boolean;
}

/** Single-choice chips. Clearable groups work as optional filters. */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  isClearable = false,
  isScrollable = false,
  isEdgeToEdge = false,
}: ChipGroupProps<T>) {
  const chips = options.map((option) => (
    <Chip
      key={option.value}
      label={option.label}
      {...(option.icon ? { icon: option.icon } : {})}
      isSelected={option.value === value}
      onPress={() => onChange(option.value === value && isClearable ? undefined : option.value)}
    />
  ));
  return (
    <View accessibilityLabel={label} accessibilityRole="radiogroup">
      {isScrollable ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={isEdgeToEdge ? styles.bleed : undefined}
          contentContainerStyle={[styles.row, isEdgeToEdge ? styles.bleedContent : undefined]}
        >
          {chips}
        </ScrollView>
      ) : (
        <View style={[styles.row, styles.wrap]}>{chips}</View>
      )}
    </View>
  );
}

/** 40 + 4 + 4 = the 48 dp minimum target. */
const CHIP_HIT_SLOP = 4;

const styles = StyleSheet.create((theme) => ({
  bleed: { marginHorizontal: -theme.space.lg },
  bleedContent: { paddingHorizontal: theme.space.lg },
  chip: (isSelected: boolean, isPressed: boolean) => ({
    height: theme.size.control.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs + theme.space.xxs,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.full,
    borderWidth: theme.size.border.hairline,
    borderColor: isSelected
      ? theme.color.brand.solid
      : isPressed
        ? theme.color.border.strong
        : theme.color.border.subtle,
    backgroundColor: isSelected ? theme.color.brand.soft : theme.color.bg.surface,
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  filter: (isPressed: boolean) => ({
    height: theme.size.control.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    paddingStart: theme.space.lg,
    paddingEnd: theme.space.md,
    borderRadius: theme.radius.full,
    borderWidth: theme.size.border.hairline,
    borderColor: isPressed ? theme.color.brand.solid : theme.color.brand.soft,
    backgroundColor: theme.color.brand.soft,
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  row: { flexDirection: 'row', gap: theme.space.sm },
  wrap: { flexWrap: 'wrap' },
}));
