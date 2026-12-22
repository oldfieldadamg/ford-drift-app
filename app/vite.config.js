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

// The test version (npm run build:test) for the address /test/. It shares browser storage with the live game, so it gets names of its own for everything it
// writes, starts from a copy of the live save, and has no online server.
const OWN_NAMES = [['ford_racing_drift_next', 'ford_racing_drift_test'], ['frd_next_', 'frd_test_'], ['frd_music', 'frd_test_music'], ["page: 'oldfieldadamg.github.io'", "page: 'none in the test version'"], ['FAN MADE \u00b7 V', 'TEST VERSION \u00b7 V']];
const testVersion = {
  name: 'test version',
  enforce: 'pre',
  transform: (code, id) => (id.includes('/app/src/') && /\.js$/.test(id) ? { code: OWN_NAMES.reduce((c, [from, to]) => c.replaceAll(from, to), code), map: null } : undefined),
  transformIndexHtml: { order: 'pre', handler: html => html.replace('content="Drift App"', 'content="Drift TEST"').replace('<title>', `<script>try{const l=localStorage,s=l.getItem('ford_racing_drift_next');if(s&&!l.getItem('ford_racing_drift_test'))l.setItem('ford_racing_drift_test',s)}catch{}</script>\n<title>TEST `) },
};

export default defineConfig(({ mode }) => ({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: mode === 'test-version' ? [songs, testVersion] : [songs, mainPage],
  build: { outDir: mode === 'test-version' ? '../test' : '../next', emptyOutDir: true },
}));
