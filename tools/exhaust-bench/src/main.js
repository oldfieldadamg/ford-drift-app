// The page for tuning exhausts: the game's engines with other pipes, heard with everything that the game plays around them.
import code from '../../../app/src/audio/firing/firing.wasm?url&no-inline';
import { readSound } from '../../../app/src/audio/engines.js';
import { fit, readParts, stockSizes } from '../../../app/src/audio/exhaust.js';
import { SIMULATED, simulated } from '../../../app/src/audio/simulated.js';
import { createSound } from '../../../app/src/audio/sound.js';
import { CARS } from '../../../app/src/core/choose.js';
import { byThumb } from '../../../app/src/ui/slide.js';
import { cards } from './cards.js';
import { createChart } from './chart.js';
import { draw } from './drawing.js';
import { REAL } from './measure.js';
import { createRide } from './ride.js';

const packages = import.meta.glob('../../../app/data/cars/*.json', { import: 'default', eager: true });
const at = id => document.getElementById(id), KEY = 'frd_exhaust_bench', HOME = { gt40: [0, 1, 0, 0, 1, 0, 1, 1], m50: [0, 0, 0, 0, 0, 0] }, SLOTS = { own: 'Car\u2019s own', a: 'Setup A', b: 'Setup B', c: 'Setup C' };
const el = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

const kept = stored(), link = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
const save = { car: 'toyota_ae86_trueno_coupe_beams', by: {}, vol: 0.8, road: true, ...kept };
if (Object.hasOwn(SIMULATED, link.car)) { save.car = link.car; (save.by[link.car] ||= {}).a = readParts(link); }
if (!Object.hasOwn(SIMULATED, save.car)) save.car = 'toyota_ae86_trueno_coupe_beams';
const opts = { motor: 'simulated', vol: save.vol, eng: 1, skid: save.road ? 1 : 0, ambience: false };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* a private window: the setup lasts as long as the page */ } };

const say = text => { at('said').textContent = text; };
const sound = createSound(() => opts, window, () => say('This device is too busy for the simulated engine, so the exhaust can\u2019t be heard. Close other apps, then pick the car again.'));
const ride = createRide(sound, opts), chart = createChart(at('chart'), at('table'));
// HOME: where the cylinders stand, if that isn't what their pipes say
let motor, want, stock, own, slot = 'a', part = 'header', hearing, asked = 0;

// The worker that measures
const worker = new Worker(new URL('./measuring.js', import.meta.url), { type: 'module' }), waiting = new Map(), bytes = fetch(code).then(r => r.arrayBuffer());
let number = 0;
worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data); waiting.delete(data.id); };
const ask = async message => { const id = ++number, all = await bytes; return new Promise(done => { waiting.set(id, done); worker.postMessage({ id, code: all, want, red: want.red, ...message }); }); };

const parts = () => (slot === 'own' ? {} : ((save.by[save.car] ||= {})[slot] ||= {}));
const measured = new Map();
async function figures(sheet) {
  const mic = ride.seat ? 3 : 0, key = `${save.car} ${mic} ${sheet.slice(0, 80)}`;
  if (!measured.has(key)) measured.set(key, await ask({ sheet: sheet.slice(0, 80), mic }));
  return measured.get(key);
}
async function compare() {
  const mine = ++asked, car = save.car, now = parts(), base = await figures(stock);
  if (mine !== asked) return;
  if (!Object.keys(now).length) { chart.show({ own: base }); at('result').textContent = slot === 'own' ? 'This is the car as it is in the game. Pick A, B or C to change it.' : 'Same as the car\u2019s own so far. Pick a part below or in the drawing.'; return; }
  const other = await figures(fit(motor, stock, now));
  if (mine !== asked || car !== save.car) return;
  chart.show({ own: base, mine: other, name: SLOTS[slot] });
  const loud = Math.round((other.loud - base.loud) * REAL), tone = Math.round((other.tone / base.tone - 1) * 100), bass = Math.round(other.bass - base.bass + (other.loud - base.loud) * (REAL - 1));
  at('result').textContent = `Against the car\u2019s own: ${[loud ? `${Math.abs(loud)}\u00a0dB\u00a0${loud > 0 ? 'louder' : 'quieter'}` : 'as loud', Math.abs(tone) < 2 ? 'same\u00a0tone' : `tone\u00a0${Math.abs(tone)}%\u00a0${tone < 0 ? 'deeper' : 'brighter'}`, Math.abs(bass - loud) > 2 && `bass\u00a0${bass > 0 ? '+' : '\u2212'}${Math.abs(bass)}\u00a0dB`].filter(Boolean).join(', ')}.`;
}
/** After a change: the sound follows a little later, so that a moving slider doesn't restart the pipes all the time. */
function changed() {
  picture(); keep();
  clearTimeout(hearing);
  hearing = setTimeout(() => { sound.exhaust(slot === 'own' ? undefined : { ...parts() }); compare(); }, 130);
}
function picture() {
  if (!stock) return;
  const sheet = fit(motor, stock, parts());
  at('drawing').innerHTML = draw({ sheet, own: stock, wide: Math.max(280, at('drawing').clientWidth), chosen: part, physical: HOME[motor] });
}
at('drawing').addEventListener('click', e => { const id = e.target.closest('[data-part]')?.dataset.part; if (id && id !== 'turbo') { part = id; card(); picture(); } });

