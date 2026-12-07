import type { ReactNode } from 'react';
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
  /**
   * A row that joins the bar on top inside the same card, such as the running workout
   * (`MiniPlayer`). It draws its own divider, so it can render nothing when idle.
   */
  accessory?: ReactNode;
}

/**
 * Bottom tabs as one floating card above the home indicator. The current tab shows a soft violet
 * pill behind a filled icon and a bolder label, so it never relies on colour alone. Labels always
 * show. A running workout docks inside the same card instead of a second bar.
 */
export function TabBar({ items, accessibilityLabel, accessory }: TabBarProps) {
  return (
    <View style={styles.dock}>
      <View style={styles.card}>
        {accessory}
        <View
          style={styles.tabs}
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
              style={styles.item}
            >
              {({ pressed }) => (
                <>
                  <View style={styles.indicator(item.isActive, pressed)}>
                    <Icon
                      name={item.icon}
                      tone={item.isActive ? 'onBrandSoft' : 'secondary'}
                      isFilled={item.isActive}
                    />
                  </View>
                  <Text
                    variant={item.isActive ? 'captionStrong' : 'caption'}
                    tone={item.isActive ? 'onBrandSoft' : 'secondary'}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </>
              )}
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  // The dock matches the canvas, so the card looks like it floats over the screen.
  dock: {
    backgroundColor: theme.color.bg.canvas,
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.xs,
    paddingBottom: rt.insets.bottom + theme.space.sm,
  },
  card: {
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: theme.color.bg.bar,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
    boxShadow: theme.elevation[3],
  },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    height: theme.size.tabBar.height,
    paddingHorizontal: theme.space.xs,
  },
  item: {
    flex: 1,
    minHeight: theme.size.tabBar.item,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xxs,
  },
  indicator: (isActive: boolean, isPressed: boolean) => ({
    width: theme.size.tabBar.indicatorWidth,
    height: theme.size.tabBar.indicatorHeight,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isActive
      ? theme.color.brand.soft
      : isPressed
        ? theme.color.bg.tintPressed
        : 'transparent',
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
}));
