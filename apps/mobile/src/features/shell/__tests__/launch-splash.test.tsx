import { initialSplashState, SPLASH_SLOW_AFTER_MS } from '@fitness/core';
import type { SplashStageProps } from '@fitness/ui';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type * as FitnessUi from '@fitness/ui';
import type { Pressable as PressableType, View as ViewType } from 'react-native';
import { I18nextProvider } from 'react-i18next';

import { initI18n } from '@/lib/i18n';

import { LaunchSplash } from '../components/launch-splash';
import { useSplashStore } from '../store/splash-store';

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(async () => true),
  hideAsync: jest.fn(async () => undefined),
}));
/**
 * The stage's animations are covered in packages/ui. Here a stand-in exposes its callbacks as
 * buttons, so the test drives the machine wiring step by step.
 */
jest.mock('@fitness/ui', () => {
  const actual = jest.requireActual<typeof FitnessUi>('@fitness/ui');
  const { Pressable, View } = jest.requireActual<{
    Pressable: typeof PressableType;
    View: typeof ViewType;
  }>('react-native');
  const { Text } = actual;
  return {
    ...actual,
    SplashStage: (props: SplashStageProps) => (
      <View testID="splash-stage" onLayout={props.onFirstFrame}>
        <Text>{`phase:${props.phase}`}</Text>
        {props.message ? <Text>{props.message}</Text> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="intro done"
          onPress={props.onIntroDone}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="exit done"
          onPress={props.onExitDone}
        />
      </View>
    ),
  };
});

const renderSplash = () =>
  render(
    <I18nextProvider i18n={initI18n()}>
      <LaunchSplash />
    </I18nextProvider>,
  );
const status = () => useSplashStore.getState().splash.status;
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const firstFrame = async () => {
  await act(async () => {
    fireEvent(screen.getByTestId('splash-stage'), 'layout', { nativeEvent: { layout: {} } });
  });
};

describe('LaunchSplash', () => {
  beforeEach(() => useSplashStore.setState({ splash: initialSplashState }));
  afterEach(() => jest.useRealTimers());

  it('takes over from the native splash, plays the intro and leaves once the app is ready', async () => {
    await renderSplash();
    expect(screen.getByText('phase:still')).toBeOnTheScreen();
    await firstFrame();
    expect(screen.getByText('phase:intro')).toBeOnTheScreen();

    await act(async () => useSplashStore.getState().send({ type: 'APP_READY' }));
    await press('intro done');
    expect(screen.getByText('phase:exiting')).toBeOnTheScreen();

    await press('exit done');
    expect(status()).toBe('done');
    expect(screen.queryByTestId('splash-stage')).toBeNull();
  });

  it('only hides the native splash once', async () => {
    const { hideAsync } = jest.requireMock<{ hideAsync: jest.Mock }>('expo-splash-screen');
    hideAsync.mockClear();
    await renderSplash();
    await firstFrame();
    await firstFrame();
    expect(hideAsync).toHaveBeenCalledTimes(1);
  });

  it('says kindly that it is still loading when sign-in is slow, then leaves', async () => {
    jest.useFakeTimers();
    await renderSplash();
    await firstFrame();
    await press('intro done');
    expect(screen.getByText('phase:waiting')).toBeOnTheScreen();

    await act(async () => {
      jest.advanceTimersByTime(SPLASH_SLOW_AFTER_MS);
    });
    expect(screen.getByText('Still getting things ready…')).toBeOnTheScreen();

    await act(async () => useSplashStore.getState().send({ type: 'APP_READY' }));
    expect(screen.getByText('phase:exiting')).toBeOnTheScreen();
  });
});
