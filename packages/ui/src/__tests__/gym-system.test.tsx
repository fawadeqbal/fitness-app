import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '../components/button';
import { Text } from '../primitives/text';
import { MiniPlayer } from '../patterns/mini-player';
import { RestRing } from '../patterns/rest-ring';
import { SetTable } from '../patterns/set-table';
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

  it('docks a running workout and goes back in on tap, lifting or resting', async () => {
    const onPress = jest.fn();
    const { rerender } = await render(
      <MiniPlayer
        title="Bench press · Set 2 of 4"
        timer="1:12"
        statusLabel="Lifting"
        accessibilityLabel="Back to workout. Bench press, set 2 of 4. Rest 1:12"
        onPress={onPress}
      />,
    );
    expect(screen.getByText('1:12')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Back to workout/ }));
    expect(onPress).toHaveBeenCalled();
    await rerender(
      <MiniPlayer
        title="Bench press · Set 2 of 4"
        timer={null}
        statusLabel="Lifting"
        accessibilityLabel="Back to workout"
        onPress={onPress}
      />,
    );
    expect(screen.getByText('Lifting')).toBeTruthy();
  });

  it('labels every set-table row and marks each state', async () => {
    const states = ['done', 'best', 'current', 'next'] as const;
    await render(
      <SetTable
        headers={{ set: 'Set', previous: 'Last time', today: 'Today' }}
        rows={states.map((state, index) => ({
          key: state,
          setLabel: String(index + 1),
          previous: '60 × 8',
          today: '62.5 × 8',
          state,
          accessibilityLabel: `Set ${index + 1}, ${state}`,
        }))}
      />,
    );
    for (const state of states) expect(screen.getByTestId(`set-row-${state}`)).toBeTruthy();
    expect(screen.getByLabelText('Set 2, best')).toBeTruthy();
  });
});
