// Makes the sound of a crash piece by piece (app/src/crash/sound/), in a thread of its own: the picture goes on, and a piece is there while the car or the dummy is still being worked out.
import { mix, warm } from '../../../app/src/crash/sound/mix.js';
const scores = new Map(); let waiting = [];
const make = ({ job, of, rate, where, cut }) => { const score = scores.get(of); if (!score) { self.postMessage({ job }); return; } const { sound, from } = mix(score, { rate, where, cut }); self.postMessage({ job, sound, from }, sound.map(l => l.buffer)); };
self.onmessage = ({ data }) => {
  if (!data.scores) { if (scores.has(data.of)) make(data); else waiting.push(data); return; }
  data.scores.onmessage = ({ data: { key, score } }) => { scores.delete(key); scores.set(key, score); if (scores.size > 4) scores.delete(scores.keys().next().value); const l = waiting; waiting = []; for (const w of l) if (scores.has(w.of)) make(w); else if (w.job > l.at(-1).job - 20) waiting.push(w); };
};
warm();
