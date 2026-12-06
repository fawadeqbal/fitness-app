import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface HeroCardProps {
  /** Small line above the title, in the Move colour. */
  eyebrow: string;
  title: string;
  meta?: string;
  /** Extra content under the meta, such as muscle tags. */
  details?: ReactNode;
  /** The card's actions, below the tinted header. */
  children: ReactNode;
}

/** The card that holds a screen's main action: a Move wash behind the header, actions below. */
export function HeroCard({ eyebrow, title, meta, details, children }: HeroCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.wash}>
        <Text variant="labelStrong" tone="onMoveSoft">
          {eyebrow}
        </Text>
        <Text variant="titleLarge" accessibilityRole="header">
          {title}
        </Text>
        {meta ? (
          <Text variant="label" tone="secondary">
            {meta}
          </Text>
        ) : null}
        {details}
      </View>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    borderRadius: theme.radius.card,
    overflow: 'hidden',
    backgroundColor: theme.color.bg.surface,
    boxShadow: theme.elevation[1],
  },
  wash: {
    gap: theme.space.xs,
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.lg,
    paddingBottom: theme.space.md,
    backgroundImage: theme.color.gradient.moveWash,
  },
  actions: {
    gap: theme.space.sm,
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.lg,
  },
}));
