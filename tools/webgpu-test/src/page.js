// The page around the rounds: starts them one after the other, shows what came out and sends it, if the player wants, the way the game sends bug reports.
import { VERSION } from '../../../app/src/core/version.js';
import { reportServer } from '../../../app/src/online/server.js';
import { createStore } from '../../../app/src/online/store.js';
import { createPost, spoken } from '../../../app/src/report/post.js';
import { deviceFacts, pack } from '../../../app/src/report/facts.js';
import { CASES, ROUNDS, inWords, sumUp, verdict } from './sums.js';

const $ = id => document.getElementById(id), NAMES = { webgl: 'WebGL 2', webgpu: 'WebGPU', fallback: 'WebGPU\u2019s stand-in for older phones' }, quick = new URLSearchParams(location.search).get('seconds');
const LATE = 90000; // ms without a word from a round
let storage; try { storage = localStorage; } catch { /* blocked */ }
let rounds = [], lock;

function round(kind, n) {
  return new Promise(done => {
    const frame = document.createElement('iframe'), rows = {};
    let clock, sign = '';
    const end = r => { clearTimeout(clock); removeEventListener('message', hear); frame.remove(); done({ with: kind, rows, ...r }); };
    const alive = () => { clearTimeout(clock); clock = setTimeout(() => (document.hidden ? alive() : end({ why: 'No answer' })), LATE); };
    const tell = more => { $('sign').textContent = `ROUND ${n + 1} OF ${ROUNDS.length}: ${NAMES[kind]}\n${sign = more || sign}`; };
    const hear = e => {
      if (e.source !== frame.contentWindow || e.origin !== location.origin) return;
      const { what, ...m } = e.data; alive();
      if (what === 'first') tell(`${Object.values(CASES)[0]}`);
      if (what === 'case') { rows[m.name] = m.row; const next = Object.keys(CASES).indexOf(m.name) + 1; tell(Object.values(CASES)[next] || 'Done'); }
      if (what === 'done') end({ ...m, with: kind });
      if (what === 'failed') end({ why: m.why });
    };
    addEventListener('message', hear);
    frame.src = `./run.html?with=${kind}${quick ? `&seconds=${quick}` : ''}`;
    document.body.append(frame); tell('Loading'); alive();
  });
}

const ms = v => (v ? `${v < 10 ? v.toFixed(1) : Math.round(v)} ms` : '\u2013');
function show() {
  const sums = sumUp(rounds), bad = rounds.filter(r => r.why);
  $('verdict').textContent = verdict(sums);
  $('rows').replaceChildren(...Object.entries(CASES).map(([k, name]) => { const tr = document.createElement('tr'), r = sums[k]; tr.append(...[name, ms(r.webgl), ms(r.webgpu), r.gain === undefined ? '\u2013' : inWords(r.gain)].map(t => Object.assign(document.createElement('td'), { textContent: t }))); return tr; }));
  const back = sums.game.fallback;
  $('notes').textContent = ['Less time is better. 60 FPS leaves 16.7 ms for a picture, and the whole game needs more than this scene.', back && `Phones without WebGPU would get its stand-in: ${ms(back)} for our kind of scene.`, ...new Set(bad.map(r => `${NAMES[r.with]} stopped: ${r.why}.`))].filter(Boolean).join(' ');
  $('result').hidden = false; $('send').disabled = false; $('send').textContent = 'SEND RESULT';
  scrollTo(0, 0);
}

async function go() {
  $('start').hidden = $('result').hidden = true; $('sign').hidden = false; rounds = [];
  try { lock = await navigator.wakeLock?.request('screen'); } catch { /* the screen may go dark */ }
  for (const [n, kind] of ROUNDS.entries()) rounds.push(await round(kind, n));
  lock?.release().catch(() => {}); $('sign').hidden = true;
  show();
}

async function send() {
  const server = reportServer(location, storage), said = $('sent');
  if (!server) { said.textContent = 'This copy of the page has no server to send to.'; return; }
  $('send').disabled = true; $('send').textContent = 'SENDING';
  const r2 = v => Math.round(v * 100) / 100, sums = sumUp(rounds), post = createPost({ store: createStore({ server, fetch: (...a) => fetch(...a), storage }), storage });
  const table = rounds.flatMap(r => (r.why ? [{ round: r.with, failed: r.why }] : Object.entries(r.rows).map(([name, { ms, script, batch }]) => ({ round: r.with, case: name, ms: r2(ms), script: r2(script), batch, first: Math.round(r.first) }))));
  const one = k => rounds.find(r => r.with === k && r.chip) || {}, { size, draws, triangles, objects, drawsMany } = one('webgl');
  const words = `WebGPU test\n${verdict(sums)}\n${Object.entries(CASES).map(([k, name]) => `${name}: WebGL 2 ${ms(sums[k].webgl)}, WebGPU ${ms(sums[k].webgpu)}, stand-in ${ms(sums[k].fallback)}`).join('\n')}`;
  const facts = pack({ version: VERSION, webgpuTest: { size, draws, triangles, objects, drawsMany, chips: Object.fromEntries(['webgl', 'webgpu'].map(k => [k, one(k).chip])) }, phoneTest: table, device: deviceFacts(window) });
  const { how, code, why } = await post.send({ text: words, ver: `${VERSION} webgpu`, facts, trail: '{}' });
  $('send').textContent = how === 'sent' ? 'SENT' : 'SEND RESULT'; $('send').disabled = how === 'sent';
  said.textContent = how === 'sent' ? `Sent. Its code: ${spoken(code)}` : `It could not be sent (${why}). A screenshot of this page does the same.`;
}

if (!navigator.gpu) { $('warn').textContent = 'This browser has no WebGPU, so only WebGL 2 can be measured here. An iPhone needs iOS 26 or later.'; $('warn').hidden = false; }
$('go').onclick = $('again').onclick = go; $('send').onclick = send;
