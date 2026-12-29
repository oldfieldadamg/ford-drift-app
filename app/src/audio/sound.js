// The speaker: engine, tyres, hits and crowd. What they should sound like is worked out in revs.js; this file only plays it.
// The engine is a simulation (simulate.js) or v4.8's loops: for players' own cars, by the setting `motor`, and on devices that cannot keep up.
import { SOILS } from '../physics/soil.js';
import { createAwake } from './awake.js';
import { cabinNoise } from './cabin.js';
import { ENGINES, engineOf, readSound, rpmPoints } from './engines.js';
import { engineLoop, seamless } from './loops.js';
import { createCrowd, createRevs, revTest, squeal } from './revs.js';
import { createShifts, simulated } from './simulated.js';
import { createSurround } from './surround.js';

const pause = () => new Promise(done => setTimeout(done));
const decode64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer;

/** opts(): save.opts. onSlow(): the simulated engine was too much for this device, and the loops take over. A browser only plays sound after a tap or a key, so nothing exists before unlock(). */
export function createSound(opts, page = window, onSlow = () => {}) {
  const clips = {}, crowd = createCrowd(), shifting = createShifts();
  const revs = createRevs({ burst, clip, has: name => !!clips[name] });
  const synths = new Map(); // finished loops of the built-in engines
  let ctx, master, run, noise, node, around, voices, motor, wanted, own, places = [], test, open = false, starter = false, level, car, spark = false, pedal = 0, tooSlow = false, falls = 0, hung;

  function build() {
    const Context = page.AudioContext || page.webkitAudioContext;
    if (!Context) return;
    ctx = new Context();
    const gain = (value, to) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; };
    const filter = (type, hz, Q, to) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = Q; f.connect(to); return f; };
    const wave = (type, hz, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(to); o.start(); return o; };
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
    const hiss = to => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(); };
    master = gain(0, ctx.destination);
    run = gain(open ? 1 : 0, master); // everything that belongs to a run: silent while it waits
    around = createSurround(ctx, noise, run);
    const { air } = around; // what sounds outside is dulled on its way into the car; the simulated engine has a cabin of its own
    const bus = gain(0, air), tone = filter('lowpass', 4000, 0.5, bus), skid = gain(0, around.tyres), whine = gain(0, bus), whineFilter = filter('bandpass', 300, 6, whine), turbo = gain(0, bus);
    hiss(filter('bandpass', 1700, 2.5, skid));
    const people = gain(0, air), murmur = filter('bandpass', 900, 0.6, filter('lowpass', 2600, 1, people));
    hiss(murmur);
    wave('sine', 0.35, gain(180, murmur.frequency));
    node = { motor: gain(volume('eng', 1), run), bus, tone, skid, whine, whineFilter, turbo, people, whineWave: wave('sawtooth', 100, whineFilter), turboWave: wave('sine', 1800, turbo) };
    if (opts().motor !== 'loops') import('./simulate.js').then(m => m.prepare(ctx)).catch(() => {}); // early, so that it is there when the first run starts
    if (wanted) voice(wanted);
  }

  const awake = createAwake({ context: () => ctx, hidden: () => page.document.hidden, renew });
  /** A new AudioContext in place of one that does not come back. sounds.js joins the music to it. */
  function renew() {
    const old = ctx;
    mute();
    level = undefined;
    build();
    old.close().catch(() => {});
  }
  const buffer = channels => { const b = ctx.createBuffer(channels.length, channels[0].length, ctx.sampleRate); channels.forEach((c, i) => b.getChannelData(i).set(c)); return b; };
  /** The loops of a built-in engine, one at a time so that no frame waits for all of them. */
  function synth(preset) {
    if (!synths.has(preset)) synths.set(preset, (async () => {
      const E = ENGINES[preset], out = { on: [], off: [] };
      for (const rpm of rpmPoints(E)) for (const [side, load] of [['on', 1], ['off', 0]]) { out[side].push(buffer(engineLoop(E, rpm, load, ctx.sampleRate))); await pause(); }
      return out;
    })());
    return synths.get(preset);
  }
  async function recordings(files) {
    const all = [];
    for (const f of files) try {
      const b = await ctx.decodeAudioData(decode64(f.b64));
      all.push({ ...f, loop: buffer(seamless(Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)), b.sampleRate)) });
    } catch (e) { console.info(`This recording of an engine could not be read: ${f.name}`, e); }
    if (!all.length) return undefined;
    all.sort((a, b) => a.rpm - b.rpm);
    const side = load => all.filter(f => f.load === load).map(f => f.loop), on = side(1), off = side(0);
    return { files: all, on: on.length ? on : off, off: off.length ? off : on };
  }
  /** Gives the engine its voices: every loop runs all the time, and mix() says which are heard. */
  async function voice(want) {
    const { sound } = want;
    if (want.sim) {
      const broken = e => { console.info('The engine simulation does not run here', e); if (want === wanted) loopsInstead(); };
      try {
        const { simulate } = await import('./simulate.js'), made = await simulate(ctx, hung ? { ...want.sim, exhaust: hung } : want.sim, node.motor, { onSlow() { loopsInstead(); onSlow(); }, onEnd: broken });
        if (want !== wanted) { made.end(); return; }
        mute();
        motor = made;
        motor.on = open;
      } catch (e) { broken(e); }
      return;
    }
    let loops = sound.type === 'samples' ? own?.key === want.key ? own : await recordings(sound.files) : await synth(sound.preset);
    if (sound.type === 'samples' && loops) own = { ...loops, key: want.key }; // only the last one: they can be large
    const found = {};
    for (const [name, f] of Object.entries(sound.fx || {})) try { found[name] = await ctx.decodeAudioData(decode64(f.b64)); } catch (e) { console.info(`This sound could not be read: ${f.name}`, e); }
    if (want !== wanted) return;
    if (!loops) { want.sound = { ...sound, type: 'synth', preset: 'v8sc' }; loops = await synth('v8sc'); if (want !== wanted) return; }
    mute();
    for (const k of Object.keys(clips)) delete clips[k];
    Object.assign(clips, found);
    revs.engine = engineOf(want.sound.type === 'samples' ? { ...want.sound, files: loops.files } : want.sound); // files: only those that could be read
    const make = b => {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      Object.assign(s, { buffer: b, loop: true });
      g.gain.value = 0;
      s.connect(g).connect(node.tone);
      s.start(0, Math.random() * b.duration * 0.9);
      return { s, g };
    };
    voices = { on: loops.on.map(make), off: loops.off.map(make) };
  }
  function mute() {
    for (const { s, g } of [...(voices?.on || []), ...(voices?.off || [])]) { s.stop(); s.disconnect(); g.disconnect(); }
    voices = undefined;
    motor?.end();
    motor = undefined;
  }
  /** Until the next run, and after the second time for the rest of this visit or until the player picks the simulation again. */
  function loopsInstead() { tooSlow = true; falls++; pick(); }

  const loud = () => ctx?.state === 'running' && open;
  function burst(freq, q, secs, amount, delay = 0) { // a short noise: hits, pops, the limiter
    if (!loud()) return;
    const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0001, amount * volume('eng', 1)), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
    s.connect(f).connect(g).connect(around.air);
    s.start(t, Math.random() * 1.5);
    s.stop(t + secs + 0.05);
  }
  function clip(name, amount = 1, rate = 1, delay = 0) {
    if (!clips[name]) return false;
    if (!loud()) return true;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = clips[name];
    s.playbackRate.value = rate;
    g.gain.value = amount * volume('eng', 1) * 0.8;
    s.connect(g).connect(around.air);
    s.start(ctx.currentTime + delay);
    return true;
  }
  const volume = (key, or) => { const v = opts()[key]; return Number.isFinite(+v) && v != null ? Math.max(0, +v) : or; };
  const glide = (param, value, secs = 0.05) => param.setTargetAtTime(value, ctx.currentTime, secs);

  function mix(nitro, seat = false) {
    if (motor) {
      motor.drive(revs.rpm, pedal, spark || revs.cut, seat);
      glide(node.motor.gain, volume('eng', 1));
      spark = false;
    }
    if (!voices) return;
    const m = revs.mix(nitro);
    for (const side of ['on', 'off']) voices[side].forEach(({ s, g }, i) => { const [gain, rate] = m[side][i]; glide(g.gain, gain, 0.025); glide(s.playbackRate, rate, 0.025); });
    glide(node.tone.frequency, m.tone);
    glide(node.bus.gain, m.bus * volume('eng', 1));
    glide(node.whineWave.frequency, m.whine.hz, 0.02);
    glide(node.whineFilter.frequency, m.whine.hz * 2, 0.02);
    glide(node.whine.gain, m.whine.gain, 0.03);
    glide(node.turboWave.frequency, m.turbo.hz);
    glide(node.turbo.gain, m.turbo.gain);
  }
  /** Opens or shuts everything that belongs to a run. */
  function gate(on) {
    if (on === open) return;
    open = on;
    if (!on) revs.quiet();
    if (motor) motor.on = on;
    if (ctx) glide(run.gain, on ? 1 : 0, 0.015);
  }

  /** Finds the sound of the car in use. */
  function pick() {
    const sound = readSound(car?.pkg?.sound), sim = opts().motor === 'loops' || tooSlow ? undefined : simulated(car?.id, sound);
    const key = sim ? `simulated ${car.id}` : sound.type === 'samples' ? `${car.id} ${sound.files.map(f => `${f.rpm}/${f.load}/${f.b64.length}`)}` : `${sound.preset} ${JSON.stringify([sound.ind, sound.indVol, sound.pops, sound.lim])} ${Object.values(sound.fx || {}).map(f => f.b64.length)}`;
    if (wanted?.key === key) return;
    mute();
    for (const k of Object.keys(clips)) delete clips[k];
    wanted = { key, sound, sim };
    const engine = engineOf(sound);
    // Turbo, supercharger, crackles and limiter are in the simulation already.
    revs.engine = sim ? { ...engine, idle: sim.idle, red: sim.red, settings: { ...engine.settings, ind: 'na', pops: 0, lim: sound.lim === 'soft' ? 'soft' : 'sparks' } } : engine;
    if (ctx) voice(wanted).catch(e => console.error(e));
  }

  revs.engine = engineOf(readSound(null));
  return {
    revs, burst,
    get ctx() { return ctx; },
    get master() { return master; },
    /** What is heard now, for the browser checks. */
    get state() { return { context: ctx?.state, open, engine: wanted?.key, voices: voices ? voices.on.length + voices.off.length : 0, motor: !!motor, share: motor?.share, seat: motor?.inside, around: around?.state, ready: !!(voices || motor), volume: ctx ? master.gain.value : 0, crowds: places.length }; },
    /** From a tap or a key. Phones also stop the sound for a call; the next tap brings it back. */
    unlock() {
      try {
        if (!ctx) build();
        awake.tap();
      } catch (e) { console.info('No sound', e); }
    },
    /** The page is seen no longer, or again. */
    hide(hidden) { if (hidden) awake.hide(); else awake.show(); },
    /** All the time while the page is seen. */
    tick() { this.level(); awake.tick(); },
    /** Volume and mute, whenever they may have changed. */
    level() { const v = opts().mute ? 0 : Math.min(1, volume('vol', 0.6)); if (ctx && v !== level) { level = v; glide(master.gain, v, 0.02); } },
    /** The setting of the engine sound was changed. */
    changed() { tooSlow = false; falls = 0; if (car) pick(); },
    /** next: { id, pkg } of the sim. start: a run begins, so the starter turns too. */
    use(next, start = false) {
      test = undefined;
      starter = start;
      car = next;
      if (falls < 2) tooSlow = false;
      pick();
      revs.start();
    },
    /** Hangs other exhaust parts on the simulated engine, now and for the next cars: for the exhaust bench. */
    exhaust(parts) { hung = parts; motor?.exhaust(parts ?? wanted.sim.exhaust); },
    /** places: [[x, y]] where people stand on this track. */
    set crowds(list) { places = list || []; },
    hit(impact) { if (impact >= 70) crowd.hit(); },
    get mood() { return crowd.mood; },
    /** One step of a run. sim: from createSim(). */
    step(dt, sim) {
      const { state } = sim;
      revs.step(dt, state, sim.params.maxSpeed, sim.clutch);
      const s = shifting(dt, state, revs.gas);
      pedal = s.gas;
      if (s.cut) spark = true; // kept until the next picture, which may be some steps later
      crowd.step(dt, state);
    },
    /** Once per picture of a run. seat: seen from the driver's seat, so heard from there too. */
    frame(state, seat = false) {
      gate(true);
      if (!ctx) return;
      if (starter && (voices || motor)) { starter = false; clip('start'); }
      mix(state.boosting, seat);
      const { id } = state.car || {}, tyres = volume('skid', 1);
      around.seat(seat ? id ?? '' : undefined);
      if (seat) around.drive(cabinNoise(state, id, SOILS, revs.share, pedal), tyres);
      glide(node.skid.gain, squeal(state) * tyres);
      glide(node.people.gain, opts().ambience === false ? 0 : crowd.volume(state, places), 0.25);
    },
    /** While there is no run on the road. The engine test goes on. */
    rest(dt) {
      if (!test) { gate(false); return; }
      if (!ctx || !(voices || motor)) return;
      around.seat(undefined);
      if (test.t === 0) { revs.start(); gate(true); clip('start'); glide(node.skid.gain, 0); glide(node.people.gain, 0); }
      const now = revTest(test.t += dt, revs.engine);
      if (!now) { test = undefined; return; }
      revs.turn(dt, now.want, now.gas);
      pedal = now.gas;
      mix(false);
    },
    /** The garage's engine test: idle, full gas, lift, a blip. */
    preview(car) { this.use(car); test = { t: 0 }; },
  };
}
