/**
 * Build-time feature flags for parts of the app that are not ready for everyone yet.
 * A flag is on only when its EXPO_PUBLIC_FEATURE_* variable is "on" at build time.
 */
export interface FeatureFlags {
  /** The Coach tab: needs the `coach` Edge Function deployed to the Supabase project. */
  readonly isCoachOn: boolean;
}

export function readFeatureFlags(
  env: Record<string, string | undefined> = {
    EXPO_PUBLIC_FEATURE_COACH: process.env.EXPO_PUBLIC_FEATURE_COACH,
  },
): FeatureFlags {
  return { isCoachOn: env.EXPO_PUBLIC_FEATURE_COACH === 'on' };
}

export const FEATURES: FeatureFlags = readFeatureFlags();

/** Tab routes a flag can hide. Tabs not listed here are always shown. */
export const isTabShown = (name: string, flags: FeatureFlags = FEATURES): boolean =>
  name !== 'coach' || flags.isCoachOn;
