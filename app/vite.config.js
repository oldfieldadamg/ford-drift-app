import { defineConfig } from 'vite';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The songs in music/ at the time of the build, for when GitHub cannot be asked. See src/audio/radio.js.
// A test version plays the website's songs too, and brings those along that are new or changed since main (here), in a music folder of its own.
const music = new URL('../music/', import.meta.url), allSongs = () => fs.readdirSync(music, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => /\.\w+$/.test(f)).sort();
function newSongs() {
  const git = (...args) => execFileSync('git', args, { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
  const online = new Map(git('ls-tree', '-rz', 'origin/main', 'music/').split('\0').map(l => l.split('\t')).map(([about, file]) => [file, about.split(' ')[2]]));
  return allSongs().filter(f => /\.mp3$/.test(f) && online.get(`music/${f}`) !== git('hash-object', `music/${f}`).trim());
}
// LIGHT=1: without those songs, 60 MB less for a test page on which they are not the point.
const songs = test => {
  const fresh = test ? newSongs() : [], here = process.env.LIGHT ? [] : fresh;
  return {
    name: 'songs',
    resolveId: id => (id === 'virtual:songs' ? '\0songs' : undefined),
    load: id => (id === '\0songs' ? `export default ${JSON.stringify({ all: process.env.LIGHT ? allSongs().filter(f => !fresh.includes(f)) : allSongs(), here })}` : undefined),
    generateBundle() { for (const f of here) this.emitFile({ type: 'asset', fileName: `music/${f}`, source: fs.readFileSync(new URL(encodeURI(f), music)) }); },
  };
};

// The game is the website's main page: index.html beside next/ is the built page with its files in next/. Never edit it by hand.
const mainPage = {
  name: 'main page',
  closeBundle() {
    const page = fs.readFileSync(new URL('../next/index.html', import.meta.url), 'utf8'), icons = '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-192.png">\n';
    fs.writeFileSync(new URL('../index.html', import.meta.url), page.replaceAll('"./assets/', '"./next/assets/').replace('<meta name="robots" content="noindex">\n', '').replace('<title>', `${icons}<title>`));
  },
};

// Shaders are text to the build, so their comments, indents and spaces would be downloaded. It takes them out: the end of a line from "// ", never past the end of the text.
const shaders = {
  name: 'shaders',
  transform: (code, file) => (/\/app\/src\/(world|render)\/[a-z-]+\.js$/.test(file) ? { code: code.replace(/(^|\s)\/\/ [^\n`]*/gm, '$1').replace(/^ +/gm, '').replace(/([,;]) | (=|\*|\+|<|>|\?|:|&&|\|\|) (?=[\w(.])/g, '$1$2'), map: null } : undefined),
};

// The test version (npm run build:test) for the address /test/. It shares browser storage with the live game, so it gets names of its own for everything it
// writes, starts from a copy of the live save, and has no online server.
// Mode test-<name> makes one more, for trying a single thing apart from the next release: in the folder and at the address /test-<name>/, with a save of its own.
const ownNames = id => [['ford_racing_drift_next', `ford_racing_drift_${id}`], ['frd_next_', `frd_${id}_`], ['frd_music', `frd_${id}_music`], ["page: 'oldfieldadamg.github.io'", "page: 'none in the test version'"], ['FAN MADE \u00b7 V', 'TEST VERSION \u00b7 V']];
const testVersion = id => ({
  name: 'test version',
  enforce: 'pre',
  transform: (code, file) => (file.includes('/app/src/') && /\.js$/.test(file) ? { code: ownNames(id).reduce((c, [from, to]) => c.replaceAll(from, to), code), map: null } : undefined),
  transformIndexHtml: { order: 'pre', handler: html => html.replace('content="Car Game"', 'content="Car TEST"').replace('<title>', `<script>try{const l=localStorage,s=l.getItem('ford_racing_drift_next');if(s&&!l.getItem('ford_racing_drift_${id}'))l.setItem('ford_racing_drift_${id}',s)}catch{}</script>\n<title>TEST `) },
});

const testOf = mode => (mode === 'test-version' ? 'test' : /^test-[a-z]+$/.test(mode) ? mode : undefined); // the folder, and what its names in the browser's storage end in

export default defineConfig(({ mode }) => ({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: testOf(mode) ? [songs(true), shaders, testVersion(testOf(mode).replace('-', '_'))] : [songs(false), shaders, mainPage],
  build: { outDir: `../${testOf(mode) || 'next'}`, emptyOutDir: true },
}));
