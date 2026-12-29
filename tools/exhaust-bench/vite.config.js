import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// The page for tuning exhausts, with the game's own sound code. Built into test-exhaust/ of this repository: npx vite build --config tools/exhaust-bench/vite.config.js
const here = p => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: here('.'), base: './',
  server: { fs: { allow: [here('../..')] } },
  worker: { format: 'es' },
  build: { outDir: here('../../test-exhaust'), emptyOutDir: true },
});
