import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { BodyViewerLayout, ViewerPanel } from '../body/body-viewer-layout';
import { BodyViewerTransport } from '../body/body-viewer-transport';
import { IconButton } from '../components/icon-button';

const copy = {
  play: 'Play',
  pause: 'Pause',
  position: 'Position in the rep',
  positionValue: '40 percent',
  speed: 'Speed 1×. Change speed',
  stepBack: 'Back one frame',
  stepForward: 'Forward one frame',
};

const renderTransport = async (isPlaying: boolean) => {
  const handlers = {
    onTogglePlay: jest.fn(),
    onSeek: jest.fn(),
    onSpeed: jest.fn(),
    onStepBack: jest.fn(),
    onStepForward: jest.fn(),
  };
  await render(
    <BodyViewerTransport
      isPlaying={isPlaying}
      progress={0.4}
      speedLabel="1×"
      trailing={<Text>Tools</Text>}
      copy={copy}
      {...handlers}
    />,
  );
  return handlers;
};

describe('BodyViewerTransport', () => {
  it('plays, pauses, steps frames and changes speed by name', async () => {
    const playing = await renderTransport(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Pause' }));
    expect(playing.onTogglePlay).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Back one frame' }));
    expect(playing.onStepBack).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Forward one frame' }));
    expect(playing.onStepForward).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Speed 1×. Change speed' }));
    expect(playing.onSpeed).toHaveBeenCalled();
    expect(screen.getByText('Tools')).toBeTruthy();
  });

  it('shows play when paused and reads the position', async () => {
    await renderTransport(false);
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    const scrubber = screen.getByRole('adjustable', { name: 'Position in the rep' });
    expect(scrubber.props.accessibilityValue.text).toBe('40 percent');
  });

  it('gives the play button the 64 dp player size', async () => {
    await renderTransport(true);
    expect(screen.getByTestId('viewer-toggle')).toHaveStyle({ width: 64, height: 64 });
  });
});

describe('BodyViewerLayout', () => {
  const parts = {
    stage: <Text>Body</Text>,
    top: <Text>Top bar</Text>,
    rail: <Text>Rail</Text>,
    bottom: <Text>Bottom</Text>,
    hidden: <Text>Show controls</Text>,
    notice: <Text>Loading</Text>,
  };

  it('floats the controls over the body', async () => {
    await render(<BodyViewerLayout {...parts} isChromeShown />);
    for (const text of ['Body', 'Top bar', 'Rail', 'Bottom', 'Loading']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    expect(screen.queryByText('Show controls')).toBeNull();
  });

  it('leaves only the body and a way back when the controls are hidden', async () => {
    await render(<BodyViewerLayout {...parts} isChromeShown={false} />);
    expect(screen.getByText('Body')).toBeTruthy();
    expect(screen.getByText('Show controls')).toBeTruthy();
    for (const text of ['Top bar', 'Rail', 'Bottom']) expect(screen.queryByText(text)).toBeNull();
  });

  it('names a panel of buttons as a toolbar', async () => {
    await render(
      <ViewerPanel label="Camera">
        <Text>Zoom</Text>
      </ViewerPanel>,
    );
    expect(screen.getByLabelText('Camera').props.accessibilityRole).toBe('toolbar');
  });
});

describe('IconButton toggle', () => {
  it('tells screen readers whether it is on', async () => {
    const { rerender } = await render(
      <IconButton icon="lock" accessibilityLabel="Lock camera" isSelected onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'Lock camera' })).toBeSelected();
    await rerender(
      <IconButton
        icon="lock"
        accessibilityLabel="Lock camera"
        isSelected={false}
        onPress={jest.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Lock camera' })).not.toBeSelected();
  });
});
