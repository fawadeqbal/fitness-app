import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { AppTheme } from '../tokens';

type SpaceToken = keyof AppTheme['space'];

export interface StackProps extends Pick<
  ViewProps,
  'accessibilityLabel' | 'accessibilityRole' | 'accessible' | 'testID' | 'importantForAccessibility'
> {
  direction?: 'column' | 'row';
  gap?: SpaceToken;
  padding?: SpaceToken;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between';
  /** Take the remaining space in the parent stack. */
  grow?: boolean;
  /** Share the row equally with siblings that also set it (grid cells), whatever their content. */
  isEqual?: boolean;
  wrap?: boolean;
  children?: ReactNode;
}

const FLEX = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  between: 'space-between',
} as const;

/** Layout primitive. Spacing takes tokens only (`gap="md"`), so feature code never writes numbers. */
export function Stack({
  direction = 'column',
  gap = 'none',
  padding = 'none',
  align = 'stretch',
  justify = 'start',
  grow = false,
  isEqual = false,
  wrap = false,
  children,
  ...rest
}: StackProps) {
  return (
    <View
      {...rest}
      style={styles.stack(direction, gap, padding, align, justify, grow || isEqual, wrap, isEqual)}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  stack: (
    direction: 'column' | 'row',
    gap: SpaceToken,
    padding: SpaceToken,
    align: NonNullable<StackProps['align']>,
    justify: NonNullable<StackProps['justify']>,
    grow: boolean,
    wrap: boolean,
    isEqual: boolean,
  ) => ({
    flexDirection: direction,
    gap: theme.space[gap],
    padding: theme.space[padding],
    alignItems: FLEX[align],
    justifyContent: FLEX[justify],
    flexGrow: grow ? 1 : 0,
    flexShrink: grow ? 1 : 0,
    flexWrap: wrap ? 'wrap' : 'nowrap',
    ...(isEqual ? { flexBasis: 0 } : {}),
  }),
}));
