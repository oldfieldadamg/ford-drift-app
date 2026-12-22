// The built-in eurobeat as a list of notes: who plays what, when. No browser here.
// Melody tokens in songs.json: scale degree (0 = key root, 7 = octave, '#' = raised) : length in sixteenths, 'r' = rest.
import data from '../../data/songs.json' with { type: 'json' };

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const semitones = (degree, sharp) => MINOR[((degree % 7) + 7) % 7] + 12 * Math.floor(degree / 7) + (sharp ? 1 : 0);
export const hertz = midi => 440 * 2 ** ((midi - 69) / 12);

function notes(text) {
  const out = [];
  let t = 0;
  for (const token of text.replaceAll('|', ' ').trim().split(/\s+/)) {
    const [, degree, sharp, length] = token.match(/^(r|-?\d+)(#?):(\d+)$/);
    if (degree !== 'r') out.push({ t, len: +length, s: semitones(+degree, sharp) });
    t += +length;
  }
  return out;
}
function chord(name) { // '4M': the fourth degree as a major chord
  const root = parseInt(name, 10), a = semitones(root), b = semitones(root + 2);
  return [a, name.includes('M') && b - a === 3 ? b + 1 : b, semitones(root + 4)];
}

export const SONGS = data.songs.map(s => ({ ...s, ...Object.fromEntries(['riff', 'verse', 'pre', 'chorus'].map(p => [p, { chords: s[p].chords.map(chord), notes: notes(s[p].melody) }])) }));
const ORDER = data.order;

export const songStart = (song = 0) => ({ song, part: 0, round: 0, step: 0 });
/** Seconds of one sixteenth. */
export const sixteenth = at => 60 / SONGS[at.song].bpm / 4;

/** Moves one sixteenth on. Returns true when the song is over; `at` is then at the start of the next one. only: play this song again. */
export function advance(at, only) {
  if (++at.step < 64) return false;
  at.step = 0;
  if (++at.round < ORDER[at.part][1]) return false;
  at.round = 0;
  if (++at.part < ORDER.length) return false;
  at.part = 0;
  at.song = only ?? (at.song + 1) % SONGS.length;
  return true;
}

/** Everything that starts at this sixteenth. t: when. band: tone, super, noise, kick, snare, clap, riser, hit; see band.js. */
export function play(at, t, band) {
  const S = SONGS[at.song], [name, times] = ORDER[at.part], intro = name === 'intro', brk = name === 'brk', key = intro ? 'riff' : brk ? 'pre' : name, part = S[key];
  const bar = Math.floor(at.step / 16), b = at.step % 16, sx = sixteenth(at), beat = sx * 4, ch = part.chords[bar % 4], R = S.root, last = at.round === times - 1, next = (ORDER[at.part + 1] || ORDER[0])[0];
  const build = brk && bar === 3, lively = ['chorus', 'riff'];
  // Drums: a kick on every beat, claps on 2 and 4, open hats between.
  if (!brk || build) if (b % 4 === 0) band.kick(t);
  if (!intro && !brk) {
    if (b === 4 || b === 12) { band.clap(t); band.snare(t, 0.6); }
    if (b % 4 === 2) band.noise(t, 0.09, 0.12, 6500); else band.noise(t, 0.025, b % 2 ? 0.035 : 0.05, 8000);
  } else if (intro && b % 4 === 2) band.noise(t, 0.06, 0.06 + 0.06 * bar / 4, 7000);
  if (build) band.snare(t, 0.25 + b * 0.045); // a roll into the chorus
  if (at.step === 0 && at.round === 0 && lively.includes(name)) { band.hit(t, R, ch); band.noise(t, 1.6, 0.2, 3500); }
  if (last && bar === 3 && b === 0 && lively.includes(next)) band.riser(t, beat * 4);
  if (last && bar === 3 && b >= 12 && (name === 'verse' || name === 'pre')) band.snare(t, 0.35 + (b - 12) * 0.12);
  // The bass bounces in octaves: low on the beat, high between.
  if (b % 2 === 0 && !(brk && !build)) band.tone(t, hertz(R - 24 + ch[0] + (b % 4 === 2 ? 12 : 0)), sx * 1.55, 'sawtooth', 0.17, { lp: intro ? 300 + bar * 120 : 560, lpEnv: 3.2, q: 6, r: 0.03, sus: 0.45 });
  // Broken chords in the verse, held ones in the break and the chorus, brass between the beats.
  if (name === 'verse' || brk) {
    const run = [ch[0], ch[1], ch[2], ch[0] + 12, ch[2] + 12, ch[1] + 12, ch[2], ch[1]];
    band.tone(t, hertz(R + run[b % 8]), sx * 0.8, 'pulse', brk ? 0.05 : 0.03, { r: 0.03, sus: 0.4, echo: brk });
  }
  if ((brk || name === 'chorus') && b === 0) for (const c of ch) band.super(t, hertz(R + c), beat * 3.9, brk ? 0.035 : 0.022, { lp: brk ? 1600 : 2200, a: brk ? 0.25 : 0.05, r: 0.3, sus: 1, dets: [-9, 9] });
  if ((name === 'pre' || name === 'chorus') && b % 4 === 2) for (const c of ch) band.super(t, hertz(R + c), sx * 1.1, 0.03, { lp: 1800, lpEnv: 2.2, lpT: 0.08, r: 0.04, sus: 0.4, dets: [-10, 10] });
  if (brk) return;
  for (const n of part.notes) {
    if (n.t !== at.step) continue;
    const f = hertz(R + 12 + n.s), d = n.len * sx * 0.95;
    if (key === 'riff') {
      band.super(t, f, Math.min(d, sx * 1.3) + (n.len > 2 ? d * 0.5 : 0), 0.075, { lp: intro ? 500 + 3500 * (at.step / 64) : 5200, lpEnv: intro ? 1 : 1.6, r: 0.06, sus: 0.6, echo: 1 });
      if (!intro) band.tone(t, f * 2, Math.min(d, sx * 1.2), 'pulse', 0.025, { r: 0.03, sus: 0.5 });
    } else if (key === 'chorus') {
      band.super(t, f, d, 0.07, { lp: 4600, vib: 1, echo: 1, r: 0.08, sus: 0.8 });
      band.super(t, f / 2, d, 0.035, { lp: 2400, r: 0.08, sus: 0.8, dets: [-7, 7] });
    } else if (key === 'pre') band.super(t, f, d, 0.06, { lp: 3600, vib: 1, echo: 1, r: 0.06, sus: 0.75 });
    else {
      band.tone(t, f, d, 'square', 0.065, { lp: 3400, vib: 1, echo: 1, r: 0.05, sus: 0.75 });
      band.tone(t, f, d, 'sawtooth', 0.03, { lp: 2800, det: 8, r: 0.05, sus: 0.7 });
    }
  }
}
