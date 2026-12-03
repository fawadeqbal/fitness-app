import { useUnistyles } from 'react-native-unistyles';

/**
 * Colours for navigators (tab bar, headers) that take plain values instead of styles.
 * Keeps raw theme access inside packages/ui.
 */
export function useNavigationColors() {
  const { theme } = useUnistyles();
  return {
    background: theme.color.bg.surface,
    canvas: theme.color.bg.canvas,
    border: theme.color.border.subtle,
    active: theme.color.brand.solid,
    activeBackground: theme.color.brand.soft,
    inactive: theme.color.text.tertiary,
    text: theme.color.text.primary,
  } as const;
}
