import { createConfig } from '@fitness/config/eslint';

export default createConfig({
  restrictedImports: [
    {
      group: ['react', 'react-native', 'react-native/*', '@supabase/*', 'expo*', '@fitness/api'],
      message:
        'packages/body3d is the web player and its protocol: no React Native, Supabase or app code.',
    },
  ],
});
