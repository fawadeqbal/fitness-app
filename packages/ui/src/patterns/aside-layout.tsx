import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface AsideLayoutProps {
  /** The narrow column at the start, such as the body that reshapes with the sliders. */
  aside: ReactNode;
  children: ReactNode;
}

/** A narrow, vertically centred column at the start and the form beside it (start/end, RTL-safe). */
export function AsideLayout({ aside, children }: AsideLayoutProps) {
  return (
    <View style={styles.row}>
      <View style={styles.aside}>{aside}</View>
      <View style={styles.main}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.space.lg },
  aside: { width: theme.size.aside, justifyContent: 'center' },
  main: { flex: 1, minWidth: 0, gap: theme.space.md },
}));
