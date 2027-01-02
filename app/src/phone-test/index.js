// The phone test: the game drives a few heavy scenes by itself, measures how fast this device draws them, and sends that with the kind of device the way a bug report goes.
// Settings, Developer, or ?phonetest in the page address. It tells us what we cannot see here: no phone ever ran our own checks.
import { CAMERAS } from '../render/camera.js';
import { spoken } from '../report/post.js';
import { ask } from '../ui/ask.js';
import { el } from '../ui/dom.js';
import { createDriver } from './driver.js';
import { measureParts, OUTSIDE } from './parts.js';
import { ALONE, LASTS, SCENES, SETTLES } from './scenes.js';
import { createTrailDriver } from './trails.js';

const LATE = 1 / 40, GAP = 2; // seconds: a picture that takes longer can be seen; a longer gap was a tab in the background
const HELD = 60; // seconds of the clock, countdown included (longer on a slow device), after which a scene ends whatever happens

/** What a list of times between two pictures (seconds) says: { fps: on average, low: the slowest one, usual: 1 in 100 was slower than this, late: share of them that could be seen, by: fps of each second }. */
export function sumUp(times) {
  if (!times.length) return { fps: 0, low: 0, usual: 0, late: 0, by: [] };
  const all = times.reduce((a, b) => a + b, 0), sorted = [...times].sort((a, b) => b - a), by = [];
  let time = 0, count = 0;
  for (const s of times) { time += s; count++; if (time >= 1) { by.push(Math.round(count / time)); time = count = 0; } }
  return { fps: Math.round(times.length / all), low: Math.round(1 / sorted[0]), usual: Math.round(1 / sorted[Math.floor(times.length / 100)]), late: Math.round(times.filter(s => s > LATE).length / times.length * 1000) / 1000, by };
}

/** Counts one scene. frame(seconds, counting) returns true once it is over. counting: not in the countdown. */
export function createCount(settles = SETTLES, lasts = LASTS) {
  const first = [], times = [];
  let time = 0, clock = 0;
  return {
    first, times,
    frame(seconds, counting) {
      clock += seconds;
      if (counting && seconds > 0 && seconds < GAP) { time += seconds; (time <= settles ? first : times).push(seconds); }
      return time >= settles + lasts || clock > HELD;
    },
  };
}

/** Puts the car on its road, that share of the lap from the start. */
function place(sim, share) {
  const { state, track: T } = sim, i = Math.floor(share * (T.pts.length - 1));
  Object.assign(state, { x: T.pts[i][0], y: T.pts[i][1], a: Math.atan2(T.tan[i][1], T.tan[i][0]), z: null, vx: 0, vy: 0, gi: i });
}

/** Puts the car at a place that the log has kept. */
function put(sim, { x, y, a }) {
  Object.assign(sim.state, { x, y, a, z: null, vx: 0, vy: 0, sp: 0, crawl: undefined });
}

/** What happened in each 5 seconds of a long drive: [fps, slowest picture, share of sharpness in %, thousand triangles, trail], and where the picture took longest on average. */
function createLog(app, tell) {
  const EVERY = app.quick ? 0.3 : 5; let times = [], time = 0, least = Infinity;
  return {
    along: [], worst: undefined,
    frame(seconds, counting) {
      if (!counting || !(seconds > 0) || seconds >= GAP) return;
      times.push(seconds); time += seconds;
      if (time < EVERY) return;
      const { fps, low } = sumUp(times), { x, y, a } = app.sim.state;
      this.along.push([fps, low, Math.round(app.sharp.ratio / app.sharp.most * 100), Math.round(app.info.triangles / 1000), `${tell.trail}${tell.skips ? ` +${tell.skips}` : ''}`].join(' '));
      if (this.along.length > 1 && fps < least) { least = fps; this.worst = { x, y, a }; } // not the first ones, which still load
      times = []; time = 0;
    },
  };
}

/** Four or more pictures of the canvas on one sheet, two in a row. */
function createSheet(count) {
  const sheet = document.createElement('canvas'), across = 2, down = Math.ceil(count / 2);
  let n = 0;
  return {
    sheet,
    add(canvas) {
      if (!n) { const w = canvas.width > canvas.height ? 550 : 330; sheet.width = across * w; sheet.height = down * Math.round(w * canvas.height / canvas.width); }
      const w = sheet.width / across, h = sheet.height / down;
      sheet.getContext('2d').drawImage(canvas, n % across * w, Math.floor(n / across) * h, w, h);
      n++;
    },
  };
}

