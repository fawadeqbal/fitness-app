import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds web/host.html into one self-contained file the app ships as an asset (no network).
export default defineConfig({
  root: 'web',
  base: './',
  plugins: [viteSingleFile()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2020',
    rollupOptions: { input: 'web/host.html' },
  },
});
