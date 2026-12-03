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

/** A filter or choice chip. 48 dp tall; selection is shown by fill and a check, never colour alone. */
export function Chip({ label, isSelected, onPress, icon, testID }: ChipProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected }}
      style={({ pressed }) => styles.chip(isSelected, pressed)}
    >
      {isSelected ? (
        <Icon name="check" size="sm" tone="onBrand" />
      ) : icon ? (
        <Icon name={icon} size="sm" tone="secondary" />
      ) : null}
      <Text variant="label" tone={isSelected ? 'onBrand' : 'primary'}>
        {label}
      </Text>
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
}

/** Single-choice chips. Clearable groups work as optional filters. */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  isClearable = false,
  isScrollable = false,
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
          contentContainerStyle={styles.row}
        >
          {chips}
        </ScrollView>
      ) : (
        <View style={[styles.row, styles.wrap]}>{chips}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  chip: (isSelected: boolean, isPressed: boolean) => ({
    minHeight: theme.size.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.full,
    borderWidth: theme.size.border.hairline,
    borderColor: isSelected ? theme.color.brand.solid : theme.color.border.strong,
    backgroundColor: isSelected
      ? theme.color.brand.solid
      : isPressed
        ? theme.color.bg.sunken
        : theme.color.bg.surface,
  }),
  row: { flexDirection: 'row', gap: theme.space.sm },
  wrap: { flexWrap: 'wrap' },
}));
