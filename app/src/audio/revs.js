// How the engine turns: revs, load, limiter, turbo, and how loud every loop is. The live game's engStep, updateAudio and engMix, without a speaker.
import { clamp } from '../physics/util.js';

const KEEP_UP = 30; // per second: how closely the sound follows true revs. Smooths the steps of the limiter and the shifts

/**
 * burst(freq, q, secs, gain, delay): a short noise. clip(name, gain, rate, delay): plays a sound the car brought; false if it has none.
 * has(name): did the car bring this sound?
 */
export function createRevs({ random = Math.random, burst = () => {}, clip = () => false, has = () => false } = {}) {
  let engine, rpm = 800, load = 0, boost = 0, lastGear = 1, cut = false, cutLeft = 0, gasBefore = 0, popLeft = 0;

  function pops(n, spread, k = engine.settings.pops) {
    if (k <= 0) return;
    for (let i = 0; i < n; i++) {
      const at = random() * spread;
      if (has('pop')) { if (at < 0.02 || random() < 0.5) clip('pop', (0.4 + random() * 0.6) * k, 0.85 + random() * 0.3, at); } else burst(500 + random() * 1300, 1.2, 0.03 + random() * 0.05, (0.25 + random() * 0.5) * k, at);
    }
  }
  function limiterHit() {
    const { lim, pops: k } = engine.settings;
    if (clip('limiter', 0.9)) return;
    if (lim === 'hard') { burst(170 + random() * 60, 1.6, 0.07, 0.6, 0); burst(900, 0.9, 0.025, 0.25, 0.005); } else if (lim === 'pops') pops(1 + Math.floor(random() * 2), 0.03, Math.max(0.6, k));
  }

  return {
    /** engine: from engineOf(). A new one starts at idle. */
    set engine(e) { engine = e; rpm = e.idle; load = boost = 0; },
    get engine() { return engine; },
    get rpm() { return rpm; },
    get load() { return load; },
    get boost() { return boost; },
    /** The gas that the engine gets, and whether its limiter holds the sparks back right now. */
    get gas() { return gasBefore; },
    get cut() { return cut; },
    /** Revs as a share of the redline, for the dial. */
    get share() { return engine ? rpm / engine.red : 0; },
    start() { rpm = engine.idle; lastGear = 1; popLeft = 0; },
    quiet() { popLeft = 0; },

    /** The engine follows `want` revs at this much gas. known: these are the engine's true revs, so the sound keeps up with them; a guess is approached at a set rate. */
    turn(dt, want, gas, known = false) {
      const { idle, red, settings: { lim, ind, indVol } } = engine, soft = lim === 'soft', turbo = ind === 'turbo';
      rpm = clamp(rpm + (known ? (want - rpm) * (1 - Math.exp(-KEEP_UP * dt)) : clamp(want - rpm, -red * 0.75 * dt, (2500 + 9500 * gas) * dt)), idle * 0.7, red * 1.01);
      let push = gas;
      if (gas > 0.5 && rpm >= red * 0.985) {
        cutLeft -= dt;
        if (cutLeft <= 0) { cut = !cut; cutLeft = soft ? (cut ? 0.03 : 0.09) : (cut ? 0.045 : 0.065); if (cut) limiterHit(); }
        if (cut) { push = soft ? 0.45 : 0; rpm -= red * (soft ? 0.008 : 0.03); }
      } else cut = false;
      load += (push - load) * Math.min(1, dt * (push > load ? 14 : 9));
      if (gasBefore > 0.6 && gas < 0.2 && rpm > red * 0.5) { // off the gas: crackles, and the turbo lets go
        pops(3 + Math.floor(random() * 5), 0.7);
        if (turbo && boost > 0.4 && !clip('bov', boost)) burst(2600, 0.8, 0.35, 0.35 * boost * indVol, 0);
        popLeft = 0.9;
      }
      if (popLeft > 0) { popLeft -= dt; if (gas < 0.2 && random() < dt * 9) pops(1, 0.05); }
      gasBefore = gas;
      boost = turbo ? boost + (gas * clamp(rpm / red * 1.4, 0, 1) - boost) * Math.min(1, dt * (gas > 0.3 ? 1.6 : 5)) : 0;
    },

    /** A higher gear than before is heard. */
    shifted(c) {
      if (c.gear > lastGear && c.gear > 1 && c.cd <= 0 && !clip('shift', 0.8) && engine.settings.ind === 'turbo' && boost > 0.5) burst(2400, 1, 0.12, 0.12, 0);
      lastGear = c.gear;
    },

    /** One step of a run. c: sim.state. clutch: the gas pedal while the clutch is in, else undefined. */
    step(dt, c, maxSpeed, clutch) {
      const { idle, red } = engine, free = clutch !== undefined, sp = free ? 0 : c.sp, slip = free ? 0 : c.slip, gas = clutch ?? c.gas ?? 0, floating = idle + (red - idle) * gas;
      const vf = c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a), sf = clamp(Math.abs(vf) / maxSpeed, 0, 1.2);
      let want;
      if (c.crawl) { this.turn(dt, Math.max(idle, red * Math.min(c.v4px, 1.01)), gas); lastGear = c.gear; return; } // the engine of crawler.js: its converter slips, so it revs while the truck stands
      if (c.revs != null && c.cd <= 0) { this.shifted(c); this.turn(dt, Math.max(idle, red * Math.min(c.revs, 1.01)), gas, true); return; } // physics/clutch.js knows them: no guessing, so the limiter is heard only when the engine is on it
      if (c.gear === 0) want = idle + (red * 0.6 - idle) * clamp(Math.abs(vf) / (maxSpeed * 0.3), 0, 1);
      else if (c.v4p && c.v4px != null) want = Math.max(idle * 1.1, red * Math.min(c.v4px, 1.01));
      else { const low = c.gear === 1 ? idle * 1.1 : red * 0.56; want = low + (red * 0.97 - low) * clamp(sf * 5 - (c.gear - 1), 0, 1); }
      if (c.tg != null && sp > 30) { // wheelspin goes to the limiter, and grip drops the revs at once
        if (c.tg === 0 && gas > 0.1 && c.wr > vf) want += (red - want) * clamp((c.wr - vf) / 60, 0, 1) * gas;
        if (c.snapT > 0 && rpm > want) rpm += (want - rpm) * Math.min(1, dt * 9);
      } else if (gas > 0.1 && sp > 30 && (slip > 12 || c.hand)) want = Math.max(want, want + (red * 0.94 - want) * clamp((slip - 8) / 35, 0.25, 1) * gas);
      if (sp < 25 || c.cd > 0) want = gas > 0.05 ? floating : idle;
      this.shifted(c);
      this.turn(dt, want, gas);
    },

    /** Loudness and pitch of everything now: { on, off: [[gain, rate] per loop], tone, bus, whine: { hz, gain }, turbo: { hz, gain } }. nitro: nitrous is on. */
    mix(nitro) {
      const { red, settings: { ind, indVol }, offQuiet } = engine, share = clamp(rpm / red, 0, 1.1);
      const group = (points, gain) => { // the two loops around these revs, blended at equal power
        let i = 0;
        while (i < points.length - 1 && points[i + 1] <= rpm) i++;
        const j = Math.min(points.length - 1, i + 1), x = j !== i && rpm > points[i] ? clamp((rpm - points[i]) / (points[j] - points[i]), 0, 1) * Math.PI / 2 : 0, one = rpm <= points[0];
        return points.map((p, k) => [(k === i ? Math.cos(x) : k === j && !one ? Math.sin(x) : 0) * gain, clamp(rpm / p, 0.25, 4)]);
      };
      return {
        on: group(engine.on, Math.sin(load * Math.PI / 2)), off: group(engine.off, Math.cos(load * Math.PI / 2) * (offQuiet ? 0.55 : 1)),
        tone: offQuiet ? 1200 + load * 6000 : 2200 + load * 5000 + share * 3000, bus: (0.55 + 0.45 * load) * 0.45,
        whine: { hz: rpm * 0.165, gain: ind === 'sc' ? (0.05 + 0.95 * load) * share * share * (nitro ? 1.5 : 1) * 0.05 * indVol : 0 },
        turbo: { hz: 1800 + boost * 4200, gain: ind === 'turbo' ? boost * boost * 0.022 * indVol * (nitro ? 1.4 : 1) : 0 },
      };
    },
  };
}

