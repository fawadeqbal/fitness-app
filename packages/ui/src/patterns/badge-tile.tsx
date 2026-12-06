import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface BadgeTileProps {
  icon: IconName;
  name: string;
  isEarned: boolean;
  /** How to earn it, or the progress, read after the name: "2 of 3 days". */
  detail: string;
  /** Screen-reader word for the locked state, e.g. "Locked". */
  lockedLabel: string;
}

/** A badge: earned ones are filled; locked ones show a lock icon and the word, never colour alone. */
export function BadgeTile({ icon, name, isEarned, detail, lockedLabel }: BadgeTileProps) {
  return (
    <View
      style={styles.tile}
      accessible
      accessibilityRole="image"
      accessibilityLabel={[name, isEarned ? null : lockedLabel, detail].filter(Boolean).join(', ')}
    >
      <View style={styles.well(isEarned)}>
        <Icon name={icon} size="xl" tone={isEarned ? 'onXpSoft' : 'disabled'} isFilled={isEarned} />
        {isEarned ? null : (
          <View style={styles.lock}>
            <Icon name="lock" size="sm" tone="disabled" />
          </View>
        )}
      </View>
      <Text
        variant={isEarned ? 'captionStrong' : 'caption'}
        align="center"
        tone={isEarned ? 'primary' : 'tertiary'}
      >
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  tile: {
    width: '22%',
    alignItems: 'center',
    gap: theme.space.xs,
  },
  well: (isEarned: boolean) => ({
    width: theme.size.badge,
    height: theme.size.badge,
    borderRadius: theme.radius.row,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isEarned ? theme.color.accent.xpSoft : theme.color.bg.sunken,
  }),
  lock: {
    position: 'absolute',
    bottom: theme.space.xs,
    end: theme.space.xs,
  },
}));
