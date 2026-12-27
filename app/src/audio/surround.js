// Plays what cabin.js works out: the way of the sounds outside through the body to the driver's ear, and the noises that only the driver hears. Made of the noise that sound.js has anyway.
import { cabinOf } from './cabin.js';

const OPEN = 2.5; // an engine is heard this much louder in the open car
const AT_ONE = { wind: 0.42, roll: 0.81, stones: 1.3, soft: 0.27 }; // gains that make each noise as loud as the simulated engine at full gas in the seat, 0.033 A-weighted
const NEAR = 2; // the squealing tyres are closer to the driver than to the camera behind the car

/** Two seconds of chips against a floor pan: short clicks at random, most of them small. */
function chips(ctx) {
  const rate = ctx.sampleRate, b = ctx.createBuffer(1, rate * 2, rate), d = b.getChannelData(0);
  for (let n = 0; n < 420; n++) {
    const at = Math.floor(Math.random() * d.length), size = 0.12 / (0.12 + Math.random()), fades = rate * (0.0006 + 0.003 * size);
    for (let i = 0; i < fades * 5; i++) d[(at + i) % d.length] += (Math.random() * 2 - 1) * size * Math.exp(-i / fades);
  }
  return b;
}

/** noise: a buffer of white noise. out: where a run is heard. Returns { air: the way in for sounds from outside, tyres: the same for their squeal, seat(id), drive(noises, volume), state }. */
export function createSurround(ctx, noise, out) {
  const gain = (value, to) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; };
  const filter = (type, hz, Q, to) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = Q; f.connect(to); return f; };
  const play = (buffer, to, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(0, Math.random()); return s; };
  const wall = filter('highshelf', 1000, 0, out), near = gain(1, wall);
  const wind = gain(0, out), roll = gain(0, out), stones = gain(0, out), soft = gain(0, out), wave = gain(1, soft), hiss = filter('bandpass', 500, 0.6, wave);
  play(noise, filter('lowpass', 900, -4, filter('highpass', 60, 0, wind)));
  play(noise, filter('lowpass', 330, 2, filter('highpass', 40, 0, roll)), 0.93); // another pace, or it would be the wind once more
  play(noise, hiss, 0.87);
  const grit = play(chips(ctx), filter('bandpass', 700, 0.5, filter('lowpass', 2000, 0, stones)));
  for (const [hz, much] of [[2.3, 0.22], [3.7, 0.16]]) { const o = ctx.createOscillator(); o.frequency.value = hz; o.connect(gain(much, wave.gain)); o.start(); } // it comes and goes a little
  const glide = (param, value, secs = 0.08) => param.setTargetAtTime(value, ctx.currentTime, secs), all = { wind, roll, stones, soft };
  let inside = false, open = 1, now;
  return {
    air: wall, tyres: near,
    /** For the browser checks. */
    get state() { return now; },
    /** id: the car whose driver listens, or undefined from outside. */
    seat(id) {
      if (id === inside) return;
      inside = id;
      const cabin = id === undefined ? undefined : cabinOf(id);
      open = cabin?.open ? OPEN : 1;
      glide(wall.gain, cabin ? -cabin.wall : 0, 0.03);
      glide(near.gain, cabin ? NEAR : 1, 0.03);
      if (cabin) return;
      now = undefined;
      for (const g of Object.values(all)) glide(g.gain, 0, 0.03);
    },
    /** noises: from cabinNoise(). */
    drive(noises, volume) {
      now = noises;
      for (const [name, g] of Object.entries(all)) glide(g.gain, noises[name] * AT_ONE[name] * open * volume);
      glide(hiss.frequency, noises.hz, 0.15);
      glide(grit.playbackRate, noises.pace, 0.15);
    },
  };
}
