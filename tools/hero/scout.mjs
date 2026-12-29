// Stills for finding a place for the hero cars: node tools/hero/scout.mjs <site> <out> <jobs.json>
import { open } from './scene.mjs';
import fs from 'node:fs';
const [,, site, out, file] = process.argv, jobs = JSON.parse(fs.readFileSync(file));
fs.mkdirSync(out, { recursive: true });
const s = await open(site);
await Promise.all([0, 1, 2].map(async () => { let j; while ((j = jobs.shift())) { try {
  const page = await s.scene(j, j.w || 960, j.h || 540);
  for (const [k, v] of j.views.entries()) { fs.writeFileSync(`${out}/${j.n}-${k}.jpg`, await s.shot(page, v)); }
  console.log(j.n, await page.evaluate(() => { const c = game.sim.state; const p = game.stand(); return JSON.stringify({ z: c.z, p, w: c.wheels?.map?.(w => [w.gap, w.deep]), air: c.air, hubs: c.crawl?.hubs?.map(h => [h.load, h.give, h.u]) }); }));
  await page.close();
} catch (e) { console.log(j.n, 'ERR', e.message.slice(0, 400)); } } }));
await s.close();
