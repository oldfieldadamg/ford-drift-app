// The crash lab: pick a test, crash the car, watch it again slowly from anywhere. The physics is the game's own (app/src/crash/), worked out beside the page and then only played.
import { ACESFilmicToneMapping, PCFShadowMap, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { readCar } from '../../../app/src/crash/car-file.js';
import { debris } from '../../../app/src/crash/debris.js';
import { PLANS } from '../../../app/src/crash/plans.js';
import { MPH, TESTS } from '../../../app/src/crash/tests.js';
import { createCar } from './car.js';
import { drawChart } from './chart.js';
import { createHall } from './hall.js';
import { createShards } from './shards.js';
import { createSound } from './sound.js';
import { createThings } from './things.js';

const $ = id => document.getElementById(id), phone = matchMedia('(pointer: coarse)').matches, ask = new URLSearchParams(location.search);
const renderer = new WebGLRenderer({ canvas: $('picture'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
const hall = createHall(renderer), camera = new PerspectiveCamera(32, 1, 0.05, 120), controls = new OrbitControls(camera, renderer.domElement), shards = createShards(renderer), sound = createSound();
Object.assign(controls, { enablePan: false, minDistance: 1.6, maxDistance: 16, maxPolarAngle: 1.55, enableDamping: true, dampingFactor: 0.12 });
hall.scene.add(shards.group);

const VIEWS = { film: 'Film', side: 'Side', front: 'Front', top: 'Top', low: 'Low', inside: 'Inside', free: 'Free' }, RATES = [[1, 'Real'], [0.25, '1/4'], [0.05, '1/20'], [0.01, '1/100']];
let car = null, film = null, things = null, id = TESTS[ask.get('test')] ? ask.get('test') : 'wall', model = PLANS[ask.get('car')] ? ask.get('car') : 'coupe', view = 'film', rate = 1, t = -1, playing = false, act = 0, shot = 'side', dirty = true, job = 0;
const center = new Vector3(), look = new Vector3(), from = new Vector3(), was = new Vector3();

// ---- the film: first at real speed, then slowly from two or three sides
const acts = () => { const v = Math.max(3, film.told.start || film.approach), on = id === 'flip' ? 1.2 : id === 'krail' ? 1 : 0.6, start = -Math.min(1.4, 11 / v), last = Math.min(film.long, id === 'flip' ? 6 : id === 'krail' ? 2.6 : 1.6), list = [{ from: start, to: last, rate: 1, shot: { side: 'front', pole: 'front', small: 'top' }[id] || TESTS[id].view }];
  if (id === 'flip') list.push({ from: 0, to: Math.min(film.long, 4.5), rate: 0.25, shot: 'front' }, { from: 0.25, to: Math.min(film.long, 2.6), rate: 0.1, shot: 'low' });
  else if (id === 'krail') list.push({ from: -0.03, to: 0.8, rate: 0.1, shot: 'low' }, { from: -0.03, to: 1.0, rate: 0.12, shot: 'top' });
  else list.push({ from: -0.012, to: 0.2, rate: 0.035, shot: id === 'side' || id === 'pole' ? 'top' : 'front' }, { from: -0.012, to: 0.25, rate: 0.045, shot: 'low' }, { from: -0.012, to: 0.18, rate: 0.04, shot: 'side' });
  void on; return list; };
function begin(k) { act = k; const a = acts()[k]; if (!a) { playing = false; view = 'free'; hold(); chips(); return; } t = a.from; rate = a.rate; shot = a.shot; playing = true; cut = true; chips(); sound.play(t, rate); }
let cut = true;

/** Where the camera stands for a view: beside the car as it is, or beside the place of the crash. The places are for the coupe, longer cars move it back. */
function stand(name) {
  const f = film, fixed = !['flip', 'krail', 'side', 'rear'].includes(id), wide = camera.aspect < 0.8 ? 2.1 : camera.aspect < 1.2 ? 1.3 : 1, still = fixed ? spot0 : center, back = id === 'rear' ? -1 : 1;
  const S = { side: [[8.0, 1.35, -0.3], [0, 0.62, -0.3]], front: [[4.7, 2.0, 3.6 * back], [0, 0.55, 0.75 * back]], top: camera.aspect > 1 ? [[-0.02, 9.6, 0], [0, 0, 0]] : [[0, 9.2, -0.02], [0, 0, 0]], low: [[3.1, 0.42, 2.75 * back], [0.1, 0.62, 0.95 * back]] };
  if (id === 'flip') { S.side = [[0.2, 1.6, 8.6], [0.2, 0.75, 0]]; S.front = [[5.6, 1.9, 5.4], [0, 0.7, 0]]; S.low = [[4.4, 0.35, 3.4], [0, 0.8, 0]]; }
  if (id === 'krail') { S.side = [[-6.4, 1.5, 0.8], [0, 0.6, 0]]; S.front = [[-4.0, 1.7, 5.4], [0.1, 0.6, 0]]; S.low = [[-2.6, 0.5, 4.4], [0.2, 0.7, 0.4]]; }
  if (id === 'pole' || id === 'side') { S.front = [[id === 'side' ? 3.9 : 4.4, 2.6, 4.4], [0.4, 0.5, 0]]; S.low = [[id === 'side' ? 2.6 : 3.3, 0.75, -3.3], [0.6, 0.6, 0]]; S.side = [[-0.2, 1.2, 6.9], [0.4, 0.6, 0]]; }
  if (id === 'wall') S.front = [[4.6, 2.3, 1.2], [0, 0.6, 0.75]], S.low = [[4.0, 0.5, 0.7], [0, 0.62, 1.0]];
  if (id === 'rear') S.low = [[-3.9, 0.5, -2.6], [0, 0.62, -0.8]], S.front = [[-4.4, 2.1, -4.2], [0, 0.55, -0.7]];
  if (id === 'small' || id === 'offset') S.front = [[4.9, 2.2, 0.9], [0.2, 0.6, 0.6]];
  if (name === 'inside') { const p = car.bend.place(...car.to('shell', PLANS[film.car].eye || [0.02, 1.02, -0.55])), q = car.bend.place(...car.to('shell', [0.1, 0.86, 0.9])); from.set(...p); look.set(...q); return 62; }
  if (id === 'small') { S.low = [[4.9, 0.5, 0.0], [0.3, 0.62, 0.7]]; S.side = [[7.4, 1.35, -0.6], [0, 0.62, -0.3]]; }
  const { front, back: tail } = PLANS[f.car], long = (front - tail) / 4.21, [p, q] = S[name].map(a => a.map(v => v * long)); look.set(still.x + q[0], q[1] + (fixed ? 0 : 0), still.z + q[2]); from.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]).multiplyScalar(wide).add(look); from.y = Math.max(0.2, from.y);
  return 32;
}
const spot0 = new Vector3();
/** From now on the person holds the camera, from where it is. */
function hold() { controls.target.copy(center).setY(0.6); was.copy(controls.target); camera.fov = 36; camera.updateProjectionMatrix(); controls.enabled = true; if (camera.position.distanceTo(controls.target) < 2) camera.position.set(center.x + 4.5, 1.8, center.z + 4); controls.update(); }
controls.addEventListener('start', () => { if (view !== 'free') { const auto = view === 'film'; view = 'free'; hold(); if (auto) act = 99; chips(); } dirty = true; });

function draw(dt) {
  if (!film) return;
  const list = view === 'film' ? acts() : null;
  if (playing) { t += dt * rate; const end = list?.[act]?.to ?? film.long; if (t >= end) { if (view === 'film') { begin(act + 1); } else { t = film.long; playing = false; chips(); } } dirty = true; }
  if (controls.enabled && controls.update()) dirty = true;
  if (!dirty) return; dirty = false;
  const k = car.bend.show(t), next = film.times[k + 1], q = t > 0 && next ? Math.min(1, (t - film.times[k]) / (next - film.times[k])) : 0;
  things.show(t, k, q); shards.time = t;
  const now = car.bend.now, f = film.floor * 3; center.set(now[f], 0, now[f + 2]); hall.follow(center.x, center.z + 0.4);
  if (view === 'free') { const d = new Vector3().copy(center).setY(0.6).sub(was); camera.position.add(d); controls.target.add(d); was.copy(controls.target); controls.update(); }
  else { controls.enabled = true; const fov = stand(view === 'film' ? shot : view); if (cut || view !== 'film') camera.position.copy(from); else camera.position.lerp(from, 1); camera.lookAt(look); if (view === 'top' || (view === 'film' && shot === 'top')) camera.up.set(0, 1, 0); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } cut = false; }
  renderer.render(hall.scene, camera);
  const [a, b] = [act0(), film.long]; if (!scrubbing) $('scrub').value = (t - a) / (b - a) * 1000;
  const speed = t < 0 ? film.approach : film.told.trace.v[Math.min(film.told.trace.v.length - 1, Math.round(t * 1000))]; $('clock').textContent = `${t < 0 ? '−' : ''}${Math.abs(t * 1000).toFixed(0)} ms   ${(speed / MPH).toFixed(0)} mph`;
  drawChart($('chart'), film.told, t);
}
const act0 = () => -Math.min(1.4, 11 / Math.max(3, film.approach));
let scrubbing = false;

// ---- controls
const press = (box, items, on) => { box.replaceChildren(...items.map(([key, name]) => { const b = document.createElement('button'); b.textContent = name; b.dataset.key = key; b.addEventListener('click', () => on(key)); return b; })); };
function chips() {
  for (const [box, key] of [['views', view], ['rates', view === 'film' && act !== 99 ? '' : rate], ['tests', id]]) for (const b of $(box).children) { const on = String(b.dataset.key) === String(key); if (on && b.getAttribute('aria-pressed') !== 'true') { const box2 = $(box); box2.scrollLeft = b.offsetLeft - box2.offsetLeft - (box2.clientWidth - b.offsetWidth) / 2; } b.setAttribute('aria-pressed', on); }
  $('play').classList.toggle('on', playing); $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); $('mphIs').textContent = `${$('mph').value} mph`; dirty = true;
}
press($('views'), Object.entries(VIEWS), k => { if (k === 'film') { view = 'film'; begin(1); return; } view = k; act = 99; if (k === 'free') hold(); cut = true; chips(); });
press($('rates'), RATES, k => { rate = +k; if (view === 'film') { view = shot; act = 99; } if (t >= film.long - 0.01) t = act0(); playing = true; sound.play(t, rate); chips(); });
press($('tests'), Object.entries(TESTS).map(([k, v]) => [k, v.name]), k => { id = k; $('mph').max = TESTS[k].most; $('mph').value = TESTS[k].mph; about(); chips(); want(); });
$('play').addEventListener('click', () => { if (view === 'film' && act >= acts().length) { begin(0); return; } if (!playing && t >= film.long - 0.01) t = act0(); playing = !playing; if (playing) sound.play(t, rate); else sound.stop(); chips(); });
$('scrub').addEventListener('input', () => { scrubbing = true; playing = false; sound.stop(); if (view === 'film') { view = shot; act = 99; } t = act0() + $('scrub').value / 1000 * (film.long - act0()); chips(); });
$('scrub').addEventListener('change', () => { scrubbing = false; });
$('mph').addEventListener('input', () => { chips(); clearTimeout(later); later = setTimeout(want, 350); });
$('run').addEventListener('click', () => { sound.wake(); if (ready()) { view = 'film'; begin(0); } else goOn = true; });
$('more').addEventListener('click', () => $('info').showModal()); $('shut').addEventListener('click', () => $('info').close()); $('info').addEventListener('click', e => { if (e.target === $('info')) $('info').close(); });
addEventListener('keydown', e => { if ($('info').open) return; if (e.target.tagName === 'INPUT' && e.key.startsWith('Arrow')) return; if (e.key === ' ') { e.preventDefault(); $('play').click(); } if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') $('run').click(); });
let later = 0, goOn = false;
const about = () => { const T = TESTS[id]; const own = PLANS[model].real?.[id]; $('about').textContent = innerWidth < 640 ? `${T.rule}, ${T.mph} mph` : `${T.rule}. ${T.says}, ${T.mph} mph.`; $('real').textContent = own ? own + (ready() ? `, this one ${(film.told.last / 0.0254).toFixed(0)} in` : '') : (model === 'coupe' && T.real) || ''; };

// ---- films: worked out as soon as a test is picked, so that the crash starts at once
const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), kept = new Map(), keyOf = () => `${model} ${id} ${$('mph').value}`;
const ready = () => film && film.key === keyOf();
function want() { const key = keyOf(); $('wait').firstElementChild.textContent = cars.has(model) ? 'Working out the crash' : 'Loading the car'; if (kept.has(key)) { put(kept.get(key)); return; } $('wait').classList.remove('off'); playing = false; sound.stop(); job++; asked = key; const mine = job, ask2 = { job, id, model, mph: +$('mph').value }; bring(model).then(() => { if (mine === job) worker.postMessage(ask2); }, e => { if (mine !== job) return; $('wait').firstElementChild.textContent = 'The car could not be loaded. Pick it again to retry.'; console.error(e); }); }
let asked = '';
worker.onmessage = ({ data }) => { if (data.job !== job) return; if (data.error) { $('wait').classList.remove('off'); $('wait').firstElementChild.textContent = 'This crash could not be worked out'; console.error(data.error); goOn = false; return; } data.film.key = asked; put(data.film); };
function put(f) {
  film = f; const T = TESTS[f.id], next = cars.get(f.car); if (car !== next) { if (car) hall.scene.remove(car.group); car = next; hall.scene.add(car.group); } const raw = car.raw, bend = car.wear(f); f.approach = f.mph * MPH;
  if (!f.debris) { f.debris = debris(raw, f, bend, { size: phone ? 0.019 : 0.0135 }); f.breaks = f.debris.knocks; }
  kept.delete(f.key); kept.set(f.key, f); if (kept.size > 3) kept.delete(kept.keys().next().value);
  if (things) { hall.scene.remove(things.group); things.dispose(); } things = createThings(f); hall.scene.add(things.group); shards.fill(f.debris); sound.film = f;
  const told = f.told, inches = v => `${(v / 0.0254).toFixed(0)} in`; $('peak').textContent = `${told.peak.toFixed(0)} g`; $('change').textContent = `${(told.change / MPH).toFixed(0)} mph`; $('crushName').textContent = { flip: 'Roof down', side: 'Door in', pole: 'Door in' }[f.id] || 'Crushed'; $('crush').textContent = inches(told.most); void T;
  spot0.set(0, 0, 0); if (f.id === 'pole') spot0.set(0, 0, 0.1);
  $('data').hidden = $('film').hidden = $('clock').hidden = false; $('wait').classList.add('off'); t = act0() * 0.35; view = view === 'film' ? 'film' : view; act = 0; shot = 'front'; playing = false; cut = true; size(); chips();
  if (goOn) { goOn = false; view = 'film'; begin(0); }
  about();
}
function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 2 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; const foot = document.querySelector('footer').offsetHeight, high = Math.max(0, foot - 26); document.documentElement.style.setProperty('--foot', `${foot}px`); if (w / h < 1.5 || h < 460) camera.setViewOffset(w, h, 0, high * (h < 460 ? 0.3 : 0.32), w, h); else camera.setViewOffset(w, h, 0, high * 0.3, w, h); camera.updateProjectionMatrix(); dirty = true; }
addEventListener('resize', size);

