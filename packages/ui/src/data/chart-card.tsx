import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Card } from '../components/card';
import { Text } from '../primitives/text';
import { TrendDelta, type TrendDeltaValue } from './trend-delta';

export interface ChartCardProps {
  title: string;
  /** The headline number, formatted: "6,120". */
  value?: string;
  /** After the value, smaller: "steps a day". */
  unit?: string;
  delta?: TrendDeltaValue;
  /** One quiet line under the headline: "Best Sat 11,204". */
  caption?: string;
  /** Beside the title, e.g. a compact Segmented range picker. */
  trailing?: ReactNode;
  /** Above the chart, e.g. FilterChips that switch the series. */
  filters?: ReactNode;
  /** When set, the card collapses to this one kind line instead of drawing an empty chart. */
  emptyMessage?: string;
  /** Under the chart: a legend or an action such as "Log weight". */
  footer?: ReactNode;
  /** The chart: BarChart, LineChart or anything else. */
  children?: ReactNode;
  testID?: string;
}

/**
 * The one shape for every chart: title, a headline number with its unit and change, optional
 * filters, the chart, then a footer. Cards with nothing to show collapse to one line.
 */
export function ChartCard({
  title,
  value,
  unit,
  delta,
  caption,
  trailing,
  filters,
  emptyMessage,
  footer,
  children,
  testID,
}: ChartCardProps) {
  if (emptyMessage !== undefined) {
    return (
      <Card padding="md" {...(testID ? { testID } : {})}>
        <View style={styles.emptyRow}>
          <View style={styles.grow}>
            <Text variant="bodyStrong" accessibilityRole="header">
              {title}
            </Text>
          </View>
          <Text variant="label" tone="tertiary">
            {emptyMessage}
          </Text>
        </View>
      </Card>
    );
  }
  return (
    <Card {...(testID ? { testID } : {})}>
      <View style={styles.head}>
        <View style={styles.grow}>
          <Text variant="bodyStrong" accessibilityRole="header">
            {title}
          </Text>
          {value !== undefined ? (
            <Text variant="numericM">
              {value}
              {unit ? (
                <Text variant="labelStrong" tone="tertiary">
                  {` ${unit}`}
                </Text>
              ) : null}
            </Text>
          ) : null}
          {delta ? <TrendDelta {...delta} /> : null}
          {caption ? (
            <Text variant="caption" tone="tertiary">
              {caption}
            </Text>
          ) : null}
        </View>
        {trailing}
      </View>
      {filters}
      {children}
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create((theme) => ({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.space.md },
  grow: { flex: 1, minWidth: 0, gap: theme.space.xxs },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md, flexWrap: 'wrap' },
}));
