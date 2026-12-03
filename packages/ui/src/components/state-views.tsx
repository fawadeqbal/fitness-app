import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Stack } from '../primitives/stack';
import { Text } from '../primitives/text';
import { Button } from './button';

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  body: string;
  /** Empty states lead to action (rulebook). Optional only for "coming soon" placeholders. */
  action?: { label: string; onPress: () => void };
}

/** Teaches what will appear here and offers one way to get there. Never a blank screen. */
export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <Stack gap="md" align="center" padding="xl">
      <View style={styles.badge}>
        <Icon name={icon} size="xl" tone="brand" />
      </View>
      <Text variant="title" align="center" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="body" tone="secondary" align="center">
        {body}
      </Text>
      {action ? <Button label={action.label} onPress={action.onPress} variant="secondary" /> : null}
    </Stack>
  );
}

export interface ErrorStateProps {
  /** Plain-language message from i18n, never a raw error. */
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function ErrorState({ message, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <Stack gap="md" align="center" padding="xl" accessibilityRole="alert">
      <Icon name="warning" size="xl" tone="warning" />
      <Text variant="body" align="center">
        {message}
      </Text>
      <Button label={retryLabel} onPress={onRetry} variant="secondary" leadingIcon="retry" />
    </Stack>
  );
}

export interface SkeletonProps {
  /** Number of placeholder lines. */
  lines?: number;
  accessibilityLabel: string;
}

/** Loading placeholder. Static (no shimmer), so it is calm and Reduce-Motion safe by default. */
export function Skeleton({ lines = 3, accessibilityLabel }: SkeletonProps) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}
      style={styles.skeleton}
    >
      {Array.from({ length: lines }, (_, index) => (
        <View key={index} style={styles.line(index === lines - 1)} />
      ))}
    </View>
  );
}

const LAST_LINE_WIDTH = '60%';

const styles = StyleSheet.create((theme) => ({
  badge: {
    width: theme.size.avatar.lg,
    height: theme.size.avatar.lg,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skeleton: {
    gap: theme.space.sm,
    padding: theme.space.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.bg.surface,
  },
  line: (isLast: boolean) => ({
    height: theme.space.lg,
    width: isLast ? LAST_LINE_WIDTH : '100%',
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.bg.sunken,
  }),
}));
