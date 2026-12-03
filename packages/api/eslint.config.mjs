import { createConfig } from '@fitness/config/eslint';

export default createConfig({
  restrictedImports: [
    {
      group: ['react', 'react-native', '@fitness/ui'],
      message: 'packages/api holds schemas and mappers only: no UI.',
    },
  ],
});
