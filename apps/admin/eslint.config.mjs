import { createConfig, DATA_ONLY_IMPORTS } from '@fitness/config/eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';

const FEATURE_INTERNALS = {
  group: ['@/features/*/*'],
  message: 'Import another feature only through its public index.ts (@/features/<name>).',
};

/** The admin panel's web kit lives in src/ui; features compose it and never style raw. */
const RAW_STYLES = {
  selector: "JSXAttribute[name.name='style']",
  message: 'No inline styles in features: use the src/ui kit (tokens via CSS variables).',
};

export default [
  ...createConfig({
    restrictedImports: [DATA_ONLY_IMPORTS, FEATURE_INTERNALS],
    ignores: ['.next/**', 'out/**', 'next-env.d.ts'],
  }),
  jsxA11y.flatConfigs.recommended,
  {
    // Repositories and adapters are the only code that touches the backend SDK.
    files: ['src/lib/**', 'src/features/*/api/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [FEATURE_INTERNALS] }] },
  },
  {
    files: ['src/features/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', RAW_STYLES] },
  },
  {
    // Route files stay thin: they render a feature screen and nothing else.
    files: ['src/app/**'],
    rules: { 'max-lines': ['error', { max: 40 }] },
  },
];
