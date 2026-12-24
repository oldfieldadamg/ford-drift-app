import { CARS, KINDS, engineFor } from './voices.js';
import { createRevs } from '../work/app/src/audio/revs.js';
import { run, tour } from './drive.js';
const $ = id => document.getElementById(id), NAMES = { fresh: ['New', 'mufflers, catalysts'], first: ['Before', 'as you heard it'], game: ['Game', 'as it is today'] }, PLACES = { out: ['Outside', 'behind the car'], cabin: ['In the cabin', 'windows closed'] };
const play = (c, id, to, e) => kind === 'game' ? KINDS.game(c, id, to) : KINDS.firing(c, id, to, e, { first: kind === 'first', mic: kind === 'fresh' && place === 'cabin' ? 3 : 0 }), levelOf = () => CARS[car].level[kind === 'game' ? 'game' : 'firing'];

let ctx,  voice, car = 'mustang', kind = 'fresh', place = 'out', gas = false, drive, clip, busy = false, ticket = 0, rpm = 700, before = 0, last = 0;
const revs = createRevs(); revs.engine = engineFor(car);

const load = c => c.audioWorklet.addModule('./worklet.js');
let ready;
function wake() { // only a tap may start the sound
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); ready = load(ctx); }
  if (ctx.state !== 'running') ctx.resume();
  return ready;
}
function stop() { if (!voice) return; const { end, gain } = voice; gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(end, 150); voice = undefined; }
function quiet() { clip?.stop(); clip = undefined; }
async function sound() {
  const mine = ++ticket;
  await wake();
  if (mine !== ticket) return;
  quiet(); stop();
  const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
  const made = await play(ctx, car, gain);
  if (mine !== ticket) { made.end(); return; }
  voice = { ...made, gain }; gain.gain.setTargetAtTime(levelOf(), ctx.currentTime + 0.03, 0.03);
  $('note').textContent = `${CARS[car].name}, ${kind === 'fresh' ? PLACES[place][0].toLowerCase() : NAMES[kind][0].toLowerCase()}`;
}
const problem = e => { console.error(e); $('note').textContent = 'The sound could not start here'; };
const start = () => sound().catch(problem);
function buttons(box, all, label, pick, now) {
  const draw = () => [...box.children].forEach(b => b.setAttribute('aria-pressed', b.value === now()));
  for (const id of Object.keys(all)) { const b = document.createElement('button'), s = document.createElement('small'), [name, more] = label(id); b.value = id; s.textContent = more; b.append(name, s); b.onclick = () => { pick(id); draw(); start(); }; box.append(b); }
  draw();
}
buttons($('cars'), CARS, id => [CARS[id].name, CARS[id].what], id => { car = id; revs.engine = engineFor(id); rpm = CARS[id].idle; drive = undefined; }, () => car);
const where = () => { for (const b of $('places').children) b.disabled = kind !== 'fresh'; };
buttons($('kinds'), NAMES, id => NAMES[id], id => { kind = id; where(); }, () => kind);
buttons($('places'), PLACES, id => PLACES[id], id => { place = id; }, () => place);

const pedal = $('gas'), press = on => e => { e.preventDefault(); if (on === gas) return; gas = on; pedal.classList.toggle('down', on); if (on) { drive = undefined; if (!voice) start(); } };
pedal.addEventListener('pointerdown', e => { pedal.setPointerCapture(e.pointerId); press(true)(e); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pedal.addEventListener(type, press(false));
pedal.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && (e.target === pedal || e.target === document.body)) press(true)(e); });
addEventListener('keyup', e => { if (e.code === 'Space' && gas) press(false)(e); });
addEventListener('blur', () => { gas = false; pedal.classList.remove('down'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { quiet(); stop(); ctx?.suspend(); $('note').textContent = 'Tap a sound to start'; } });

$('tour').onclick = async () => { try { if (!voice) await sound(); quiet(); drive = { ...tour(engineFor(car)), t: 0 }; } catch (e) { problem(e); } };
$('real').onclick = async () => {
  try {
    const mine = ++ticket;
    await wake(); const b = await ctx.decodeAudioData(await (await fetch('./real-mustang.mp3')).arrayBuffer());
    if (mine !== ticket) return;
    quiet(); stop(); drive = undefined;
    clip = ctx.createBufferSource(); clip.buffer = b; clip.connect(ctx.destination); clip.start(); $('note').textContent = 'Real Mustang GT';
    clip.onended = () => { if ($('note').textContent === 'Real Mustang GT') $('note').textContent = 'Tap a sound to start'; };
  } catch (e) { problem(e); }
};
$('cost').onclick = async () => {
  if (busy) return; busy = true; $('result').textContent = 'Measuring ...';
  try {
    await wake(); quiet(); stop(); ticket++; drive = undefined;
    const say = [], was = [kind, place];
    for (const [k, w, name] of [['fresh', 'out', 'Outside'], ['fresh', 'cabin', 'Cabin'], ['game', 'out', 'Game today']]) {
      const seconds = 6, c = new OfflineAudioContext(2, seconds * ctx.sampleRate, ctx.sampleRate), r = createRevs(); r.engine = engineFor(car); await load(c);
      [kind, place] = [k, w]; const voice = await play(c, car, c.destination).finally(() => { [kind, place] = was; });
      run(r, { ...tour(engineFor(car)), seconds }, voice, CARS[car].red);
      const t = performance.now(); await c.startRendering(); say.push(`${name} ${((performance.now() - t) / seconds / 10).toFixed(0)}%`);
    }
    $('result').textContent = `${CARS[car].name}, share of one processor core: ${say.join(', ')}. The game's picture runs beside it.`;
  } catch (e) { console.error(e); $('result').textContent = 'That could not be measured here.'; }
  $('note').textContent = 'Tap a sound to start'; busy = false;
};

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0), { idle, red } = CARS[car]; last = now;
  let on = gas ? 1 : 0;
  if (drive) { drive.t += dt; if (drive.t > drive.seconds) drive = undefined; else [rpm, on] = drive.at(drive.t); }
  if (!drive) { const x = (rpm - idle) / (red - idle); rpm = Math.min(red * 1.01, Math.max(idle, rpm + (on ? (red - idle) / 1.3 * (0.7 + 0.5 * x) : -(red - idle) / 1.9 * (0.5 + x)) * dt)); }
  if (dt) { revs.turn(dt, rpm, on, true); const cut = on > 0.5 && rpm > red * 0.98 && revs.load < before; before = revs.load; voice?.at(ctx.currentTime, revs, on, cut, rpm); }
  $('rpm').textContent = `${Math.round(revs.rpm / 50) * 50} rpm`; $('bar').style.transform = `scaleX(${Math.min(1, revs.rpm / red)})`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.test = { get state() { return { ctx: ctx?.state, voice: !!voice, rpm: revs.rpm, note: $('note').textContent }; }, get voice() { return voice; }, get ctx() { return ctx; } };
