import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { PlayerFooter } from '../components/player-footer';
import { isShortScreen, SHORT_SCREEN_DP } from '../hooks/use-is-short-screen';

describe('workout player on small phones', () => {
  it('keeps +15 s and Skip rest in the footer, under the undo toast, while resting', async () => {
    const onExtendRest = jest.fn();
    const onSkipRest = jest.fn();
    await renderWithApp(
      <PlayerFooter
        status="resting"
        isLastSet={false}
        toast={{ message: 'Set saved', onUndo: jest.fn() }}
        onStart={jest.fn()}
        onLogSet={jest.fn()}
        onExtendRest={onExtendRest}
        onSkipRest={onSkipRest}
      />,
    );
    expect(screen.getByText('Set saved')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '+15 s' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Skip rest' }));
    expect(onExtendRest).toHaveBeenCalledWith(15);
    expect(onSkipRest).toHaveBeenCalledTimes(1);
  });

  it.each([
    [640, true],
    [SHORT_SCREEN_DP, false],
    [915, false],
  ])('leaves out the body figure on a %i dp tall window: %s', (height, isShort) => {
    expect(isShortScreen(height)).toBe(isShort);
  });
});
