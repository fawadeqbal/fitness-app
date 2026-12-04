import { lightTheme } from '@fitness/ui';

import appJson from '../../../../app.json';

type PluginEntry = string | [string, Record<string, unknown>];

describe('native splash config', () => {
  const entry = (appJson.expo.plugins as PluginEntry[]).find(
    (plugin): plugin is [string, Record<string, unknown>] =>
      Array.isArray(plugin) && plugin[0] === 'expo-splash-screen',
  );

  it('matches the in-app splash, so the handoff does not jump', () => {
    expect(entry?.[1]).toMatchObject({
      imageWidth: lightTheme.size.splashMark,
      backgroundColor: lightTheme.color.brandMark.field,
      dark: { backgroundColor: lightTheme.color.brandMark.field },
    });
  });
});