const pressed = (box, list, now, pick) => box.replaceChildren(...list.map(([value, name]) => { const b = el('button', { type: 'button', textContent: name }); b.setAttribute('aria-pressed', value === now); b.onclick = () => pick(value); return b; }));
const slots = () => pressed(at('slots'), Object.entries(SLOTS), slot, v => { slot = v; slots(); card(); changed(); });

function card() {
  const all = cards(motor, own, parts()), off = slot === 'own';
  if (!all.some(c => c.id === part)) part = 'header';
  const { name, about, choices, sliders } = all.find(c => c.id === part), mine = parts(), box = at('card');
  pressed(at('tabs'), all.map(c => [c.id, c.name]), part, v => { part = v; card(); picture(); });
  at('tabs').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const set = (key, value, again) => { if (value === 'stock' || (key === 'pairs' && value === 'even')) delete mine[key]; else mine[key] = value; if (key === 'header') { delete mine.pairs; if (value !== 'dual') delete mine.cross; delete mine.spread; } if (again) card(); changed(); };
  box.replaceChildren(el('h2', { textContent: name }), el('p', { className: 'quiet', textContent: off ? 'The car\u2019s own exhaust stays as it is. Pick A, B or C above to change it.' : about }));
  for (const { key, name: title, list } of choices) {
    const chips = el('div', { className: 'chips' }), now = key === 'side' ? (mine.side ? 120 : 'stock') : mine[key] ?? (key === 'pairs' ? 'even' : 'stock');
    pressed(chips, list, now, v => set(key, v, true));
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', title || name);
    if (title) box.append(el('p', { className: 'quiet', textContent: title }));
    box.append(chips);
    for (const b of chips.children) b.disabled = off;
  }
  for (const s of sliders) {
    const input = el('input', { type: 'range', min: s.min, max: s.max, step: s.step, value: s.to(mine[s.key] ?? s.own), disabled: off }), out = el('output'), back = el('button', { type: 'button', className: 'undo', textContent: 'Reset' });
    const show = () => { const [big, small] = s.text(mine[s.key] ?? s.own); out.replaceChildren(big, small ? el('small', { textContent: small }) : ''); back.hidden = mine[s.key] === undefined || s.key === 'side'; };
    input.setAttribute('aria-label', s.name);
    input.oninput = () => { mine[s.key] = +s.back(+input.value).toFixed(4); show(); changed(); };
    back.onclick = () => { delete mine[s.key]; input.value = s.to(s.own); show(); changed(); };
    show();
    box.append(el('div', { className: 'field' }, el('div', { className: 'top' }, el('span', { textContent: s.name }), back, out), byThumb(input)));
  }
}

async function use(id) {
  save.car = id;
  const mine = simulated(id, readSound(null));
  motor = mine.motor; want = mine; stock = undefined;
  sound.changed();
  ride.use(id, packages[`../../../app/data/cars/${id}.json`], mine);
  sound.exhaust(slot === 'own' ? undefined : { ...parts() });
  const got = await ask({});
  if (save.car !== id) return;
  ({ stock } = got);
  own = stockSizes(motor, stock);
  slots(); card(); changed();
}
at('car').append(...Object.keys(SIMULATED).map(id => new Option(CARS[id], id)));
at('car').value = save.car;
at('car').onchange = () => { say(''); use(at('car').value); };
at('stock').onclick = () => { if (slot === 'own') return; save.by[save.car][slot] = {}; card(); changed(); };
at('share').onclick = async () => {
  const url = `${location.origin}${location.pathname}#${new URLSearchParams({ car: save.car, ...parts() })}`;
  try { await navigator.clipboard.writeText(url); say('Copied. Paste the link in the chat to have this setup put on the car.'); } catch { say(url); }
};

