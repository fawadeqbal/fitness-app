const { getDefaultConfig } = require('expo/metro-config');
const { withUnistylesConfig } = require('react-native-unistyles/metro');

// Expo's default config already understands pnpm workspaces (SDK 52+).
const config = getDefaultConfig(__dirname);
// The 3D body player page (packages/body3d/dist) ships as an asset, loaded by the WebView.
config.resolver.assetExts.push('html');

module.exports = withUnistylesConfig(config);
