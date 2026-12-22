import { defineConfig } from 'vite';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The songs in music/ at the time of the build, for when GitHub cannot be asked. See src/audio/radio.js.
const songs = {
  name: 'songs',
  resolveId: id => (id === 'virtual:songs' ? '\0songs' : undefined),
  load: id => (id === '\0songs' ? `export default ${JSON.stringify(fs.readdirSync(new URL('../music/', import.meta.url), { recursive: true }).map(f => f.replaceAll('\\', '/')).sort())}` : undefined),
};

// The game is the website's main page: index.html beside next/ is the built page with its files in next/. Never edit it by hand.
const mainPage = {
  name: 'main page',
  closeBundle() {
    const page = fs.readFileSync(new URL('../next/index.html', import.meta.url), 'utf8'), icons = '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-192.png">\n';
    fs.writeFileSync(new URL('../index.html', import.meta.url), page.replaceAll('"./assets/', '"./next/assets/').replace('<meta name="robots" content="noindex">\n', '').replace('<title>', `${icons}<title>`));
  },
};

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [songs, mainPage],
  build: { outDir: '../next', emptyOutDir: true },
});
