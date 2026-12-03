require('react-native-unistyles/mocks');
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
