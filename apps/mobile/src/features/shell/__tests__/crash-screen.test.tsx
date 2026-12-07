import { fireEvent, render, screen } from '@testing-library/react-native';

import { reportError } from '@/lib/report-error';

import { CrashScreen } from '../screens/crash-screen';

jest.mock('@/lib/report-error', () => ({ reportError: jest.fn() }));

describe('CrashScreen', () => {
  it('reports the crash, reassures the person and retries', async () => {
    const error = new Error('render failed');
    const retry = jest.fn(async () => undefined);
    await render(<CrashScreen error={error} retry={retry} />);
    expect(
      screen.getByText('This screen hit a problem. Your logged workouts and meals are safe.'),
    ).toBeOnTheScreen();
    expect(reportError).toHaveBeenCalledWith(error);
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
