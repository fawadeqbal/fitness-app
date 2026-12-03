import type { ReactNode } from 'react';
import { ScopedTheme } from 'react-native-unistyles';

/** Renders its children in the dark theme whatever the system setting (the workout player). */
export function DarkScope({ children }: { children: ReactNode }) {
  return <ScopedTheme name="dark">{children}</ScopedTheme>;
}
