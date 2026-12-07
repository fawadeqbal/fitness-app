import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import {
  ChipGroup,
  Pager,
  RadioChips,
  Switch,
  TOAST_DURATION_MS,
  ToastHost,
  useToastStore,
} from '../index';

describe('ui kit', () => {
  beforeEach(() => useToastStore.setState({ toasts: [] }));

  it('toasts disappear on their own, and undo runs once', async () => {
    jest.useFakeTimers();
    const onUndo = jest.fn();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<ToastHost />);
    act(() => useToastStore.getState().show({ message: 'Deleted', onUndo }));
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Deleted')).not.toBeInTheDocument();

    act(() => useToastStore.getState().show({ message: 'Saved' }));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('pages forward and back, disabling the ends', async () => {
    const onPage = jest.fn();
    const user = userEvent.setup();
    render(<Pager page={0} pageSize={25} total={60} onPage={onPage} />);
    expect(screen.getByText('1–25 of 60')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPage).toHaveBeenCalledWith(1);
  });

  it('switch and chip group are real, labelled controls', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [isOn, setOn] = useState(false);
      const [value, setValue] = useState<string[]>([]);
      return (
        <>
          <Switch label="Published" isOn={isOn} onChange={setOn} />
          <ChipGroup
            legend="Muscles"
            options={[{ value: 'abs', label: 'Abs' }]}
            value={value}
            onChange={setValue}
          />
        </>
      );
    }
    render(<Harness />);
    const toggle = screen.getByRole('switch', { name: 'Published' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    const chip = screen.getByRole('checkbox', { name: 'Abs' });
    await user.click(chip);
    expect(chip).toBeChecked();
    await user.click(chip);
    expect(chip).not.toBeChecked();
  });

  it('a disabled switch ignores clicks', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<Switch label="Paywall" isOn={false} onChange={onChange} isDisabled />);
    const toggle = screen.getByRole('switch', { name: 'Paywall' });
    expect(toggle).toBeDisabled();
    await user.click(toggle);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('radio chips pick exactly one option, with a legend for screen readers', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [value, setValue] = useState<'all' | 'trial'>('all');
      return (
        <RadioChips
          legend="Show"
          isLegendHidden
          options={[
            { value: 'all', label: 'Everyone' },
            { value: 'trial', label: 'Trials' },
          ]}
          value={value}
          onChange={setValue}
        />
      );
    }
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'Show' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Everyone' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Trials' }));
    expect(screen.getByRole('radio', { name: 'Trials' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Everyone' })).not.toBeChecked();
  });
});
