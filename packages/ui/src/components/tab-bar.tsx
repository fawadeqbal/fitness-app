import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface TabBarItem {
  key: string;
  label: string;
  icon: IconName;
  isActive: boolean;
  onPress: () => void;
  /** Stable id for end-to-end tests, the same in every language. */
  testID?: string;
}

export interface TabBarProps {
  items: readonly TabBarItem[];
  /** Names the bar for screen readers, e.g. "Main". */
  accessibilityLabel: string;
}

/**
 * Bottom tabs as a floating glass capsule above the home indicator. The current tab sits on a
 * soft violet pill with a filled icon and a bolder label, so it never relies on colour alone.
 * Labels always show.
 */
export function TabBar({ items, accessibilityLabel }: TabBarProps) {
  return (
    <View style={styles.dock}>
      <View
        style={styles.capsule}
        accessibilityRole="tablist"
        accessibilityLabel={accessibilityLabel}
      >
        {items.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: item.isActive }}
            testID={item.testID}
            onPress={item.onPress}
            style={({ pressed }) => styles.item(item.isActive, pressed)}
          >
            <Icon
              name={item.icon}
              tone={item.isActive ? 'onBrandSoft' : 'secondary'}
              isFilled={item.isActive}
            />
            <Text
              variant={item.isActive ? 'captionStrong' : 'caption'}
              tone={item.isActive ? 'onBrandSoft' : 'secondary'}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  // The dock matches the canvas, so the capsule looks like it floats over the screen.
  dock: {
    backgroundColor: theme.color.bg.canvas,
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.xs,
    paddingBottom: rt.insets.bottom + theme.space.sm,
  },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xxs,
    height: theme.size.tabBar.height,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.bar,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
    boxShadow: theme.elevation[3],
  },
  item: (isActive: boolean, isPressed: boolean) => ({
    flex: 1,
    height: theme.size.tabBar.item,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xxs,
    backgroundColor: isActive
      ? theme.color.brand.soft
      : isPressed
        ? theme.color.bg.tintPressed
        : 'transparent',
  }),
}));
