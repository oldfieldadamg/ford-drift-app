// Simulated drivers on every car and track, in every race type, without a screen. They look for what must never happen:
// errors, numbers that are not numbers, cars that jump, sink, leave the map or get stuck, scores that go wrong, laps and races that never end.
//   node tools/drive-all.mjs                         all of it, on all processor cores
//   node tools/drive-all.mjs lap race                only these drives: lap, race, slide, tandem, thumb, wild, strip (the Drag Strip), odd (sliders and developer settings at their ends)
//   node tools/drive-all.mjs wild spa mustang        only these tracks or cars
//   --part=1/8  every eighth run   --seed=5  other dice   --long=2  twice as long   --json=file  the findings as a file   --angle  with the angle kit on, so as a drift car in every race type
import fs from 'node:fs';
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { DRIVES, listRuns, runOne } from '../app/test/crash-drivers.js';

const args = process.argv.slice(2), names = args.filter(a => !a.startsWith('--')), opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
const drives = names.filter(n => DRIVES.includes(n)), only = names.filter(n => !DRIVES.includes(n)), seed = +opt.seed || 1, long = +opt.long || 1;

if (process.send) {
  process.on('message', run => { if (!run) process.exit(); process.send({ run, ...runOne(run, { seed, long, angle: 'angle' in opt }) }); });
  process.send({ ready: true });
} else {
  const [part, parts] = (opt.part || '1/1').split('/').map(Number);
  const runs = listRuns({ drives: drives.length ? drives : DRIVES, only }).filter((_, i) => i % parts === part - 1), began = Date.now(), found = [], stats = [];
  if (!runs.length) throw new Error('Nothing to drive with these names');
  const left = runs.slice();
  await Promise.all(Array.from({ length: Math.min(availableParallelism(), runs.length) }, () => new Promise((done, fail) => {
    const child = fork(new URL(import.meta.url), args);
    child.on('message', m => {
      if (!m.ready) { stats.push({ run: m.run, ...m.stats }); for (const p of m.problems) found.push({ ...p, run: m.run }); }
      child.send(left.shift() || null);
    });
    child.on('exit', code => (code ? fail(new Error(`A driver stopped with code ${code}`)) : done()));
  })));
  const kinds = Map.groupBy(found, f => f.kind);
  for (const [kind, list] of [...kinds].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`\n${kind}: ${list.length} runs`);
    for (const f of list.slice(0, +opt.show || 12)) console.log(`  ${Object.values(f.run).join(' ')}  t=${f.t.toFixed(1)}  x${f.times}  ${f.text}`);
  }
  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify({ found, stats }));
  console.log(`\n${runs.length} runs, ${Math.round(stats.reduce((s, r) => s + r.time, 0) / 60)} minutes driven, ${found.length} findings, ${Math.round((Date.now() - began) / 1000)} s`);
  process.exitCode = found.length ? 1 : 0;
}
