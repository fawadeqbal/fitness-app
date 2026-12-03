require('react-native-unistyles/mocks');
// The library mock renders ScopedTheme as nothing; render its children so the dark player is testable.
require('react-native-unistyles').ScopedTheme = ({ children }) => children;
const { StyleSheet } = require('react-native-unistyles');
const { lightTheme, darkTheme, breakpoints } = require('./src/tokens');

StyleSheet.configure({
  themes: { light: lightTheme, dark: darkTheme },
  breakpoints,
  settings: { initialTheme: 'light' },
});
