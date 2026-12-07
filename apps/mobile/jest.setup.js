require('react-native-unistyles/mocks');
// The library mock renders ScopedTheme as nothing; render its children so the dark player is testable.
require('react-native-unistyles').ScopedTheme = ({ children }) => children;
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);

const { StyleSheet } = require('react-native-unistyles');
const { lightTheme, darkTheme, breakpoints } = require('@fitness/ui');

StyleSheet.configure({
  themes: { light: lightTheme, dark: darkTheme },
  breakpoints,
  settings: { initialTheme: 'light' },
});

// Native notifications are wrapped in lib/notifications; tests use the memory notifier.
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  setNotificationChannelAsync: jest.fn(async () => null),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));

// The 3D body runs in a WebView on a device; tests render the 2D body it falls back to.
jest.mock('react-native-webview', () => ({ WebView: () => null }));
jest.mock('expo-file-system', () => ({
  Paths: { document: 'file:///document/' },
  Directory: jest.fn(),
  File: Object.assign(
    jest.fn(() => ({ exists: false, size: 0 })),
    { downloadFileAsync: jest.fn() },
  ),
}));
// Screens under test are always in front.
jest.mock('./src/lib/navigation-focus', () => ({ useScreenFocused: () => true }));
// expo-crypto's native module is missing under Jest, so its randomUUID returns nothing. Every
// client id (offline queue, coach messages) must be a real UUID, as it is on a phone.
jest.mock('expo-crypto', () => ({
  ...jest.requireActual('expo-crypto'),
  randomUUID: () => globalThis.crypto.randomUUID(),
}));

// Sentry is wrapped in lib/crash-reporting and is off in tests; its ESM build does not load in Jest.
jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  captureException: jest.fn(),
  wrap: jest.fn((root) => root),
}));
