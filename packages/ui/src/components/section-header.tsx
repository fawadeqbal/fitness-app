import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { Button } from './button';

export interface SectionHeaderProps {
  title: string;
  /** Short context at the end, e.g. "3 of 10". */
  meta?: string;
  /** One quiet line under the title, e.g. "From Health Connect". */
  subtitle?: string;
  action?: { label: string; onPress: () => void; testID?: string };
}

export function SectionHeader({ title, meta, subtitle, action }: SectionHeaderProps) {
  return (
    <View style={styles.row(action !== undefined)}>
      <View style={styles.title}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" tone="tertiary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {meta ? (
        <Text variant="label" tone="tertiary">
          {meta}
        </Text>
      ) : null}
      {action ? (
        <Button
          label={action.label}
          onPress={action.onPress}
          variant="ghost"
          {...(action.testID ? { testID: action.testID } : {})}
        />
      ) : null}
    </View>
  );
}

export interface SectionProps extends SectionHeaderProps {
  children: ReactNode;
  testID?: string;
}

/**
 * A titled group of content: the same header, and the same 12 dp rhythm below it, on every
 * screen. Screens stack sections instead of loose cards, so data reads in the order people think.
 */
export function Section({ children, testID, ...header }: SectionProps) {
  return (
    <View style={styles.section} testID={testID}>
      <SectionHeader {...header} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  // Only as tall as a touch target when there is an action to tap; otherwise just the text.
  row: (hasAction: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    ...(hasAction ? { minHeight: theme.size.touchMin } : {}),
  }),
  title: { flex: 1 },
  section: { gap: theme.space.md, marginTop: theme.space.sm },
}));
