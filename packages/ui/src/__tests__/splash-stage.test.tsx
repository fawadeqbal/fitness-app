import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { SplashStage, type SplashPhase } from '../brand/splash-stage';
import { duration } from '../tokens';

const setup = async (phase: SplashPhase, isReduceMotion = false, message?: string) => {
  const handlers = { onFirstFrame: jest.fn(), onIntroDone: jest.fn(), onExitDone: jest.fn() };
  const view = await render(
    <SplashStage
      phase={phase}
      logoLabel="Fitness"
      message={message ?? null}
      isReduceMotion={isReduceMotion}
      {...handlers}
    />,
  );
  return { ...handlers, view };
};

const advance = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

describe('SplashStage', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows the logo as one image and reports its first frame', async () => {
    const { onFirstFrame } = await setup('still');
    const logo = screen.getByRole('image', { name: 'Fitness' });
    expect(logo).toBeOnTheScreen();
    fireEvent(screen.getByTestId('splash-stage'), 'layout', {
      nativeEvent: { layout: { width: 1, height: 1, x: 0, y: 0 } },
    });
    expect(onFirstFrame).toHaveBeenCalled();
  });

  it('finishes the intro after its animation', async () => {
    const { onIntroDone } = await setup('intro');
    expect(onIntroDone).not.toHaveBeenCalled();
    await advance(duration.slow + duration.base + 50);
    expect(onIntroDone).toHaveBeenCalledTimes(1);
  });

  it('skips the intro animation with Reduce Motion', async () => {
    const { onIntroDone } = await setup('intro', true);
    expect(onIntroDone).toHaveBeenCalledTimes(1);
  });

  it('beats while waiting and shows the slow message politely', async () => {
    const { onIntroDone, onExitDone } = await setup('waiting', false, 'Still getting things ready');
    await advance(duration.slow * 10);
    expect(screen.getByText('Still getting things ready')).toBeOnTheScreen();
    expect(onIntroDone).not.toHaveBeenCalled();
    expect(onExitDone).not.toHaveBeenCalled();
  });

  it.each([
    [false, duration.base],
    [true, duration.fast],
  ])('fades out, then reports done (reduce motion %s)', async (isReduceMotion, ms) => {
    const { onExitDone } = await setup('exiting', isReduceMotion);
    await advance(ms + 50);
    expect(onExitDone).toHaveBeenCalledTimes(1);
  });
});
