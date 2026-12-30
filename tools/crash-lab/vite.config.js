import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// The crash lab, with the game's own soft body (app/src/crash/). Built into test-crash/ of this repository: npx vite build --config tools/crash-lab/vite.config.js
const here = p => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: here('.'), base: './',
  server: { fs: { allow: [here('../..')] } },
  worker: { format: 'es' },
  build: { outDir: here('../../test-crash'), emptyOutDir: true, chunkSizeWarningLimit: 900 },
});
