// Shared ESLint flat config. Each workspace calls `createConfig()` and adds its own boundaries.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const HEX_COLOUR = '/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/';

/** Rules that apply everywhere outside the design-token files. */
const bannedSyntax = [
  {
    selector: `Literal[value=${HEX_COLOUR}]`,
    message: 'No hex colours: use a semantic colour token from @fitness/ui.',
  },
  {
    selector: "CallExpression[callee.object.name='console'][callee.property.name='log']",
    message: 'No console.log: report through lib/report-error (never log health data).',
  },
];

/**
 * @param {{ restrictedImports?: Array<{ group: string[]; message: string }>, ignores?: string[] }} options
 */
export function createConfig({ restrictedImports = [], ignores = [] } = {}) {
  return tseslint.config(
    { ignores: ['**/node_modules/**', '**/coverage/**', '**/.expo/**', '**/dist/**', ...ignores] },
    js.configs.recommended,
    ...tseslint.configs.strict,
    {
      files: ['**/*.{ts,tsx}'],
      plugins: { 'react-hooks': reactHooks },
      languageOptions: { globals: { ...globals.es2022 } },
      rules: {
        ...reactHooks.configs.recommended.rules,
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/ban-ts-comment': 'error',
        '@typescript-eslint/consistent-type-imports': 'error',
        'no-restricted-syntax': ['error', ...bannedSyntax],
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['../../../*'],
                message:
                  'Use a path alias (@/features/..., @fitness/...) instead of deep relative imports.',
              },
              ...restrictedImports,
            ],
          },
        ],
      },
    },
    {
      files: ['**/*.{js,cjs,mjs}'],
      languageOptions: { globals: { ...globals.node } },
      rules: { '@typescript-eslint/no-require-imports': 'off' },
    },
    {
      files: ['**/__tests__/**', '**/*.test.{ts,tsx}', '**/jest.setup.*'],
      languageOptions: { globals: { ...globals.jest } },
      rules: { '@typescript-eslint/no-require-imports': 'off' },
    },
  );
}

/** Imports only `packages/ui` may use (ADR-001). */
export const UI_ONLY_IMPORTS = {
  group: [
    'react-native-unistyles',
    'react-native-unistyles/*',
    '@rn-primitives/*',
    'lucide-react-native',
    'react-native-svg',
  ],
  message:
    'Only packages/ui may import the styling layer, primitives, icons or SVG. Use @fitness/ui components.',
};

/** The backend client is reachable only through repositories in features/<x>/api and lib/. */
export const DATA_ONLY_IMPORTS = {
  group: ['@supabase/*'],
  message: 'Only repositories (features/*/api) and lib/ may import Supabase.',
};
