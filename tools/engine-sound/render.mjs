import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import { execFileSync } from 'child_process';
const { chromium } = createRequire('/')('playwright');
const types = { html: 'text/html', js: 'text/javascript', wav: 'audio/wav' };
const server = http.createServer((q, r) => { const f = 'site' + q.url.split('?')[0]; if (!fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(8123);
const b = await chromium.launch(), p = await b.newPage(); p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log(String(e)));
await p.goto('http://localhost:8123/offline.html'); await p.waitForFunction(() => window.render);
fs.mkdirSync('wav', { recursive: true });
for (const job of process.argv.slice(2)) {
  const [kind, id, which] = job.split('/'), q = which === 'tour' ? 'tour' : +which;
  const { pcm, took, seconds } = await p.evaluate(a => window.render(...a), [kind, id, q]);
  fs.writeFileSync('wav/tmp.f32', Buffer.from(pcm, 'base64'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', 'wav/tmp.f32', '-c:a', 'pcm_f32le', `wav/${kind}-${id}-${which}.wav`]);
  console.log(job, 'rendered', seconds.toFixed(1), 's in', took.toFixed(0), 'ms');
}
await b.close(); server.close();
