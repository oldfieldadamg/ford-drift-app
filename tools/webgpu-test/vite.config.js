import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// The speed test of WebGL 2 against WebGPU, a page of its own. Into test-webgpu/ of this repository: node tools/webgpu-test/make.mjs && npx vite build --config tools/webgpu-test/vite.config.js
const here = p => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: here('.'), base: './',
  server: { fs: { allow: [here('../..')] } },
  build: { outDir: here('../../test-webgpu'), emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1200, rolldownOptions: { input: { index: here('index.html'), run: here('run.html') } } },
});