// ---- the cars: each fetched when it is picked for the first time
const cars = new Map(), coming = new Map();
function bring(name) {
  if (!coming.has(name)) coming.set(name, (async () => {
    const data = await fetch(`./${name}.bin`); if (!data.ok) throw new Error(`the car: ${data.status}`);
    const raw = readCar(new Uint8Array(await new Response(data.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())), { id: own, single, count, pos, kind, part, parts } = raw;
    cars.set(name, Object.assign(createCar(raw, PLANS[name]), { raw })); worker.postMessage({ car: { id: own, single, count, pos, kind, part, parts } }); $('wait').firstElementChild.textContent = 'Working out the crash';
  })().catch(e => { coming.delete(name); throw e; }));
  return coming.get(name);
}
$('car').replaceChildren(...Object.entries(PLANS).map(([key, p]) => new Option(p.name, key, false, key === model)));
$('car').addEventListener('change', () => { model = $('car').value; about(); want(); });
$('mph').max = TESTS[id].most; $('mph').value = ask.get('mph') || TESTS[id].mph; about(); chips(); size(); want();
let last = 0; const still = ask.has('still');
renderer.setAnimationLoop(now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!still) draw(dt); });
/** For checks and pictures: the film at a time, from a view. */
window.lab = { controls, scene: hall.scene, get car() { return car; }, get film() { return film; }, get ready() { return ready(); }, renderer, camera, at(time, v) { playing = false; t = time; view = v || view; act = 99; cut = true; dirty = true; chips(); draw(0); }, begin, draw };
