// The other car of a tandem run, measured on every map: how it leaves, whether it stutters, how close it stays, whether it touches, and whether anything stands in the way of the judged line.
//   node tools/tandem-bot.mjs [tracks] [cars] [runs]    names with commas, or all. Without names: all maps with the Mustang and the AE86, about 3 min; one kind of run with one car: 15 s
// runs: lead (it drives ahead), and with the player ahead: steady, brakes, spins, grips, drifter (app/test/tandem-run.js says what these drivers do); line: once round with the player on its tail, prints what it runs into
// All cars: node tools/tandem-bot.mjs all all steady, about 4 min.
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { data } from '../app/test/load.js';
import { tandemRun } from '../app/test/tandem-run.js';
import { V39_TRACKS } from '../app/src/modes/tandem.js';
import { createSim } from '../app/src/physics/sim.js';

const [tracks = 'all', cars = 'mustang,toyota_ae86_trueno', runs = 'line,lead,steady,brakes,spins,drifter', part] = process.argv.slice(2);
const list = (names, all) => names === 'all' ? all() : names.split(',');
const jobs = list(runs, () => ['line', 'lead', 'steady', 'brakes', 'spins', 'grips', 'drifter']).flatMap(what => list(tracks, () => V39_TRACKS).flatMap(track => list(cars, () => createSim(data).garage.cars().filter(k => /RWD/.test(k.line)).map(k => k.id)).map(car => ({ what, track, car }))));

const s = v => v ? v.toFixed(1) : '-', times = o => [20, 40, 60].map(q => s(o[q])).join('/');
function measure({ what, track, car }) {
  if (what === 'line') {
    const r = tandemRun({ track, car, driver: 'tail', secs: 130, each: sim => { const { b, line, s: from } = sim.state.v39; return b.s - from < line.len * 1.05; } });
    return { r, text: r.knocks.length ? `runs into ${r.knocks.map(k => `${k.what} (point ${k.i}, x ${k.x.toFixed(0)}, y ${k.y.toFixed(0)}, ${k.g.toFixed(0)} g)`).join('; ')}` : 'nothing in the way' };
  }
  const r = tandemRun({ track, car, chased: what !== 'lead', driver: what === 'lead' ? 'steady' : what }), hits = r.touches.length ? `touches ${r.touches.map(h => `${h.mph.toFixed(0)}${h.own ? '' : '*'}`).join(' ')} mph` : 'no touch';
  return { r, text: `20/40/60 mph after ${times(r.bot)} s, you ${times(r.you)} | gas-brake ${r.flips.toFixed(0)}/min, ${r.most.toFixed(1)} g at most | ${what === 'lead' ? `${r.gap[r.gap.length >> 1].toFixed(0)} m ahead` : `air ${r.middle.toFixed(1)} m, within 3 m ${(r.near * 100).toFixed(0)}%`} | ${hits}` };
}

if (part) {
  const [mine, all] = part.split('/').map(Number);
  for (const job of jobs.filter((_, i) => i % all === mine)) { const { r, text } = measure(job); process.send({ ...job, text, touched: r.touches.length > 0, own: r.touches.filter(h => h.own).length, near: r.near, knocks: r.knocks.length }); }
  process.disconnect();
} else {
  const many = Math.min(cpus().length, jobs.length), done = [];
  await Promise.all(Array.from({ length: many }, (_, i) => new Promise((ok, no) => fork(process.argv[1], [tracks, cars, runs, `${i}/${many}`]).on('message', m => done.push(m)).on('exit', code => code ? no(new Error(`Part ${i} failed`)) : ok()))));
  for (const what of [...new Set(jobs.map(j => j.what))]) {
    const mine = done.filter(d => d.what === what).sort((a, b) => a.track.localeCompare(b.track) || a.car.localeCompare(b.car)), near = mine.map(d => d.near).sort((a, b) => a - b);
    console.log(`\n${what}: ${what === 'line' ? `${mine.filter(d => !d.knocks).length} of ${mine.length} clear` : `${mine.filter(d => d.touched).length} of ${mine.length} runs with a touch${what === 'lead' ? '' : `, within 3 m ${(near[near.length >> 1] * 100).toFixed(0)}% of the time in the middle run`}`}`);
    for (const d of mine) if (what !== 'line' || d.knocks) console.log(`  ${d.track.padEnd(12)}${d.car.slice(0, 22).padEnd(23)}${d.text}`);
  }
  console.log('\n* the player had hit a wall, spun or stopped in the 4 s before.');
}
