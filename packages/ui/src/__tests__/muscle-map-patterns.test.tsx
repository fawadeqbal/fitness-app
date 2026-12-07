import { fireEvent, render, screen } from '@testing-library/react-native';

import { BodyMap } from '../body/body-map';
import { BottomSheet } from '../components/bottom-sheet';
import { Button } from '../components/button';
import { Text } from '../primitives/text';
import { SetChips } from '../patterns/set-chips';
import { SpotlightCard } from '../patterns/spotlight-card';
import { WeekStrip } from '../patterns/week-strip';

describe('muscle map patterns', () => {
  it('rings the selected area on the body map and taps a muscle', async () => {
    const onSelect = jest.fn();
    await render(
      <BodyMap
        side="front"
        size="md"
        mode={{ kind: 'area', levels: { quads: 3 }, selected: ['chest'] }}
        onSelect={onSelect}
        accessibilityLabel="Front view"
      />,
    );
    await fireEvent.press(screen.getByTestId('muscle-chest'));
    expect(onSelect).toHaveBeenCalledWith('chest');
  });

  it('opens a bottom sheet with a toolbar and closes from the button', async () => {
    const onClose = jest.fn();
    await render(
      <BottomSheet
        isOpen
        title="Chest"
        subtitle="8 exercises"
        closeLabel="Close"
        onClose={onClose}
        toolbar={<Text>Filters</Text>}
        footer={<Text>Done</Text>}
      >
        <Text>Bench press</Text>
      </BottomSheet>,
    );
    expect(screen.getByRole('header', { name: 'Chest' })).toBeTruthy();
    expect(screen.getByText('8 exercises')).toBeTruthy();
    expect(screen.getByText('Filters')).toBeTruthy();
    expect(screen.getByText('Done')).toBeTruthy();
    const [scrim] = screen.getAllByRole('button', { name: 'Close' });
    if (scrim) await fireEvent.press(scrim);
    expect(onClose).toHaveBeenCalled();
  });

  it('draws a plain sheet without subtitle or toolbar', async () => {
    await render(
      <BottomSheet isOpen title="Back" closeLabel="Close" onClose={jest.fn()}>
        <Text>Row</Text>
      </BottomSheet>,
    );
    expect(screen.getByText('Row')).toBeTruthy();
  });

  it('reads the week strip as one summary', async () => {
    await render(
      <WeekStrip
        accessibilityLabel="2 of 4 workouts this week"
        days={[
          { label: 'M', state: 'done' },
          { label: 'T', state: 'rest' },
          { label: 'W', state: 'today' },
          { label: 'T', state: 'open' },
        ]}
      />,
    );
    expect(screen.getByLabelText('2 of 4 workouts this week')).toBeTruthy();
  });

  it('reads the set chips as one summary', async () => {
    await render(
      <SetChips
        accessibilityLabel="Set 2 of 3"
        sets={[
          { label: '60 × 10', state: 'done' },
          { label: 'Set 2', state: 'current' },
          { label: 'Set 3', state: 'todo' },
        ]}
      />,
    );
    expect(screen.getByLabelText('Set 2 of 3')).toBeTruthy();
    expect(screen.getByText('60 × 10')).toBeTruthy();
  });

  it('shows a spotlight card with art and actions', async () => {
    const onStart = jest.fn();
    await render(
      <SpotlightCard
        eyebrow="Today’s workout"
        eyebrowIcon="night"
        title="Push day"
        meta="5 exercises"
        body="Chest and shoulders"
        art={<Text>Art</Text>}
      >
        <Button label="Start" variant="spotlight" leadingIcon="play" onPress={onStart} />
        <Button label="Preview" variant="spotlightTint" onPress={jest.fn()} />
      </SpotlightCard>,
    );
    expect(screen.getByRole('header', { name: 'Push day' })).toBeTruthy();
    expect(screen.getByText('TODAY’S WORKOUT')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    expect(onStart).toHaveBeenCalled();
  });

  it('shows a bare spotlight card', async () => {
    await render(<SpotlightCard eyebrow="Rest day" title="Recover" />);
    expect(screen.getByText('Recover')).toBeTruthy();
  });
});
