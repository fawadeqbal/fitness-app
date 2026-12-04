import { isTabShown, readFeatureFlags } from '../feature-flags';

describe('feature flags', () => {
  it('keeps the coach off unless the build turns it on', () => {
    expect(readFeatureFlags({}).isCoachOn).toBe(false);
    expect(readFeatureFlags({ EXPO_PUBLIC_FEATURE_COACH: 'yes' }).isCoachOn).toBe(false);
    expect(readFeatureFlags({ EXPO_PUBLIC_FEATURE_COACH: 'on' }).isCoachOn).toBe(true);
  });

  it('hides only the coach tab when the coach is off', () => {
    const off = { isCoachOn: false };
    expect(isTabShown('coach', off)).toBe(false);
    expect(['index', 'train', 'eat', 'progress'].every((name) => isTabShown(name, off))).toBe(true);
    expect(isTabShown('coach', { isCoachOn: true })).toBe(true);
  });
});
