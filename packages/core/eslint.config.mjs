import { createConfig } from '@fitness/config/eslint';

export default createConfig({
  restrictedImports: [
    {
      group: [
        'react',
        'react-native',
        'react-native/*',
        '@supabase/*',
        'expo*',
        '@fitness/ui',
        '@fitness/api',
      ],
      message: 'packages/core is pure TypeScript: no React, React Native, Supabase, network or UI.',
    },
  ],
});
