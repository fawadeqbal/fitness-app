import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// One self-contained HTML file, so the prototype can be shared as a single link.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
});
