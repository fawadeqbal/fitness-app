import { createConfig } from '@fitness/config/eslint';

export default [
  ...createConfig({
    restrictedImports: [
      {
        group: ['@supabase/*', 'expo-router', '@tanstack/*', 'zustand'],
        message: 'packages/ui renders props only: no data, routing or app state.',
      },
    ],
  }),
  {
    // Token files are the one place raw colour values live.
    files: ['src/tokens/**'],
    rules: { 'no-restricted-syntax': 'off' },
  },
];
