import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '../components/button';
import { Dialog } from '../components/dialog';
import { TextField } from '../components/text-field';
import { IconButton } from '../components/icon-button';
import { Stepper } from '../patterns/stepper';

describe('Button', () => {
  it('is a labelled button that fires onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Start workout" leadingIcon="play" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Start workout' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each(['primary', 'secondary', 'ghost', 'danger'] as const)(
    'renders the %s variant',
    async (variant) => {
      await render(<Button label="Go" variant={variant} size="player" onPress={jest.fn()} />);
      expect(screen.getByRole('button', { name: 'Go' })).toBeOnTheScreen();
    },
  );

  it('announces busy and ignores presses while loading or disabled', async () => {
    const onPress = jest.fn();
    const { rerender } = await render(<Button label="Save" isLoading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    await rerender(
      <Button label="Save" isDisabled size="lg" variant="secondary" isLoading onPress={onPress} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('IconButton', () => {
  it('requires and exposes a label', async () => {
    const onPress = jest.fn();
    await render(
      <IconButton icon="close" accessibilityLabel="End workout" onPress={onPress} size="player" />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe('Stepper', () => {
  const props = {
    label: 'Weight',
    value: '12.5',
    unit: 'kg',
    decreaseLabel: 'Less weight',
    increaseLabel: 'More weight',
  };

  it('reads label, value and unit together and steps both ways', async () => {
    const onDecrease = jest.fn();
    const onIncrease = jest.fn();
    await render(<Stepper {...props} onDecrease={onDecrease} onIncrease={onIncrease} />);
    expect(screen.getByLabelText('Weight: 12.5 kg')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Less weight' }));
    await fireEvent.press(screen.getByRole('button', { name: 'More weight' }));
    expect(onDecrease).toHaveBeenCalledTimes(1);
    expect(onIncrease).toHaveBeenCalledTimes(1);
  });

  it('can block going lower and works without a unit', async () => {
    const onDecrease = jest.fn();
    await render(
      <Stepper
        {...props}
        unit={undefined as unknown as string}
        value="0"
        isDecreaseDisabled
        onDecrease={onDecrease}
        onIncrease={jest.fn()}
      />,
    );
    expect(screen.getByLabelText('Weight: 0')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Less weight' }));
    expect(onDecrease).not.toHaveBeenCalled();
  });
});

describe('Dialog', () => {
  it('shows title and body and offers a safe and a confirm choice', async () => {
    const cancel = jest.fn();
    const confirm = jest.fn();
    await render(
      <Dialog
        isOpen
        title="End this workout?"
        body="We'll save your sets."
        cancel={{ label: 'Keep going', onPress: cancel }}
        confirm={{ label: 'Save and end', onPress: confirm }}
      />,
    );
    expect(screen.getByRole('header', { name: 'End this workout?' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Keep going' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save and end' }));
    expect(cancel).toHaveBeenCalled();
    expect(confirm).toHaveBeenCalled();
  });
});

describe('TextField', () => {
  it('is labelled, reports typing and shows helper text', async () => {
    const onChangeText = jest.fn();
    await render(
      <TextField label="Email" value="" onChangeText={onChangeText} helper="We'll send a code." />,
    );
    await fireEvent.changeText(screen.getByLabelText('Email'), 'a@b.co');
    expect(onChangeText).toHaveBeenCalledWith('a@b.co');
    expect(screen.getByText("We'll send a code.")).toBeOnTheScreen();
  });

  it('shows an error in words, not colour alone', async () => {
    await render(
      <TextField
        label="Code"
        value="12"
        onChangeText={jest.fn()}
        onBlur={jest.fn()}
        isCode
        error="Enter all 6 digits."
      />,
    );
    expect(screen.getByText('⚠ Enter all 6 digits.')).toBeOnTheScreen();
  });
});
