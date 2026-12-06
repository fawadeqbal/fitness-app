import { Children, Fragment, type ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

/** Rows in one card, divided by hairlines (settings). Pass `ListRow`s with `isFlat`. */
export function ListGroup({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View style={styles.group}>
      {rows.map((row, index) => (
        <Fragment key={index}>
          {index > 0 ? <View style={styles.divider} /> : null}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  group: {
    borderRadius: theme.radius.card,
    overflow: 'hidden',
    backgroundColor: theme.color.bg.surface,
    boxShadow: theme.elevation[1],
  },
  divider: { height: theme.size.border.hairline, backgroundColor: theme.color.border.soft },
}));
