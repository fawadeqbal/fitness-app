/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.js'],
  testMatch: ['**/*.test.tsx', '**/*.test.ts'],
  // lucide's package entry is ESM (.mjs); its CommonJS build works under Jest.
  moduleNameMapper: {
    '^lucide-react-native$':
      '<rootDir>/../../node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/index.ts',
    '!src/tokens/**',
    '!src/unistyles.ts',
  ],
  coverageThreshold: { global: { lines: 90, statements: 90 } },
};
