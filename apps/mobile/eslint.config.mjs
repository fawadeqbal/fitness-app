import { createConfig, DATA_ONLY_IMPORTS, UI_ONLY_IMPORTS } from '@fitness/config/eslint';

const FEATURE_INTERNALS = {
  group: ['@/features/*/*'],
  message: 'Import another feature only through its public index.ts (@/features/<name>).',
};

export default [
  ...createConfig({ restrictedImports: [UI_ONLY_IMPORTS, DATA_ONLY_IMPORTS, FEATURE_INTERNALS] }),
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['StyleSheet', 'Text', 'Button'],
              message:
                'Use @fitness/ui (Text, Button, Stack...). Styling lives only in packages/ui.',
            },
          ],
          patterns: [UI_ONLY_IMPORTS, DATA_ONLY_IMPORTS, FEATURE_INTERNALS],
        },
      ],
    },
  },
  {
    // Repositories and adapters are the only code that touches SDKs and the backend.
    files: ['src/lib/**', 'src/features/*/api/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [UI_ONLY_IMPORTS, FEATURE_INTERNALS] }],
    },
  },
  {
    // Route files stay thin: they render a feature screen and nothing else.
    files: ['src/app/**'],
    rules: { 'max-lines': ['error', { max: 40 }] },
  },
];