/** How loud the tyres are, 0 to 0.22. */
export const squeal = c => Math.max(
  c.on && (c.slip > 10 || c.hand) && c.sp > 70 ? clamp((c.slip - 8) / 40, 0.15, 1) * 0.22 : 0,
  c.on && c.aids && !c.air ? clamp((Math.max(c.s46f, c.s46r) - 1.25) / 4, 0, 1) * clamp(Math.max(c.sp, c.wr || 0) / 70, 0, 1) * 0.2 : 0, // spinning and locked wheels outside Drift
  c.on && c.aids && !c.air ? Math.abs(c.w46?.far || 0) * 0.8 : 0, // front wheels turned past their grip, up to 0.08
);

/** The garage's engine test, seconds after it starts: { want, gas }, or undefined when it is over. */
export function revTest(t, { idle, red }) {
  if (t >= 5) return undefined;
  if (t >= 0.6 && t < 2.3) return { want: red * 1.01, gas: 1 };
  return t >= 2.9 && t < 3.5 ? { want: red * 0.75, gas: 0.8 } : { want: idle, gas: 0 };
}

/** How excited the crowd is, 0 to 1. The people jump by it too. */
export function createCrowd() {
  let mood = 0, shock = 0;
  return {
    get mood() { return mood; },
    hit() { shock = 1; }, // for a second
    step(dt, c) {
      const want = Math.max(c.drifting ? clamp(Math.abs(c.slip || 0) / 40, 0, 1) * clamp(c.sp / 260, 0, 1) : 0, c.boosting ? 0.3 : 0);
      mood += (want - mood) * Math.min(1, (want > mood ? 2.5 : 0.8) * dt);
      if (shock > 0) { shock -= dt; mood = Math.max(mood, 0.7); }
    },
    /** places: [[x, y]] of the crowds on this track. */
    volume(c, places) {
      const near = places.reduce((most, [x, y]) => Math.max(most, 1 - clamp((Math.hypot(x - c.x, y - c.y) - 150) / 1100, 0, 1)), 0);
      return near * (0.025 + 0.22 * mood);
    },
  };
}
