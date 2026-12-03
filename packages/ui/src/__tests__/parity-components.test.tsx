import { fireEvent, render, screen } from '@testing-library/react-native';

import { BodyMap } from '../body/body-map';
import { ChoiceTile } from '../patterns/choice-tile';
import { ShareCard } from '../patterns/share-card';

describe('ChoiceTile', () => {
  it.each(['tile', 'row', 'compact'] as const)(
    'announces its role and checked state in the %s layout',
    async (layout) => {
      const onPress = jest.fn();
      await render(
        <ChoiceTile
          title="Build muscle"
          subtitle="Get stronger"
          icon="train"
          isSelected
          onPress={onPress}
          role="checkbox"
          layout={layout}
        />,
      );
      const tile = screen.getByRole('checkbox', { name: 'Build muscle, Get stronger' });
      expect(tile).toBeChecked();
      fireEvent.press(tile);
      expect(onPress).toHaveBeenCalledTimes(1);
    },
  );

  it('is a radio by default and unchecked when not selected', async () => {
    await render(
      <ChoiceTile title="Lose fat" icon="move" isSelected={false} onPress={jest.fn()} />,
    );
    expect(screen.getByRole('radio', { name: 'Lose fat' })).not.toBeChecked();
  });
});

describe('ShareCard', () => {
  it('reads as one image with every fact', async () => {
    await render(
      <ShareCard
        eyebrow="Pulse · Week 2"
        title="New PR!"
        subtitle="Goblet squat 14 kg × 10"
        facts={[
          { icon: 'streak', label: '3-week streak' },
          { icon: 'timer', label: '31 min' },
        ]}
      />,
    );
    expect(
      screen.getByLabelText(
        'Pulse · Week 2, New PR!, Goblet squat 14 kg × 10, 3-week streak, 31 min',
      ),
    ).toBeOnTheScreen();
  });
});

describe('BodyMap mark mode', () => {
  it('lets the person tap muscles to mark them', async () => {
    const onSelect = jest.fn();
    await render(
      <BodyMap
        side="front"
        mode={{ kind: 'mark', focus: ['chest'], avoid: ['abs'] }}
        onSelect={onSelect}
        accessibilityLabel="Body"
      />,
    );
    fireEvent.press(screen.getByTestId('muscle-chest'));
    expect(onSelect).toHaveBeenCalledWith('chest');
  });
});
