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
}

export interface TabBarProps {
  items: readonly TabBarItem[];
  /** Names the bar for screen readers, e.g. "Main". */
  accessibilityLabel: string;
}

/** Bottom tabs: the active one gets a soft pill behind a filled icon and a bolder label. */
export function TabBar({ items, accessibilityLabel }: TabBarProps) {
  return (
    <View style={styles.bar} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel}>
      <View style={styles.row}>
        {items.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: item.isActive }}
            onPress={item.onPress}
            style={styles.item}
          >
            <View style={styles.pill(item.isActive)}>
              <Icon
                name={item.icon}
                tone={item.isActive ? 'onBrandSoft' : 'tertiary'}
                isFilled={item.isActive}
              />
            </View>
            <Text
              variant={item.isActive ? 'captionStrong' : 'caption'}
              tone={item.isActive ? 'primary' : 'tertiary'}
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
  bar: {
    paddingBottom: rt.insets.bottom,
    backgroundColor: theme.color.bg.bar,
    borderTopWidth: theme.size.border.hairline,
    borderTopColor: theme.color.border.soft,
  },
  row: { flexDirection: 'row', height: theme.size.tabBar },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xs,
  },
  pill: (isActive: boolean) => ({
    width: theme.size.tabPill.width,
    height: theme.size.tabPill.height,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isActive ? theme.color.brand.soft : 'transparent',
  }),
}));