/**
 * app: { quick: for our own checks, open(want): starts a run, sim, sharp, info: of the renderer, set camera(c), set robot(r): drives in place of the player and hears of every picture, canvas, renderer, redraw(dt), send({ text, more, sheet }), leave(): back to the menu, everything as it was }.
 * only: 'parts', only the scene in which the parts are measured, or the name of one in ALONE. Resolves when the player has seen the result.
 */
export async function phoneTest(app, only = '') {
  const alone = Object.hasOwn(ALONE, only) && ALONE[only], parts = only === 'parts', scenes = alone ? [alone] : SCENES.filter(s => !parts || s.parts);
  const go = await ask({
    title: 'Phone test', ok: 'START',
    detail: `The game drives ${alone ? 'trails of the Endless Rockies by itself, about two minutes,' : parts ? 'one heavy scene by itself, about half a minute,' : `${scenes.length} heavy scenes by itself, about two minutes,`} and measures how smoothly this device draws ${alone || parts ? 'it and what takes the time' : 'them'}. Then it sends the numbers, small pictures of ${alone || parts ? 'the scene' : 'the scenes'}, your settings and the kind of device and browser. Not your name. Lay the phone down and wait.`,
  });
  if (!go) return;
  const found = [], paper = createSheet(scenes.length), sign = el('div.phonetest', { role: 'status' });
  document.body.append(sign);
  let stopped = false;
  for (const [i, scene] of scenes.entries()) {
    sign.textContent = `PHONE TEST ${i + 1} OF ${scenes.length}`;
    const began = performance.now(), row = { scene: scene.name };
    try {
      await app.open({ car: scene.car, track: scene.track, mode: scene.mode, weather: scene.weather });
      row.loaded = Math.round((performance.now() - began) / 100) / 10;
      if (scene.cockpit) app.camera = CAMERAS.find(c => c.cockpit);
      if (scene.at) place(app.sim, scene.at);
      const tell = {}, log = createLog(app, tell), drive = scene.trails ? createTrailDriver(tell) : createDriver(scene), count = createCount(...(app.quick ? [0.2, 0.8] : [SETTLES, scene.lasts]));
      stopped = await new Promise(done => { app.robot = { hands: drive, frame(seconds) { const counting = !(app.sim.state.cd > 0); if (scene.trails) log.frame(seconds, counting); if (count.frame(seconds, counting)) done(false); }, stop() { done(true); } }; });
      app.robot = undefined;
      const { draws, triangles, share } = app.info;
      Object.assign(row, sumUp(count.times), { start: sumUp(count.first).low, sharp: Math.round(app.sharp.ratio / app.sharp.most * 100), size: `${app.canvas.width} x ${app.canvas.height}`, draws, triangles, ...(share && { pixels: Math.round(share * 100) }), mph: Math.round(app.sim.state.sp * 0.22), ...(scene.trails && { along: log.along, seed: app.sim.track.endless.seed }) });
      if (!stopped) { app.redraw(); paper.add(app.canvas); }
      if (!stopped && scene.parts) {
        sign.textContent = 'PHONE TEST: WHAT TAKES THE TIME';
        app.robot = { hands: () => ({ steer: 0, throttle: 0, brake: app.sim.state.sp > 5 ? 1 : 0 }), frame() {}, stop() { stopped = true; } };
        if (scene.heaviest && log.worst) { put(app.sim, log.worst); for (let k = 0; k < (app.quick ? 3 : 40); k++) app.redraw(0.05); }
        row.parts = await measureParts(app, undefined, scene.parts === 'outside' ? OUTSIDE : undefined);
        app.robot = undefined;
      }
    } catch (e) { app.robot = undefined; console.error(e); row.failed = String(e.message || e); }
    found.push(row);
    if (stopped) break;
  }
  sign.textContent = 'PHONE TEST: SENDING';
  const good = found.filter(r => r.fps), words = found.map(r => (r.fps ? `${r.scene}: ${r.fps} FPS, slowest ${r.low}` : `${r.scene}: ${r.failed || (stopped ? 'stopped' : 'not measured')}`)).join('\n');
  const answer = stopped ? undefined : await app.send({ text: `Phone test\n${words}`, more: { phoneTest: found }, sheet: paper.sheet });
  sign.remove();
  const code = answer && answer.how !== 'refused' && spoken(answer.code), sent = !answer ? '' : answer.how === 'sent' ? `Sent. Its code: ${code}` : answer.how === 'later' ? `No connection: it is sent the next time you play with one. Its code: ${code}` : `It could not be sent: ${answer.why}`;
  await ask({ title: stopped ? 'Phone test stopped' : good.length ? 'Phone test done' : 'Phone test failed', detail: `${words}\n${sent}`, cancel: '', ok: 'DONE' });
  app.leave();
}
