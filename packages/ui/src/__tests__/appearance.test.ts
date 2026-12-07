import { UnistylesRuntime } from 'react-native-unistyles';

import { applyAppearance, isAppearance } from '../appearance';

describe('appearance', () => {
  it('follows the phone for system, and pins a theme otherwise', () => {
    const adaptive = jest.spyOn(UnistylesRuntime, 'setAdaptiveThemes');
    const setTheme = jest.spyOn(UnistylesRuntime, 'setTheme');
    applyAppearance('dark');
    expect(adaptive).toHaveBeenLastCalledWith(false);
    expect(setTheme).toHaveBeenLastCalledWith('dark');
    applyAppearance('system');
    expect(adaptive).toHaveBeenLastCalledWith(true);
    expect(setTheme).toHaveBeenCalledTimes(1);
  });

  it('only accepts known appearances', () => {
    expect(isAppearance('light')).toBe(true);
    expect(isAppearance('sepia')).toBe(false);
    expect(isAppearance(undefined)).toBe(false);
  });
});
