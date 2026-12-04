import {
  initialSplashState,
  isSplashCovering,
  splashReducer,
  type SplashEvent,
  type SplashState,
} from '../app/splash-machine';

const run = (types: SplashEvent['type'][], from: SplashState = initialSplashState) =>
  types.reduce((state, type) => splashReducer(state, { type }), from);

describe('splash machine', () => {
  it('starts on the native splash, covering the app', () => {
    expect(initialSplashState).toEqual({ status: 'native', isAppReady: false });
    expect(isSplashCovering(initialSplashState)).toBe(true);
  });

  it('plays the intro, then exits straight away when the app was ready during it', () => {
    expect(run(['NATIVE_HIDDEN']).status).toBe('intro');
    expect(run(['NATIVE_HIDDEN', 'APP_READY', 'INTRO_DONE']).status).toBe('exiting');
    const done = run(['NATIVE_HIDDEN', 'APP_READY', 'INTRO_DONE', 'EXIT_DONE']);
    expect(done.status).toBe('done');
    expect(isSplashCovering(done)).toBe(false);
  });

  it('never cuts the intro short', () => {
    expect(run(['NATIVE_HIDDEN', 'APP_READY'])).toEqual({ status: 'intro', isAppReady: true });
  });

  it('waits after the intro, then exits when the app is ready', () => {
    expect(run(['NATIVE_HIDDEN', 'INTRO_DONE']).status).toBe('waiting');
    expect(run(['NATIVE_HIDDEN', 'INTRO_DONE', 'APP_READY']).status).toBe('exiting');
  });

  it('says it is still loading after the timeout, and still exits once ready', () => {
    expect(run(['NATIVE_HIDDEN', 'INTRO_DONE', 'TIMED_OUT']).status).toBe('slow');
    expect(run(['NATIVE_HIDDEN', 'INTRO_DONE', 'TIMED_OUT', 'APP_READY']).status).toBe('exiting');
  });

  it('records readiness on the native splash without skipping the intro', () => {
    expect(run(['APP_READY'])).toEqual({ status: 'native', isAppReady: true });
    expect(run(['APP_READY', 'NATIVE_HIDDEN', 'INTRO_DONE']).status).toBe('exiting');
  });

  it.each<[SplashEvent['type'][], SplashEvent['type']]>([
    [[], 'INTRO_DONE'],
    [[], 'TIMED_OUT'],
    [[], 'EXIT_DONE'],
    [['NATIVE_HIDDEN'], 'TIMED_OUT'],
    [['NATIVE_HIDDEN'], 'EXIT_DONE'],
    [['NATIVE_HIDDEN', 'INTRO_DONE'], 'INTRO_DONE'],
    [['NATIVE_HIDDEN', 'INTRO_DONE', 'TIMED_OUT'], 'TIMED_OUT'],
    [['NATIVE_HIDDEN', 'APP_READY', 'INTRO_DONE'], 'APP_READY'],
    [['NATIVE_HIDDEN', 'APP_READY', 'INTRO_DONE'], 'TIMED_OUT'],
    [['NATIVE_HIDDEN', 'APP_READY', 'INTRO_DONE', 'EXIT_DONE'], 'NATIVE_HIDDEN'],
  ])('ignores events that do not apply (after %j, %s)', (before, type) => {
    const state = run(before);
    expect(splashReducer(state, { type })).toBe(state);
  });
});
