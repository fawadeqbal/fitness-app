import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { PopIn } from '../motion/pop-in';
import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export type SetChipState = 'done' | 'current' | 'todo';

export interface SetChip {
  /** "60 × 10" for a logged set, "Set 3" otherwise. */
  label: string;
  state: SetChipState;
}

export interface SetChipsProps {
  sets: readonly SetChip[];
  /** e.g. "Set 3 of 4. Done: 60 kg × 10, 60 kg × 9". */
  accessibilityLabel: string;
}

/** The current exercise's sets at a glance: logged ones show what you did, the current is ringed. */
export function SetChips({ sets, accessibilityLabel }: SetChipsProps) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="summary"
      accessibilityLabel={accessibilityLabel}
    >
      {sets.map((set, index) => (
        <View key={`${set.label}-${index}`} style={styles.chip(set.state)}>
          {set.state === 'done' ? (
            <PopIn>
              <Icon name="check" size="sm" tone="onBrandSoft" />
            </PopIn>
          ) : null}
          <Text
            variant="captionStrong"
            tone={
              set.state === 'done'
                ? 'onBrandSoft'
                : set.state === 'current'
                  ? 'primary'
                  : 'tertiary'
            }
            numberOfLines={1}
          >
            {set.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', gap: theme.space.xs + theme.space.xxs },
  chip: (state: SetChipState) => ({
    flex: 1,
    minHeight: theme.size.control.pill + theme.space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xxs,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.md,
    backgroundColor:
      state === 'done'
        ? theme.color.brand.soft
        : state === 'current'
          ? theme.color.bg.surface
          : theme.color.bg.tintStrong,
    borderWidth: state === 'current' ? theme.size.border.thick : 0,
    borderColor: theme.color.brand.solid,
  }),
}));
