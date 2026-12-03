import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { CoachMark } from './coach-mark';

export interface CoachHeaderProps {
  name: string;
  /** "Typing…" or what Max knows. */
  status: string;
  action?: ReactNode;
}

/** The chat's fixed header: Max, his status and an optional action. */
export function CoachHeader({ name, status, action }: CoachHeaderProps) {
  return (
    <View style={styles.header}>
      <CoachMark size="md" />
      <View style={styles.text}>
        <Text variant="title" accessibilityRole="header">
          {name}
        </Text>
        <Text variant="label" tone="tertiary" accessibilityLiveRegion="polite">
          {status}
        </Text>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    paddingHorizontal: theme.size.gutter,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.md,
    borderBottomWidth: theme.size.border.hairline,
    borderBottomColor: theme.color.border.soft,
  },
  text: { flex: 1 },
}));
