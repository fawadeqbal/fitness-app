import { DEFAULT_CAMERA_MODE, DEFAULT_LOOK } from '@fitness/body3d';
import { fireEvent, screen, within } from '@testing-library/react-native';

import { createMemoryStore } from '@/lib/key-value-store';
import { renderWithApp } from '@/test-utils/render';

import { createViewerTips } from '../api/viewer-tips';
import { GestureSheet } from '../components/gesture-sheet';
import { BodyViewerScreen } from '../screens/body-viewer-screen';
import { useViewerStore } from '../store/viewer-store';

const SCENE = {
  kind: 'exercise',
  motionId: 'squat-barbell',
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings'],
} as const;

const renderViewer = async () => {
  const onClose = jest.fn();
  await renderWithApp(
    <BodyViewerScreen
      scene={SCENE}
      title="Barbell back squat"
      musclesLabel="Main muscles: quads, glutes"
      onClose={onClose}
    />,
  );
  return onClose;
};

beforeEach(() => {
  useViewerStore.setState({ look: DEFAULT_LOOK });
});

describe('Full-screen 3D viewer', () => {
  it('shows the move and the 2D body while the 3D body is not ready', async () => {
    await renderViewer();
    expect(screen.getByRole('header', { name: 'Barbell back squat' })).toBeOnTheScreen();
    expect(screen.getByText('Best angle view')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^3D body, Best angle view\. Main muscles/)).toBeOnTheScreen();
  });

  it('picks any camera, including close-ups on a joint', async () => {
    await renderViewer();
    await fireEvent.press(screen.getByRole('button', { name: 'Side' }));
    expect(useViewerStore.getState().view).toBe('side');
    expect(screen.getByText('Side view')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Knee' }));
    expect(useViewerStore.getState().view).toBe('knee');
  });

  it('locks and mirrors the camera, and says when each is on', async () => {
    await renderViewer();
    const lock = screen.getByRole('button', { name: 'Lock the camera' });
    expect(lock).not.toBeSelected();
    await fireEvent.press(lock);
    expect(screen.getByRole('button', { name: 'Lock the camera' })).toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'Mirror the body' }));
    expect(useViewerStore.getState().cameraMode).toEqual({
      ...DEFAULT_CAMERA_MODE,
      isLocked: true,
      isMirrored: true,
    });
    for (const name of ['Reset the camera', 'Zoom in', 'Zoom out']) {
      expect(screen.getByRole('button', { name })).toBeOnTheScreen();
    }
  });

  it('steps through the speeds and wraps back to the slowest', async () => {
    await renderViewer();
    const speeds = ['1.5×', '2×', '0.25×', '0.5×', '1×'];
    for (const speed of speeds) {
      await fireEvent.press(screen.getByTestId('viewer-speed'));
      expect(screen.getByRole('button', { name: `Speed ${speed}. Change speed` })).toBeTruthy();
    }
    expect(screen.getByRole('button', { name: 'Back one frame' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Forward one frame' })).toBeOnTheScreen();
  });

  it('hides the controls for a clear view and brings them back', async () => {
    await renderViewer();
    await fireEvent.press(screen.getByRole('button', { name: 'Hide the controls' }));
    expect(screen.queryByRole('button', { name: 'Lock the camera' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Show the controls' }));
    expect(screen.getByRole('button', { name: 'Lock the camera' })).toBeOnTheScreen();
  });

  it('changes how the body is drawn from the layers sheet', async () => {
    await renderViewer();
    await fireEvent.press(screen.getByRole('button', { name: 'Layers and tools' }));
    const sheet = screen.getByTestId('viewer-tools-sheet');
    await fireEvent.press(within(sheet).getByRole('radio', { name: 'Skeleton' }));
    await fireEvent.press(within(sheet).getByRole('switch', { name: /^Equipment/ }));
    expect(useViewerStore.getState().look).toEqual({
      ...DEFAULT_LOOK,
      style: 'skeleton',
      isKitShown: false,
    });
    // Angles need a move that defines them; the page has not said this one does.
    expect(within(sheet).getByRole('switch', { name: /^Joint angles/ })).toBeDisabled();
  });

  it('starts each opening from the best angle at normal speed, keeping the layers', async () => {
    useViewerStore.setState({ view: 'top', speed: 2, look: { ...DEFAULT_LOOK, style: 'xray' } });
    await renderViewer();
    const { view, speed, look } = useViewerStore.getState();
    expect({ view, speed, style: look.style }).toEqual({ view: 'auto', speed: 1, style: 'xray' });
  });

  it('closes', async () => {
    const onClose = await renderViewer();
    await fireEvent.press(screen.getByRole('button', { name: 'Close the full-screen view' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Gesture guide', () => {
  it('shows each gesture and closes on Got it', async () => {
    const onDone = jest.fn();
    await renderWithApp(<GestureSheet isOpen onDone={onDone} />);
    for (const name of ['Drag with one finger', 'Pinch', 'Drag with two fingers']) {
      expect(screen.getByText(name)).toBeOnTheScreen();
    }
    const [done] = screen.getAllByRole('button', { name: 'Got it' }).slice(-1);
    if (done) await fireEvent.press(done);
    expect(onDone).toHaveBeenCalled();
  });

  it('is remembered once seen', () => {
    const tips = createViewerTips(createMemoryStore());
    expect(tips.hasSeenGestures()).toBe(false);
    tips.markGesturesSeen();
    expect(tips.hasSeenGestures()).toBe(true);
  });
});
