import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text as NativeText } from 'react-native';

import { Button } from '../components/button';
import { Screen } from '../components/screen';
import { Slider, valueAt } from '../components/slider';
import { SwitchRow } from '../components/switch-row';
import { AsideLayout } from '../patterns/aside-layout';
import { ChoiceTile } from '../patterns/choice-tile';
import { DayToggle } from '../patterns/day-toggle';
import { QuestRow } from '../patterns/quest-row';

describe('valueAt', () => {
  const range = { min: 120, max: 220, step: 1, isRtl: false };

  it('maps the track position to a whole value, clamped to the range', () => {
    expect(valueAt(0, 200, range)).toBe(120);
    expect(valueAt(100, 200, range)).toBe(170);
    expect(valueAt(201, 200, range)).toBe(220);
    expect(valueAt(-5, 200, range)).toBe(120);
  });

  it('runs from the right in right-to-left layouts', () => {
    expect(valueAt(0, 200, { ...range, isRtl: true })).toBe(220);
  });

  it('falls back to the minimum before the track is measured', () => {
    expect(valueAt(50, 0, range)).toBe(120);
  });
});

describe('Slider', () => {
  it('is an adjustable control that screen readers step by one, within the range', async () => {
    const onChange = jest.fn();
    const { rerender } = await render(
      <Slider label="Age" unit="yrs" value={25} min={13} max={90} onChange={onChange} />,
    );
    const slider = screen.getByRole('adjustable', { name: 'Age' });
    expect(slider).toHaveAccessibilityValue({ min: 13, max: 90, now: 25, text: '25 yrs' });
    // The visible readout is hidden from screen readers: the control itself says the value.
    expect(screen.getByText('25', { includeHiddenElements: true })).toBeOnTheScreen();

    await fireEvent(slider, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent(slider, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onChange.mock.calls).toEqual([[26], [24]]);

    onChange.mockClear();
    await rerender(<Slider label="Age" value={90} min={13} max={90} onChange={onChange} />);
    await fireEvent(screen.getByRole('adjustable', { name: 'Age' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('DayToggle', () => {
  it('is a checkbox named by the full day', async () => {
    const onPress = jest.fn();
    await render(<DayToggle label="Mo" accessibilityLabel="Monday" isSelected onPress={onPress} />);
    const day = screen.getByRole('checkbox', { name: 'Monday' });
    expect(day).toBeChecked();
    await fireEvent.press(day);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('prototype layouts', () => {
  it.each(['wide', 'square'] as const)('renders a %s choice tile', async (layout) => {
    await render(
      <ChoiceTile
        title="Bench"
        subtitle="Flat"
        icon="bench"
        layout={layout}
        isSelected
        onPress={jest.fn()}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Bench, Flat' })).toBeChecked();
  });

  it('renders a card switch row with an icon', async () => {
    const onChange = jest.fn();
    await render(
      <SwitchRow label="Fasting" value={false} onChange={onChange} icon="night" variant="card" />,
    );
    await fireEvent.press(screen.getByRole('switch', { name: 'Fasting' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it.each(['brandTonal', 'successTonal'] as const)('renders the %s button', async (variant) => {
    await render(<Button label="Connect" variant={variant} size="sm" onPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Connect' })).toBeOnTheScreen();
  });

  it('lays out a focused screen with an aside', async () => {
    await render(
      <Screen layout="focused" footer={<NativeText>Footer</NativeText>}>
        <AsideLayout aside={<NativeText>Body</NativeText>}>
          <NativeText>Form</NativeText>
        </AsideLayout>
      </Screen>,
    );
    expect(screen.getByText('Body')).toBeOnTheScreen();
    expect(screen.getByText('Form')).toBeOnTheScreen();
    expect(screen.getByText('Footer')).toBeOnTheScreen();
  });
});

describe('QuestRow', () => {
  it('opens an open quest and says its state and reward', async () => {
    const onPress = jest.fn();
    await render(
      <QuestRow
        title="Log 2 meals"
        reward="+10 XP"
        isDone={false}
        stateLabel="Not done yet"
        onPress={onPress}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Log 2 meals, Not done yet, +10 XP' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is not a button once done', async () => {
    await render(<QuestRow title="Log 2 meals" reward="+10 XP" isDone stateLabel="Done" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByLabelText('Log 2 meals, Done, +10 XP')).toBeOnTheScreen();
  });
});
