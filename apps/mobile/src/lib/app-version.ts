import Constants from 'expo-constants';

/** This build's version from app.json (adapter over expo-constants). */
export function appVersion(): string {
  return Constants.expoConfig?.version ?? 'dev';
}
