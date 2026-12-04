import { render, screen } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';

import { Screen } from '../components/screen';
import { Text } from '../primitives/text';

type Node = ReturnType<typeof screen.getByText>;

/** The nearest host View above an element: the box Yoga lays the content out in. */
function hostViewAbove(node: Node): Node {
  let current = node.parent;
  while (current && current.type !== 'View') current = current.parent;
  if (!current) throw new Error('No host View above the element');
  return current;
}

/**
 * How much a box grows on Android and iOS. Yoga resolves `flexGrow` first and only falls back
 * to the `flex` shorthand when `flexGrow` is unset, unlike the web, where the last style wins.
 */
function nativeGrow(style: ViewStyle | null | undefined): number {
  if (!style) return 0;
  if (style.flexGrow !== undefined) return style.flexGrow;
  return typeof style.flex === 'number' && style.flex > 0 ? style.flex : 0;
}

describe('Screen layout on native', () => {
  it.each(['default', 'focused'] as const)(
    'a fixed %s screen fills the height between the top and the footer',
    async (layout) => {
      await render(
        <Screen isScrollable={false} layout={layout} footer={<Text>footer</Text>}>
          <Text>fixed</Text>
        </Screen>,
      );
      const content = hostViewAbove(screen.getByText('fixed'));
      const style = StyleSheet.flatten(content.props.style as ViewStyle);
      expect(nativeGrow(style)).toBeGreaterThan(0);
    },
  );

  it('scrolling content only grows in the focused layout', async () => {
    const { rerender } = await render(
      <Screen>
        <Text>scrolling</Text>
      </Screen>,
    );
    const flat = () =>
      StyleSheet.flatten(hostViewAbove(screen.getByText('scrolling')).props.style as ViewStyle);
    expect(nativeGrow(flat())).toBe(0);
    await rerender(
      <Screen layout="focused">
        <Text>scrolling</Text>
      </Screen>,
    );
    expect(nativeGrow(flat())).toBeGreaterThan(0);
  });
});
