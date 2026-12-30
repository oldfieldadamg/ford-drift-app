// The crash lab: pick a test, crash the car, watch it again slowly from anywhere. The physics is the game's own (app/src/crash/), worked out beside the page and then only played.
import { ACESFilmicToneMapping, PCFShadowMap, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { readCar } from '../../../app/src/crash/car-file.js';
import { debris } from '../../../app/src/crash/debris.js';
import { CABINS, seatAt, wheelAt } from '../../../app/src/crash/dummy/cabins.js';
import { PLANS } from '../../../app/src/crash/plans.js';
import { MPH, TESTS } from '../../../app/src/crash/tests.js';
import { createCar } from './car.js';
import { drawChart } from './chart.js';
import { fitOut } from './fitout.js';
import { refine } from './give.js';
import { createHall } from './hall.js';
import { drawInjuries } from './injuries.js';
import { createRider, readDummy } from './rider.js';
import { createShards } from './shards.js';
import { createSound } from './sound.js';
import { createThings } from './things.js';

const $ = id => document.getElementById(id), phone = matchMedia('(pointer: coarse)').matches, ask = new URLSearchParams(location.search);
const renderer = new WebGLRenderer({ canvas: $('picture'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
const hall = createHall(renderer), camera = new PerspectiveCamera(32, 1, 0.05, 120), controls = new OrbitControls(camera, renderer.domElement), shards = createShards(renderer), worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), sound = createSound(worker);
Object.assign(controls, { enablePan: false, minDistance: 1.6, maxDistance: 16, maxPolarAngle: 1.55, enableDamping: true, dampingFactor: 0.12 });
hall.scene.add(shards.group);

const VIEWS = { film: 'Film', driver: 'Driver', board: 'On board', side: 'Side', front: 'Front', top: 'Top', low: 'Low', inside: 'Back seat', free: 'Free' }, RATES = [[1, 'Real'], [0.25, '1/4'], [0.05, '1/20'], [0.01, '1/100']];
/** What the driver wears. */
const GEAR = { both: ['Belt and airbag', true, true], belt: ['Belt only', true, false], bag: ['Airbag only', false, true], none: ['No belt, no airbag', false, false], empty: ['No dummy', false, false] };
let car = null, film = null, things = null, id = TESTS[ask.get('test')] ? ask.get('test') : 'wall', model = PLANS[ask.get('car')] ? ask.get('car') : 'coupe', view = 'film', rate = 1, t = -1, playing = false, act = 0, shot = 'side', dirty = true, job = 0, rider = null, gear = GEAR[ask.get('gear')] ? ask.get('gear') : 'both', wide = false;
const center = new Vector3(), look = new Vector3(), from = new Vector3(), was = new Vector3();

// ---- the film: first at real speed, then slowly from two or three sides
const acts = () => { const v = Math.max(3, film.told.start || film.approach), on = id === 'flip' ? 1.2 : id === 'krail' ? 1 : 0.6, start = -Math.min(1.4, 11 / v), last = Math.min(film.long, id === 'flip' ? 6 : id === 'krail' ? 2.6 : 1.6), list = [{ from: start, to: last, rate: 1, shot: { side: 'front', pole: 'front', small: 'top' }[id] || TESTS[id].view }];
  if (id === 'flip') list.push({ from: 0, to: Math.min(film.long, 4.5), rate: 0.25, shot: 'front' }, { from: 0.25, to: Math.min(film.long, 2.6), rate: 0.1, shot: 'low' });
  else if (id === 'krail') list.push({ from: -0.03, to: 0.8, rate: 0.1, shot: 'low' }, { from: -0.03, to: 1.0, rate: 0.12, shot: 'top' });
  else list.push({ from: -0.012, to: 0.2, rate: 0.035, shot: id === 'side' || id === 'pole' ? 'top' : 'front' }, { from: -0.012, to: 0.25, rate: 0.045, shot: 'low' }, { from: -0.012, to: 0.18, rate: 0.04, shot: 'side' });
  if (film.ride) list.splice(1, 0, ...rideActs()); void on; return list; };
/** The dummy's part of the film: from beside it, and from the passenger's side. Where something comes through the driver's door the first is from the front, with the nose left out. */
const rideActs = () => { const far = id === 'flip' ? 3.2 : id === 'krail' ? 1 : id === 'rear' ? 0.3 : 0.2, rate = id === 'flip' ? 0.35 : id === 'krail' ? 0.12 : 0.03, from2 = id === 'flip' ? 0.2 : -0.012; return [{ from: from2, to: far, rate, shot: 'driver' }, { from: from2, to: far, rate: rate * 1.2, shot: 'board' }]; }, fromLeft = () => ['side', 'pole', 'krail'].includes(id);
function begin(k) { act = k; const l = acts(), a = l[k]; if (!a) { playing = false; view = 'free'; hold(); chips(); return; } t = a.from; rate = a.rate; shot = a.shot; playing = true; cut = true; chips(); hear(); if (l[k + 1]) sound.prepare(l[k + 1].from, l[k + 1].rate, ears(l[k + 1].shot)); }
/** Where one hears the crash from: in the car as soon as the camera is there. */
const ears = (name = view === 'film' ? shot : view) => ['driver', 'board', 'inside'].includes(name) ? 'cabin' : 'hall';
/** Lets the sound go on from where the film is now. */
const hear = () => { if (playing) sound.play(t, rate, ears()); };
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
  if (name === 'driver' || name === 'board') { // fixed to the car, as the cameras of a real test are
    const cab = CABINS[film.car], b = floorNow(cab), seat = seatAt(cab), [hy, hz] = seat.hip, at = (x, y, z) => new Vector3(...[0, 1, 2].map(i => b[i] + b[3 + i] * x + b[6 + i] * (y - cab.floor - 0.1) + b[9 + i] * (z - cab.hip[1]))), { w, h, foot, side, top } = room, tall = 2 * Math.tan(21 * Math.PI / 180), far = Math.min(3.4, Math.max(1.6, 1.32 / (tall * Math.max(0.3, (h - foot - top - 24) / h)), 1.5 / (tall * (w - side) / h))); // so that all of the dummy fits between what is written
    if (name === 'driver' && fromLeft()) { look.copy(at(cab.x + 0.06, hy + 0.27, hz)); from.copy(at(cab.x - 0.55, hy + 0.55, hz + 0.45 + far)); } else if (name === 'driver') { look.copy(at(cab.x, hy + 0.19, hz + 0.24)); from.copy(at(cab.x + far * 0.95, hy + 0.19 + far * 0.2, hz + 0.24 + far * 0.22)); } else { look.copy(at(cab.x - 0.03, hy + 0.36, hz + 0.12)); from.copy(at(...cab.board)); }
    camera.up.set(b[6], b[7], b[8]); return name === 'driver' ? 42 : camera.aspect < 0.8 ? 84 : 60;
  }
  if (name === 'inside') { const p = car.bend.place(...car.to('shell', PLANS[film.car].eye || [0.02, 1.02, -0.55])), q = car.bend.place(...car.to('shell', [0.1, 0.86, 0.9])); from.set(...p); look.set(...q); return 62; }
  if (id === 'small') { S.low = [[4.9, 0.5, 0.0], [0.3, 0.62, 0.7]]; S.side = [[7.4, 1.35, -0.6], [0, 0.62, -0.3]]; }
  const { front, back: tail } = PLANS[f.car], long = (front - tail) / 4.21, [p, q] = S[name].map(a => a.map(v => v * long)); look.set(still.x + q[0], q[1] + (fixed ? 0 : 0), still.z + q[2]); from.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]).multiplyScalar(wide).add(look); from.y = Math.max(0.2, from.y);
  return 32;
}
const spot0 = new Vector3();
/** The car's floor and axes now: of the ride, or without one from the picture of the car. */
function floorNow(cab) {
  const r = film.ride; if (r) { const T = r.times; let k = 0, b = T.length - 1; while (k < b) { const m = (k + b + 1) >> 1; if (T[m] <= t) k = m; else b = m - 1; } const A = r.body[k], B = r.body[Math.min(k + 1, T.length - 1)], f = k + 1 < T.length ? Math.max(0, Math.min(1, (t - T[k]) / (T[k + 1] - T[k]))) : 0, early = Math.min(0, t); return A.map((v, i) => v + (B[i] - v) * f + (i < 3 ? film.v[i] * early : 0)); }
  const y = cab.floor + 0.1, z = cab.hip[1], p = (a, b, c) => new Vector3(...car.bend.place(a, b, c)), o = p(0, y, z), x = p(0.3, y, z).sub(p(-0.3, y, z)).normalize(), f = p(0, y, z + 0.4).sub(p(0, y, z - 0.4)), u = new Vector3().crossVectors(f, x).normalize(), w = new Vector3().crossVectors(x, u); return [...o, ...x, ...u, ...w];
}
/** Whether the driver's side is left out so that one can look in. */
const cutNow = () => wide || ['driver', 'board'].includes(view === 'film' ? shot : view);
/** From now on the person holds the camera, from where it is. */
function hold() { controls.target.copy(center).setY(0.6); was.copy(controls.target); camera.fov = 36; camera.updateProjectionMatrix(); controls.enabled = true; if (camera.position.distanceTo(controls.target) < 2) camera.position.set(center.x + 4.5, 1.8, center.z + 4); controls.update(); }
controls.addEventListener('start', () => { if (view !== 'free') { const auto = view === 'film'; view = 'free'; hold(); if (auto) act = 99; chips(); if (sound.where && sound.where !== ears()) hear(); } dirty = true; });

