// Drives the judged runs of each drift map, also where players have none (`allZones`), with a driver who follows the line of physics/drift-line.js, with the player's own controls: what does each run score, and which zones does the car reach?
//   node tools/drift-zones.mjs [tracks]    CAR=ford_gt_2017  PACE=1.2 (times the line's speed)  ANGLE=1  ASIDE=20 (units beside the line)  V=1: each zone
import { createJudgedDriver } from '../app/test/judged-driver.js';
import { data } from '../app/test/load.js';
import { TRACKS, modesFor } from '../app/src/core/choose.js';
import { layoutOf, shareOf } from '../app/src/physics/judging.js';
import { createSim } from '../app/src/physics/sim.js';

const { CAR = 'mustang', PACE = '1.2', ANGLE = '1', ASIDE = '0', V } = process.env, only = process.argv.slice(2), DT = 1 / 120;
for (const id of Object.keys(TRACKS).filter(id => (only.length ? only.includes(id) : modesFor(id).includes('drift')))) {
  const said = [], sim = createSim({ ...data, anyCar: true, allZones: true, save: { opts: { time: 0 } }, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } });
  try { sim.start({ car: CAR, track: id, mode: 'drift' }); } catch (e) { console.log(`${id}: ${e.message}`); continue; }
  const c = sim.state, T = sim.track;
  if (!c.judged) { console.log(`${id}: not judged`); continue; }
  const driver = createJudgedDriver(sim, { pace: +PACE, angle: +ANGLE, aside: +ASIDE }), { runs, line } = layoutOf(T), marks = [], out = { t: 0, off: 0, spins: 0, resets: 0 };
  c.cd = 0;
  let calm = 0, stuck = 0, done = 0, was = driver.i;
  const far = T.open ? T.pts.length - 12 : T.pts.length * (runs.length > 2 ? 1.3 : 2.3), log = [];
  while (done < far && out.t < 400 && sim.mode === 'play') {
    const before = c.zres.length, za = c.za;
    sim.step(DT, driver.input(DT));
    const { i } = driver; let step = i - was; if (!T.open) step = ((step + T.pts.length * 1.5) % T.pts.length) - T.pts.length / 2; done += step; was = i;
    out.t += DT;
    if (!c.on) out.off += DT;
    if (Math.abs(driver.slip()) > 100 && calm <= 0) { out.spins++; calm = 2; }
    calm -= DT;
    if (c.zres.length > before) { marks.push(c.lastRun); log.push(za.run.zones.map(z => `${z.kind}${Math.round(shareOf(z, c.judged.fill[z.k]) * 100)}`).join(' ')); }
    stuck = c.sp < 20 && out.t > 5 ? stuck + DT : 0;
    if (stuck > 3) { const q = line.id(i + 8); Object.assign(c, { x: T.pts[q][0], y: T.pts[q][1], a: Math.atan2(T.tan[q][1], T.tan[q][0]), vx: 0, vy: 0, av: 0, z: null, wheels: null }); stuck = 0; out.resets++; }
  }
  const mean = k => (marks.length ? Math.round(marks.reduce((s, m) => s + m[k], 0) / marks.length) : 0);
  console.log(`${id.padEnd(13)} ${runs.length} runs, ${marks.length} judged: ${mean('total')} (line ${mean('line')}, angle ${mean('angle')}, style ${mean('style')})  ${marks.map(m => m.total).join(' ')}  ${out.t.toFixed(0)} s, off ${out.off.toFixed(0)} s, ${out.spins} spins, ${out.resets} resets, ${c.score.toLocaleString('en-US')} points`);
  if (V) log.forEach((l, k) => console.log(`   run ${marks[k].k + 1}: ${marks[k].line}/${marks[k].angle}/${marks[k].style}  ${l}`));
}