// How it runs
const MODES = [['rev', 'Rev'], ['drive', 'Drive'], ['hold', 'Hold']], EARS = [[false, 'Outside'], [true, 'Driver\u2019s seat']];
const held = { share: 0.5, load: 1 };
const ears = () => pressed(at('ears'), EARS, ride.seat, v => { ride.seat = v; ears(); if (stock) compare(); });
function deck() {
  pressed(at('modes'), MODES, ride.mode, v => { ride.mode = v; deck(); });
  const box = at('controls');
  box.className = ride.mode;
  if (ride.mode === 'hold') {
    const make = (key, name, min, text) => { const input = el('input', { type: 'range', min, max: 1, step: 0.01, value: held[key] }), out = el('output'); input.setAttribute('aria-label', name); (input.oninput = () => { held[key] = ride[key] = +input.value; out.textContent = text(held[key]); })(); return el('div', { className: 'field' }, el('div', { className: 'top' }, el('span', { textContent: name }), out), byThumb(input)); };
    box.replaceChildren(make('share', 'Revs', 0.1, v => `${Math.round(Math.max(want?.idle || 0, v * (want?.red || 0)) / 10) * 10} rpm`), make('load', 'Gas', 0, v => `${Math.round(v * 100)}%`));
    return;
  }
  const gas = el('div', { id: 'gas', role: 'slider', tabIndex: 0 }, el('i'), el('span', { textContent: matchMedia('(pointer: fine)').matches ? 'Gas: press here, more to the right, or hold \u2191' : 'Gas: press, slide right for more' })), play = el('button', { type: 'button', id: 'play' });
  const push = e => { const r = gas.getBoundingClientRect(); ride.gas = Math.min(1, Math.max(0.05, (e.clientX - r.left) / r.width * 1.15)); };
  gas.setAttribute('aria-label', 'Gas'); gas.setAttribute('aria-valuemin', 0); gas.setAttribute('aria-valuemax', 100);
  gas.onpointerdown = e => { gas.setPointerCapture(e.pointerId); push(e); };
  gas.onpointermove = e => { if (gas.hasPointerCapture(e.pointerId)) push(e); };
  gas.onpointerup = gas.onpointercancel = () => { ride.gas = 0; };
  play.onclick = () => ride.play(!ride.playing);
  box.replaceChildren(play);
  if (ride.mode === 'drive') { const b = el('button', { type: 'button', id: 'brake', textContent: 'Brake' }); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); ride.brake = 1; }; b.onpointerup = b.onpointercancel = () => { ride.brake = 0; }; box.append(b); }
  box.append(gas);
}
const KEYS = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake' };
for (const [type, v] of [['keydown', 1], ['keyup', 0]]) addEventListener(type, e => { const what = KEYS[e.code]; if (!what || e.repeat || e.target.matches?.('input, select') || e.metaKey || e.ctrlKey) return; e.preventDefault(); ride[what] = v; });

// Loudness, below the chart
const volume = el('input', { type: 'range', min: 0, max: 1, step: 0.02, value: save.vol }), road = el('input', { type: 'checkbox', checked: save.road });
volume.oninput = () => { save.vol = opts.vol = +volume.value; keep(); };
road.onchange = () => { save.road = road.checked; opts.skid = save.road ? 1 : 0; keep(); };
document.querySelector('.chart').append(el('label', { className: 'field' }, el('span', { textContent: 'Volume' }), byThumb(volume)), el('label', { className: 'check' }, road, 'Tires, wind and road'));

// Sound only comes after a tap
const wake = () => { sound.unlock(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; at('wake').hidden = true; }; // playback: heard with an iPhone's silent switch on, as when a song plays in the game
at('wake').querySelector('button').onclick = wake;
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => { if (sound.ctx) sound.unlock(); }, { passive: true });
document.addEventListener('visibilitychange', () => sound.hide(document.hidden));
addEventListener('resize', () => { picture(); chart.redraw(); });

let before, shown = '';
function frame(now) {
  requestAnimationFrame(frame);
  const secs = Math.min(0.1, (now - (before ?? now)) / 1000);
  before = now;
  if (at('wake').hidden) ride.step(secs);
  const { rpm, share, mph, gear, gas } = ride.now;
  at('rpm').textContent = Math.round(rpm / 10) * 10;
  at('bar').style.setProperty('--at', Math.min(1, share).toFixed(3));
  at('bar').classList.toggle('red', share > 0.95);
  at('speed').textContent = ride.mode === 'drive' ? `${Math.round(mph)} mph, gear ${gear}` : '';
  const pedal = at('gas'), play = at('play');
  if (pedal) { pedal.style.setProperty('--at', gas.toFixed(2)); pedal.setAttribute('aria-valuenow', Math.round(gas * 100)); }
  if (play) { const text = ride.playing ? 'Stop' : ride.mode === 'drive' ? 'Play a run' : 'Play revs'; if (text !== shown || play.textContent !== text) play.textContent = shown = text; }
}
ears(); deck();
use(save.car).then(deck);
requestAnimationFrame(frame);
window.bench = { ride, sound, save, get parts() { return parts(); } }; // for the checks