function draw(dt) {
  if (!film) return;
  const list = view === 'film' ? acts() : null;
  if (playing) { const heard = sound.clock(), next = t + dt * rate, off = heard === null ? 0 : (heard - next) / rate; t = Math.abs(off) > 1.5 ? next : Math.abs(off) > 0.1 ? Math.max(t, heard) : Math.max(t, next + off * rate * 0.15); const end = list?.[act]?.to ?? film.long; if (t >= end) { if (view === 'film') { begin(act + 1); } else { t = film.long; playing = false; chips(); } } dirty = true; }
  if (controls.enabled && controls.update()) dirty = true;
  if (!dirty) return; dirty = false;
  const k = car.bend.show(t), next = film.times[k + 1], q = t > 0 && next ? Math.min(1, (t - film.times[k]) / (next - film.times[k])) : 0;
  things.show(t, k, q); shards.time = t; const cab = CABINS[film.car], cut2 = cutNow(), now2 = view === 'film' ? shot : view;
  if (film.ride && rider) { car.steer(rider.show(t, film, cab, car.bend.place), { at: wheelAt(cab.wheel), axis: cab.wheel.axis, side: [1, 0, 0] }); car.press(rider.bulk(), film.ride.body[Math.min(k, film.ride.body.length - 1)].slice(3, 12), Math.min(...cab.fixed.filter(q2 => /dash|bolster/i.test(q2[0])).flatMap(q2 => q2[2].map(p2 => p2[0]))) - 0.04); car.seat(rider.seats()); } else { car.steer(null); }
  const ahead = now2 === 'driver' && fromLeft(); car.open(cut2 ? cab.cut : null, cab.x, ahead); shards.window = !cut2 || ahead; if (rider) rider.clear = cut2 && !ahead && now2 === 'driver'; hall.lit(cut2 ? 1 : 0);
  const now = car.bend.now, f = film.floor * 3; center.set(now[f], 0, now[f + 2]); hall.follow(center.x, center.z + 0.4);
  if (view === 'free') { const d = new Vector3().copy(center).setY(0.6).sub(was); camera.position.add(d); controls.target.add(d); was.copy(controls.target); controls.update(); }
  else { controls.enabled = true; camera.up.set(0, 1, 0); clear(now2); const fov = stand(view === 'film' ? shot : view); camera.position.copy(from); { const near = now2 === 'board' ? 0.03 : 0.05; if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); } } camera.lookAt(look);  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } cut = false; }
  renderer.render(hall.scene, camera);
  const [a, b] = [act0(), film.long]; if (!scrubbing) $('scrub').value = (t - a) / (b - a) * 1000;
  const speed = t < 0 ? film.approach : film.told.trace.v[Math.min(film.told.trace.v.length - 1, Math.round(t * 1000))]; $('clock').textContent = `${t < 0 ? '−' : ''}${Math.abs(t * 1000).toFixed(0)} ms   ${(speed / MPH).toFixed(0)} mph`;
  drawChart($('chart'), [film.floorLine], film.told.over, t); if (film.ride) { const l = film.ride.lines; drawChart($('chart2'), [{ t: l.t, list: l.head, color: '#4a9dff', name: 'Head' }, { t: l.t, list: l.chest, color: '#f2b04a', name: 'Chest' }], film.told.over, t); }
  for (const li of $('hurt').querySelectorAll('li')) li.classList.toggle('past', t >= +li.dataset.from);
}
const act0 = () => -Math.min(1.4, 11 / Math.max(3, film.approach));
let scrubbing = false;

