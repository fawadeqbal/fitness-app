import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { PopIn } from '../motion/pop-in';
import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export type SetTableRowState = 'done' | 'best' | 'current' | 'next';

export interface SetTableRow {
  key: string;
  /** "1". */
  setLabel: string;
  /** Last session's matching set, "60 × 8", or "—". */
  previous: string;
  /** Today's set once logged, or the plan for it, "62.5 × 8". */
  today: string;
  state: SetTableRowState;
  /** The whole row for screen readers, e.g. "Set 2, personal best, 62.5 kg × 8". */
  accessibilityLabel: string;
}

export interface SetTableProps {
  rows: readonly SetTableRow[];
  headers: { set: string; previous: string; today: string };
}

/**
 * Every set of one exercise at once: what you did last time beside today. Done rows turn green
 * with a check, a personal best gold with a star, the set to do now is ringed in orange.
 */
export function SetTable({ rows, headers }: SetTableProps) {
  return (
    <View style={styles.table}>
      <View style={styles.row('next')} accessibilityElementsHidden importantForAccessibility="no">
        <View style={styles.setCol}>
          <Text variant="captionStrong" tone="tertiary">
            {headers.set}
          </Text>
        </View>
        <View style={styles.col}>
          <Text variant="captionStrong" tone="tertiary">
            {headers.previous}
          </Text>
        </View>
        <View style={styles.col}>
          <Text variant="captionStrong" tone="tertiary">
            {headers.today}
          </Text>
        </View>
        <View style={styles.markCol} />
      </View>
      {rows.map((row) => (
        <View
          key={row.key}
          style={styles.row(row.state)}
          accessible
          accessibilityLabel={row.accessibilityLabel}
          testID={`set-row-${row.state}`}
        >
          <View style={styles.setCol}>
            <Text variant="numericS" tone={row.state === 'next' ? 'tertiary' : 'primary'}>
              {row.setLabel}
            </Text>
          </View>
          <View style={styles.col}>
            <Text variant="label" tone="tertiary">
              {row.previous}
            </Text>
          </View>
          <View style={styles.col}>
            <Text variant="numericS" tone={row.state === 'next' ? 'tertiary' : 'primary'}>
              {row.today}
            </Text>
          </View>
          <View style={styles.markCol}>
            <View style={styles.mark(row.state)}>
              {row.state === 'done' ? (
                <PopIn>
                  <Icon name="check" size="sm" tone="onBrand" />
                </PopIn>
              ) : null}
              {row.state === 'best' ? <Icon name="star" size="sm" tone="onXp" isFilled /> : null}
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  table: { gap: theme.space.xs },
  row: (state: SetTableRowState) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touchMin,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    backgroundColor:
      state === 'done'
        ? theme.color.status.successSoft
        : state === 'best'
          ? theme.color.accent.xpSoft
          : state === 'current'
            ? theme.color.bg.surface
            : 'transparent',
    borderWidth: state === 'current' ? theme.size.border.thick : 0,
    borderColor: theme.color.accent.move,
  }),
  setCol: { width: theme.size.setMark },
  col: { flex: 1 },
  markCol: { width: theme.size.setMark, alignItems: 'flex-end' },
  mark: (state: SetTableRowState) => ({
    width: theme.size.setMark,
    height: theme.size.setMark,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor:
      state === 'done'
        ? theme.color.status.success
        : state === 'best'
          ? theme.color.accent.xp
          : 'transparent',
    borderWidth: state === 'next' || state === 'current' ? theme.size.border.thick : 0,
    borderColor: state === 'current' ? theme.color.accent.move : theme.color.border.subtle,
  }),
}));
