import { fireEvent, render, screen } from '@testing-library/react-native';

import { WeekDayPicker, type PickerDay } from '../patterns/week-day-picker';

const day = (key: string, overrides: Partial<PickerDay> = {}): PickerDay => ({
  key,
  weekday: 'Mon',
  date: key.slice(-1),
  accessibilityLabel: `Day ${key}`,
  isToday: false,
  plannedCount: 0,
  ...overrides,
});

describe('WeekDayPicker', () => {
  const days = [
    day('d1', { isToday: true, plannedCount: 5 }),
    day('d2', { plannedCount: 1 }),
    day('d3'),
  ];

  it('is a tab list with the picked day selected', async () => {
    await render(
      <WeekDayPicker
        days={days}
        selectedKey="d2"
        onSelect={jest.fn()}
        accessibilityLabel="Days of the week"
      />,
    );
    expect(screen.getByRole('tab', { name: 'Day d2' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Day d1' })).not.toBeSelected();
  });

  it('picks a day on press', async () => {
    const onSelect = jest.fn();
    await render(
      <WeekDayPicker days={days} selectedKey="d1" onSelect={onSelect} accessibilityLabel="Days" />,
    );
    await fireEvent.press(screen.getByRole('tab', { name: 'Day d3' }));
    expect(onSelect).toHaveBeenCalledWith('d3');
  });
});
