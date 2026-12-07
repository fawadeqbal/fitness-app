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

// React Native loads ScrollView lazily, on the first render that uses one. With CI's empty
// transform cache that first load takes seconds (2.5 s here, far more on a busy runner) and ran
// a scrolling chip test past its 5 s timeout, so load it now, before any test's clock starts.
const { ScrollView } = require('react-native');
if (ScrollView === undefined) throw new Error('React Native did not load ScrollView');
