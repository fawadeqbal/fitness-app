/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.js'],
  setupFilesAfterEnv: ['./jest.setup.after-env.js'],
  testMatch: ['**/*.test.tsx', '**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.html$': '<rootDir>/src/test-utils/asset-stub.js',
  },
  // Screen tests render the real providers; the first in a file also pays one-off module and
  // body-map set-up, which on a busy 2-core CI runner can pass Jest's 5 s default.
  testTimeout: 15_000,
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/app/**'],
};
