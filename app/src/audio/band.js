// The instruments of the built-in music: the live game's, made of oscillators and noise. melody.js says what they play.
import { hertz } from './melody.js';

/** out: where the music goes. noise: a buffer of noise. */
export function createBand(ctx, out) {
  const comp = ctx.createDynamicsCompressor(), bus = ctx.createGain(), echo = ctx.createDelay(1), again = ctx.createGain(), wet = ctx.createGain(), N = 32, re = new Float32Array(N), im = new Float32Array(N);
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  bus.gain.value = 0.9;
  again.gain.value = 0.28;
  wet.gain.value = 0.22;
  bus.connect(comp).connect(out);
  echo.connect(again).connect(echo);
  echo.connect(wet).connect(bus);
  for (let k = 1; k < N; k++) re[k] = 2 * Math.sin(Math.PI * k * 0.25) / (Math.PI * k);
  const pulse = ctx.createPeriodicWave(re, im), hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  hiss.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });

  const filter = (type, hz, t) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(hz, t); return f; };
  function wave(type, f, t, end, detune = 0) {
    const o = ctx.createOscillator();
    if (type === 'pulse') o.setPeriodicWave(pulse); else o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = detune;
    o.start(t);
    o.stop(end);
    return o;
  }
  function vibrato(osc, hz, depth, after, t, end) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(depth, t + after);
    wave('sine', hz, t, end).connect(g).connect(osc.frequency);
  }
  function envelope(g, t, dur, vol, { a, sus, dec = 0.1, r = 0.05 }) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setTargetAtTime(vol * sus, t + a, dec);
    g.gain.setTargetAtTime(0.0001, t + dur, r / 3);
  }
  const drop = (g, t, from, secs) => { g.gain.setValueAtTime(from, t); g.gain.exponentialRampToValueAtTime(0.0001, t + secs); };
  const send = (g, o) => { g.connect(bus); if (o.echo) g.connect(echo); };

  const band = {
    tone(t, f, dur, type, vol, o = {}) {
      const g = ctx.createGain(), end = t + dur + (o.r || 0.05) + 0.05, osc = wave(type, f, t, end, o.det);
      if (o.vib && dur > 0.25) vibrato(osc, 6, f * 0.006, 0.22, t, end);
      if (o.lp) {
        const fl = filter('lowpass', o.lp * (o.lpEnv || 1), t);
        fl.Q.value = o.q || 1;
        if (o.lpEnv) fl.frequency.exponentialRampToValueAtTime(o.lp, t + 0.12);
        osc.connect(fl).connect(g);
      } else osc.connect(g);
      envelope(g, t, dur, vol, { a: 0.004, sus: 0.7, dec: 0.08, ...o });
      send(g, o);
    },
    /** Three saws, a little out of tune, through one filter: the eurobeat lead and brass. */
    super(t, f, dur, vol, o = {}) {
      const g = ctx.createGain(), lp = o.lp || 4200, fl = filter('lowpass', lp * (o.lpEnv || 1), t), end = t + dur + (o.r || 0.05) + 0.05;
      fl.Q.value = 0.8;
      if (o.lpEnv) fl.frequency.exponentialRampToValueAtTime(lp, t + (o.lpT || 0.12));
      fl.connect(g);
      for (const d of o.dets || [-14, 0, 14]) {
        const osc = wave('sawtooth', f, t, end, d);
        if (o.vib && dur > 0.3) vibrato(osc, 5.5, f * 0.007, 0.25, t, end);
        osc.connect(fl);
      }
      envelope(g, t, dur, vol, { a: 0.005, sus: 0.75, ...o });
      send(g, o);
    },
    noise(t, dur, vol, hz, band_) {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = hiss;
      drop(g, t, vol, dur);
      s.connect(filter(band_ ? 'bandpass' : 'highpass', hz, t)).connect(g).connect(bus);
      s.start(t, Math.random());
      s.stop(t + dur + 0.02);
    },
    drum(t, type, from, to, fall, vol, secs) {
      const g = ctx.createGain(), o = wave(type, from, t, t + secs + 0.02);
      o.frequency.exponentialRampToValueAtTime(to, t + fall);
      drop(g, t, vol, secs);
      o.connect(g).connect(bus);
    },
    kick(t) { band.drum(t, 'sine', 150, 42, 0.12, 0.9, 0.28); },
    snare(t, v = 1) { band.noise(t, 0.16, 0.35 * v, 1500, true); band.drum(t, 'triangle', 200, 140, 0.08, 0.25 * v, 0.1); },
    clap(t) { for (const [k, d] of [0, 0.011, 0.022].entries()) band.noise(t + d, k === 2 ? 0.14 : 0.02, 0.22, 1200, true); },
    riser(t, dur) {
      const s = ctx.createBufferSource(), f = filter('bandpass', 400, t), g = ctx.createGain();
      Object.assign(s, { buffer: hiss, loop: true });
      f.Q.value = 2;
      f.frequency.exponentialRampToValueAtTime(9000, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
      s.connect(f).connect(g).connect(bus);
      s.start(t);
      s.stop(t + dur + 0.1);
    },
    /** At the start of a part. */
    hit(t, root, ch) {
      band.super(t, hertz(root - 12 + ch[0]), 0.35, 0.09, { lp: 2600, lpEnv: 2, r: 0.25, sus: 0.3, dec: 0.08 });
      band.super(t, hertz(root + ch[2] - 12), 0.35, 0.06, { lp: 2600, r: 0.25, sus: 0.3, dec: 0.08 });
      band.noise(t, 0.5, 0.18, 2500);
    },
  };
  return band;
}