// ---- controls
const press = (box, items, on) => { box.replaceChildren(...items.map(([key, name]) => { const b = document.createElement('button'); b.textContent = name; b.dataset.key = key; b.addEventListener('click', () => on(key)); return b; })); };
function chips() {
  for (const [box, key] of [['views', view === 'film' && act !== 99 ? 'film' : view], ['rates', view === 'film' && act !== 99 ? '' : rate], ['tests', id]]) for (const b of $(box).children) { if (!b.dataset.key) continue; const on = String(b.dataset.key) === String(key); if (on && b.getAttribute('aria-pressed') !== 'true') { const box2 = $(box); box2.scrollLeft = b.offsetLeft - box2.offsetLeft - (box2.clientWidth - b.offsetWidth) / 2; } b.setAttribute('aria-pressed', on); }
  $('wide').setAttribute('aria-pressed', wide); $('play').classList.toggle('on', playing); $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); $('mphIs').textContent = `${$('mph').value} mph`; dirty = true;
}
press($('views'), Object.entries(VIEWS), k => { if (k === 'film') { view = 'film'; begin(1); return; } view = k; act = 99; if (k === 'free') hold(); cut = true; chips(); if (sound.where && sound.where !== ears()) hear(); });
{ const b = document.createElement('button'); b.id = 'wide'; b.textContent = 'Cutaway'; b.addEventListener('click', () => { wide = !wide; chips(); }); $('views').append(b); }
press($('rates'), RATES, k => { rate = +k; if (view === 'film') { view = shot; act = 99; } if (t >= film.long - 0.01) t = act0(); playing = true; hear(); chips(); });
press($('tests'), Object.entries(TESTS).map(([k, v]) => [k, v.name]), k => { id = k; $('mph').max = TESTS[k].most; $('mph').value = TESTS[k].mph; about(); chips(); want(); });
$('play').addEventListener('click', () => { if (view === 'film' && act >= acts().length) { begin(0); return; } if (!playing && t >= film.long - 0.01) t = act0(); playing = !playing; if (playing) hear(); else sound.stop(); chips(); });
$('scrub').addEventListener('input', () => { scrubbing = true; playing = false; sound.stop(); if (view === 'film') { view = shot; act = 99; } t = act0() + $('scrub').value / 1000 * (film.long - act0()); chips(); });
$('scrub').addEventListener('change', () => { scrubbing = false; });
$('mph').addEventListener('input', () => { chips(); clearTimeout(later); later = setTimeout(want, 350); });
addEventListener('click', () => sound.wake(), true); // phones allow sound only from a tap on, and again after a call
$('run').addEventListener('click', () => { if (ready() && rideJob === -1) { view = 'film'; begin(0); } else { goOn = true; if (ready()) { $('wait').classList.remove('off'); $('wait').firstElementChild.textContent = 'Working out the dummy'; } } });
$('gear').replaceChildren(...Object.entries(GEAR).map(([key, [name]]) => new Option(name, key, false, key === gear))); $('gear').addEventListener('change', () => { gear = $('gear').value; if (film) board(); });
for (const b of $('which').children) b.addEventListener('click', () => { $('data').dataset.shows = b.dataset.key; for (const c of $('which').children) c.setAttribute('aria-pressed', c === b); size(); });
$('more').addEventListener('click', () => $('info').showModal()); $('shut').addEventListener('click', () => $('info').close()); $('info').addEventListener('click', e => { if (e.target === $('info')) $('info').close(); });
addEventListener('keydown', e => { if ($('info').open) return; if (e.target.tagName === 'INPUT' && e.key.startsWith('Arrow')) return; if (e.key === ' ') { e.preventDefault(); $('play').click(); } if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') $('run').click(); });
let later = 0, goOn = false;
const about = () => { const T = TESTS[id]; const own = PLANS[model].real?.[id]; $('about').textContent = innerWidth < 640 ? `${T.rule}, ${T.mph} mph` : `${T.rule}. ${T.says}, ${T.mph} mph.`; $('real').textContent = own ? own + (ready() ? `, this one ${(film.told.last / 0.0254).toFixed(0)} in` : '') : (model === 'coupe' && T.real) || ''; };

// ---- films: worked out as soon as a test is picked, so that the crash starts at once
const kept = new Map(), keyOf = () => `${model} ${id} ${$('mph').value}`;
const ready = () => film && film.key === keyOf();
function want() { const key = keyOf(); $('wait').firstElementChild.textContent = cars.has(model) ? 'Working out the crash' : 'Loading the car'; if (kept.has(key)) { put(kept.get(key)); return; } $('wait').classList.remove('off'); playing = false; sound.stop(); job++; asked = key; const mine = job, ask2 = { job, key, id, model, mph: +$('mph').value }; bring(model).then(() => { if (mine === job) worker.postMessage(ask2); }, e => { if (mine !== job) return; $('wait').firstElementChild.textContent = 'The car could not be loaded. Pick it again to retry.'; console.error(e); }); }
let asked = '';
worker.onmessage = ({ data }) => { if (data.job !== job && data.job !== rideJob) return; if (data.job === rideJob) { seated(data); return; } if (data.error) { $('wait').classList.remove('off'); $('wait').firstElementChild.textContent = 'This crash could not be worked out'; console.error(data.error); goOn = false; return; } data.film.key = asked; put(data.film); };
// ---- the dummy: worked out after the car, for what it wears
let rideJob = 0, rideKey = '';
/** Asks for the ride of the film that is shown, unless it is there. */
function board() {
  const f = film, key = `${f.key} ${gear}`; f.rides ||= new Map(); rideKey = key; rideJob = -1;
  if (gear === 'empty') { take(null, 'No dummy in this car.'); listen(null); return; } if (f.rides.has(gear)) { take(f.rides.get(gear)); listen(f.rides.get(gear)); return; }
  sound.none(); take(null, 'Working out what happens to the dummy.'); const [, belt, bag] = GEAR[gear], [open, openR] = ['FL', 'FR'].map(s => f.whole[car.raw.parts.findIndex(p => p.bit === `${s} Door Glass`)] ?? Infinity); rideJob = `ride ${key}`; worker.postMessage({ job: rideJob, ride: true, key: f.key, belt, bag, open, openR });
}
function seated({ ride, share, error }) {
  if (share !== undefined) { $('hurt').textContent = `Working out what happens to the dummy, ${Math.round(share * 100)}%`; if (goOn) $('wait').firstElementChild.textContent = `Working out the dummy, ${Math.round(share * 100)}%`; return; }
  rideJob = -1; if (error) { console.error(error); take(null, 'The dummy could not be worked out for this crash.'); } else { film.rides.set(gear, ride); take(ride); } const first = listen(error ? null : ride); if (goOn) { const mine = film; Promise.race([first, new Promise(done => { setTimeout(done, 2500); })]).then(() => { if (!goOn || film !== mine) return; goOn = false; $('wait').classList.add('off'); view = 'film'; begin(0); }); }
}
/** Has the sound of what is shown made, the first piece at once. */
function listen(ride) { sound.set(film, ride, rideKey); const [a] = acts(); return sound.prepare(a.from, a.rate, ears(a.shot)); }
/** Glass and pieces of the film, with the window that the dummy itself broke. */
function scatter(ride) {
  const f = film, key = ride?.burst ? ride.burst.join() : ''; if (!f.pieces.has(key)) { const d = debris(car.raw, f, car.bend, { size: phone ? 0.019 : 0.0135, broke: ride?.burst ? { 'FL Door Glass': ride.burst } : undefined }); f.pieces.set(key, { d, bits: f.bits }); }
  const { d, bits } = f.pieces.get(key); f.bits = bits; if (f.debris !== d || shards.of !== d) { f.debris = d; f.breaks = d.knocks; shards.fill(d); shards.of = d; }
}
/** Shows a ride, or none. */
function take(ride, note) { film.ride = ride; scatter(ride); rider?.wear(ride); if (!ride && rider) rider.group.visible = false; $('chart2').hidden = !ride; drawInjuries($('hurt'), ride, id, note); size(); dirty = true; }
function put(f) {
  film = f; const next = cars.get(f.car); if (car !== next) { if (car) hall.scene.remove(car.group); car = next; hall.scene.add(car.group); } const raw = car.raw; car.wear(f); f.approach = f.mph * MPH;
  if (!f.pieces) { f.pieces = new Map(); scatter(null); f.whole = raw.parts.map((_, i) => f.bits[i]?.gone); }
  kept.delete(f.key); kept.set(f.key, f); if (kept.size > 3) kept.delete(kept.keys().next().value);
  if (things) { hall.scene.remove(things.group); things.dispose(); } things = createThings(f); hall.scene.add(things.group); sound.none(); scatter(null);
  const told = f.told, inches = v => `${(v / 0.0254).toFixed(0)} in`; $('peak').textContent = `${told.peak.toFixed(0)} g`; $('change').textContent = `${(told.change / MPH).toFixed(0)} mph`; $('crushName').textContent = { flip: 'Roof down', side: 'Door in', pole: 'Door in' }[f.id] || 'Crushed'; $('crush').textContent = inches(told.most);
  spot0.set(0, 0, 0); if (f.id === 'pole') spot0.set(0, 0, 0.1);
  $('data').hidden = $('film').hidden = $('clock').hidden = false; $('wait').classList.add('off'); t = act0() * 0.35; view = view === 'film' ? 'film' : view; act = 0; shot = 'front'; playing = false; cut = true; size(); chips();
  { const { trace } = film.told; film.floorLine ||= { t: trace.t, list: trace.x.map((x, i) => Math.hypot(x, trace.z[i])), color: '#4a9dff' }; }
  board(); if (goOn && rideJob === -1) { goOn = false; view = 'film'; begin(0); } else if (goOn) { $('wait').classList.remove('off'); $('wait').firstElementChild.textContent = 'Working out the dummy'; }
  about();
}
/** How much of the picture the controls and the readings cover, px. */
const room = { w: 1, h: 1, foot: 0, side: 0, top: 0, was: '' };
/** Moves the middle of the picture to where nothing is written over it. */
function clear(name) {
  const { w, h, foot, side, top } = room, close = name === 'driver' || name === 'board', high = Math.max(0, foot - 26), x = close ? side / 2 : 0, y = close ? (foot - top) / 2 - 8 : high * (w / h < 1.5 || h < 460 ? (h < 460 ? 0.3 : 0.32) : 0.3), key = [w, h, x, y].join(); if (key === room.was) return; room.was = key; camera.setViewOffset(w, h, x, y, w, h);
}
function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 2 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; const foot = document.querySelector('footer').offsetHeight; document.documentElement.style.setProperty('--foot', `${foot}px`); Object.assign(room, { w, h, foot, side: w > 900 ? $('data').offsetWidth : 0, top: w < h * 0.8 ? 150 : 0, was: '' }); clear(view === 'film' ? shot : view); camera.updateProjectionMatrix(); dirty = true; }
addEventListener('resize', size);

// ---- the cars: each fetched when it is picked for the first time
const cars = new Map(), coming = new Map(), unpack = async data => new Uint8Array(await new Response(data.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), pack = async name => { const data = await fetch(`./${name}.bin`); if (!data.ok) throw new Error(`${name}: ${data.status}`); return readDummy(await unpack(data)); };
function bring(name) {
  if (!coming.has(name)) coming.set(name, (async () => {
    const data = await fetch(`./${name}.bin`); if (!data.ok) throw new Error(`the car: ${data.status}`);
    const raw = readCar(await unpack(data)), { id: own, single, count, pos, kind, part, parts } = raw;
    const [body, extra] = await Promise.all([rider ? null : pack('dummy'), CABINS[name].built ? pack(`${name}-cabin`) : null]); if (body && !rider) { rider = createRider(body); hall.scene.add(rider.group); }
    cars.set(name, Object.assign(createCar(refine(fitOut(raw, CABINS[name], extra), CABINS[name]), PLANS[name]), { raw })); worker.postMessage({ car: { id: own, single, count, pos, kind, part, parts } }); $('wait').firstElementChild.textContent = 'Working out the crash';
  })().catch(e => { coming.delete(name); throw e; }));
  return coming.get(name);
}
$('car').replaceChildren(...Object.entries(PLANS).filter(([, p]) => !p.game).map(([key, p]) => new Option(p.name, key, false, key === model)));
$('car').addEventListener('change', () => { model = $('car').value; about(); want(); });
$('mph').max = TESTS[id].most; $('mph').value = ask.get('mph') || TESTS[id].mph; about(); chips(); size(); want();
let last = 0; const still = ask.has('still');
renderer.setAnimationLoop(now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!still) draw(dt); });
/** For checks and pictures: the film at a time, from a view. */
window.lab = { controls, scene: hall.scene, get car() { return car; }, get film() { return film; }, get ready() { return ready() && rideJob === -1; }, get rider() { return rider; }, set wide(v) { wide = v; }, renderer, camera, at(time, v) { playing = false; t = time; view = v || view; act = 99; cut = true; dirty = true; chips(); draw(0); }, begin, draw };
