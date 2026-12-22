import { defineConfig } from 'vite';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The songs in music/ at the time of the build, for when GitHub cannot be asked. See src/audio/radio.js.
const songs = {
  name: 'songs',
  resolveId: id => (id === 'virtual:songs' ? '\0songs' : undefined),
  load: id => (id === '\0songs' ? `export default ${JSON.stringify(fs.readdirSync(new URL('../music/', import.meta.url), { recursive: true }).map(f => f.replaceAll('\\', '/')).sort())}` : undefined),
};

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [songs],
  build: { outDir: '../next', emptyOutDir: true },
});
