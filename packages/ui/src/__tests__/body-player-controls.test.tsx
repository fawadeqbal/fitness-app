import { fireEvent, render, screen } from '@testing-library/react-native';
import { I18nManager } from 'react-native';

import { BodyPlayerControls } from '../body/body-player-controls';
import { Scrubber } from '../components/scrubber';

const copy = {
  play: 'Play',
  pause: 'Pause',
  position: 'Position in the rep',
  positionValue: '40 percent',
  speed: 'Speed',
  view: 'View from',
};
const speeds = [
  { value: 'half', label: '0.5×' },
  { value: 'full', label: '1×' },
] as const;
const views = [
  { value: 'auto', label: 'Auto' },
  { value: 'front', label: 'Front' },
  { value: 'side', label: 'Side' },
  { value: 'back', label: 'Back' },
] as const;

const renderControls = (isPlaying: boolean) => {
  const handlers = {
    onTogglePlay: jest.fn(),
    onSeek: jest.fn(),
    onSpeed: jest.fn(),
    onView: jest.fn(),
  };
  const view = render(
    <BodyPlayerControls
      isPlaying={isPlaying}
      progress={0.4}
      speed="full"
      speeds={speeds}
      view="auto"
      views={views}
      copy={copy}
      {...handlers}
    />,
  );
  return { ...handlers, view };
};

describe('body player controls', () => {
  it('plays when paused and pauses when playing, saying which', async () => {
    const paused = renderControls(false);
    await paused.view;
    await fireEvent.press(screen.getByRole('button', { name: 'Play' }));
    expect(paused.onTogglePlay).toHaveBeenCalledTimes(1);
    const playing = renderControls(true);
    await playing.view;
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
  });

  it('picks a speed and an angle by name', async () => {
    const controls = renderControls(true);
    await controls.view;
    await fireEvent.press(screen.getByRole('radio', { name: '0.5×' }));
    expect(controls.onSpeed).toHaveBeenCalledWith('half');
    await fireEvent.press(screen.getByRole('radio', { name: 'Side' }));
    expect(controls.onView).toHaveBeenCalledWith('side');
    expect(screen.getByRole('radio', { name: 'Auto' }).props.accessibilityState).toEqual({
      checked: true,
    });
  });

  it('reads the rep position in words', async () => {
    const controls = renderControls(true);
    await controls.view;
    const scrubber = screen.getByRole('adjustable', { name: 'Position in the rep' });
    expect(scrubber.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 40,
      text: '40 percent',
    });
  });
});

describe('scrubber', () => {
  const renderScrubber = async (value: number) => {
    const onChange = jest.fn();
    const onScrubStart = jest.fn();
    const onScrubEnd = jest.fn();
    await render(
      <Scrubber
        testID="scrub"
        value={value}
        onChange={onChange}
        onScrubStart={onScrubStart}
        onScrubEnd={onScrubEnd}
        accessibilityLabel="Position"
        accessibilityValueText="half"
      />,
    );
    const scrub = screen.getByTestId('scrub');
    await fireEvent(scrub, 'layout', { nativeEvent: { layout: { width: 200 } } });
    return { onChange, onScrubStart, onScrubEnd, scrub };
  };

  it('steps by a tenth with screen-reader swipes, never past the ends', async () => {
    const { onChange, scrub } = await renderScrubber(0.95);
    await fireEvent(scrub, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(onChange).toHaveBeenLastCalledWith(1);
    await fireEvent(scrub, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onChange.mock.lastCall?.[0]).toBeCloseTo(0.85);
  });

  it('jumps to where it is touched and dragged, and says when the drag ends', async () => {
    const { onChange, onScrubStart, onScrubEnd, scrub } = await renderScrubber(0);
    await fireEvent(scrub, 'responderGrant', { nativeEvent: { locationX: 50 } });
    expect(onScrubStart).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(0.25);
    await fireEvent(scrub, 'responderMove', { nativeEvent: { locationX: 260 } });
    expect(onChange).toHaveBeenLastCalledWith(1);
    await fireEvent(scrub, 'responderRelease', { nativeEvent: { locationX: 260 } });
    expect(onScrubEnd).toHaveBeenCalledTimes(1);
  });

  it('runs from the right in right-to-left layouts', async () => {
    const isRTL = I18nManager.isRTL;
    Object.defineProperty(I18nManager, 'isRTL', { value: true, configurable: true });
    const { onChange, scrub } = await renderScrubber(0);
    await fireEvent(scrub, 'responderGrant', { nativeEvent: { locationX: 50 } });
    expect(onChange).toHaveBeenLastCalledWith(0.75);
    Object.defineProperty(I18nManager, 'isRTL', { value: isRTL, configurable: true });
  });
});
