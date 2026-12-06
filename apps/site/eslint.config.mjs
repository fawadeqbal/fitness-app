import { createConfig, DATA_ONLY_IMPORTS } from '@fitness/config/eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';

const FEATURE_INTERNALS = {
  group: ['@/features/*/*'],
  message: 'Import another feature only through its public index.ts (@/features/<name>).',
};

/** Features style through CSS Modules and the token variables, never inline. */
const HEX_COLOUR = {
  selector: 'Literal[value=/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]',
  message: 'No hex colours: use a semantic colour token from @fitness/ui.',
};
const RAW_STYLES = {
  selector: "JSXAttribute[name.name='style']",
  message: 'No inline styles in features: use a CSS Module with the token variables.',
};

export default [
  ...createConfig({
    restrictedImports: [DATA_ONLY_IMPORTS, FEATURE_INTERNALS],
    ignores: ['.next/**', 'out/**', 'next-env.d.ts'],
  }),
  jsxA11y.flatConfigs.recommended,
  {
    // Repositories are the only code that talks to the backend.
    files: ['src/lib/**', 'src/features/*/api/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [FEATURE_INTERNALS] }] },
  },
  {
    files: ['src/features/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', RAW_STYLES, HEX_COLOUR] },
  },
  {
    // Route files stay thin: metadata plus one feature screen.
    files: ['src/app/**'],
    rules: { 'max-lines': ['error', { max: 40 }] },
  },
];
