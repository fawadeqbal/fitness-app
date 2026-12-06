import { render, screen } from '@testing-library/react-native';

import { Button } from '../components/button';
import { Text } from '../primitives/text';
import { RestRing } from '../patterns/rest-ring';
import { radius, size } from '../tokens/space';

describe('gym design system', () => {
  it('keeps one radius family, ordered from tags to sheets', () => {
    const family = [radius.sm, radius.md, radius.lg, radius.row, radius.card, radius.sheet];
    expect(family).toEqual([8, 14, 16, 20, 24, 32]);
  });

  it('gives the hero action 72 dp, above the 64 dp player minimum', () => {
    expect(size.buttonHero).toBeGreaterThan(size.touchPlayer);
  });

  it('renders the hero Log set button with its label', async () => {
    await render(<Button label="Log set" size="hero" variant="move" onPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Log set' })).toBeTruthy();
  });

  it('labels the rest ring for screen readers in both phases', async () => {
    const { rerender } = await render(
      <RestRing progress={0.8} isEnding={false} accessibilityLabel="Rest, 74 seconds left">
        <Text variant="numericXL">1:14</Text>
      </RestRing>,
    );
    expect(screen.getByLabelText('Rest, 74 seconds left')).toBeTruthy();
    await rerender(
      <RestRing progress={0.05} isEnding accessibilityLabel="Rest, 6 seconds left">
        <Text variant="numericXL">0:06</Text>
      </RestRing>,
    );
    expect(screen.getByLabelText('Rest, 6 seconds left')).toBeTruthy();
    expect(screen.getByText('0:06')).toBeTruthy();
  });
});
