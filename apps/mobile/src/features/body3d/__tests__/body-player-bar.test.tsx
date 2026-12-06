import { fireEvent, screen } from '@testing-library/react-native';

import type { PlayerController } from '@/lib/body3d/player-web-view';
import { renderWithApp } from '@/test-utils/render';

import { BodyPlayerBar } from '../components/body-player-bar';

const renderBar = async (isPlaying: boolean) => {
  const controller = {
    current: { setPlaying: jest.fn(), seek: jest.fn(), moveCamera: jest.fn() } as PlayerController,
  };
  const onSpeed = jest.fn();
  const onView = jest.fn();
  await renderWithApp(
    <BodyPlayerBar
      progress={{ t: 0.4, isPlaying, speed: 1 }}
      controller={controller}
      speed="full"
      onSpeed={onSpeed}
      view="auto"
      onView={onView}
    />,
  );
  return { ...controller.current, onSpeed, onView };
};

describe('3D player controls', () => {
  it('pauses a playing move and plays a paused one', async () => {
    const playing = await renderBar(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Pause the move' }));
    expect(playing.setPlaying).toHaveBeenCalledWith(false);
    const paused = await renderBar(false);
    await fireEvent.press(screen.getByRole('button', { name: 'Play the move' }));
    expect(paused.setPlaying).toHaveBeenCalledWith(true);
  });

  it('pauses while scrubbing, seeks, and plays on again after', async () => {
    const bar = await renderBar(true);
    const scrubber = screen.getByRole('adjustable', { name: 'Position in the rep' });
    expect(scrubber.props.accessibilityValue.text).toBe('40 percent');
    await fireEvent(scrubber, 'layout', { nativeEvent: { layout: { width: 100 } } });
    await fireEvent(scrubber, 'responderGrant', { nativeEvent: { locationX: 70 } });
    expect(bar.setPlaying).toHaveBeenLastCalledWith(false);
    expect(bar.seek).toHaveBeenLastCalledWith(0.7);
    await fireEvent(scrubber, 'responderRelease', { nativeEvent: { locationX: 70 } });
    expect(bar.setPlaying).toHaveBeenLastCalledWith(true);
  });

  it('keeps a paused move paused after scrubbing', async () => {
    const bar = await renderBar(false);
    const scrubber = screen.getByRole('adjustable', { name: 'Position in the rep' });
    await fireEvent(scrubber, 'responderGrant', { nativeEvent: { locationX: 0 } });
    await fireEvent(scrubber, 'responderRelease', { nativeEvent: { locationX: 0 } });
    expect(bar.setPlaying).not.toHaveBeenCalledWith(true);
  });

  it('slows the move and turns the camera by name', async () => {
    const bar = await renderBar(true);
    await fireEvent.press(screen.getByRole('radio', { name: '0.5×' }));
    expect(bar.onSpeed).toHaveBeenCalledWith('half');
    await fireEvent.press(screen.getByRole('radio', { name: 'Back' }));
    expect(bar.onView).toHaveBeenCalledWith('back');
  });
});
