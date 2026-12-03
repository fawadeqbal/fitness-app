const { getDefaultConfig } = require('expo/metro-config');
const { withUnistylesConfig } = require('react-native-unistyles/metro');

// Expo's default config already understands pnpm workspaces (SDK 52+).
module.exports = withUnistylesConfig(getDefaultConfig(__dirname));
