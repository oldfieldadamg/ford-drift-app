// Films the hero cars: node tools/hero/film.mjs <site> <out> <side> <tall|wide> <shot> [frames] [every]. One picture a frame, <out>/<side>-<shape>-<shot>/0001.jpg. every: only each n-th, to look at a shot first.
import fs from 'node:fs';
import { open } from './scene.mjs';
import { SCENES, SHOTS, SIZE, viewOf } from './shots.mjs';
const [,, site, out, side, shape, n, frames = 240, every = 1] = process.argv, folder = `${out}/${side}-${shape}-${n}`, shot = SHOTS[side][shape][n];
fs.mkdirSync(folder, { recursive: true });
const s = await open(site), page = await s.scene({ n: folder, ...SCENES[side] }, ...SIZE[shape]), from = Date.now();
let made = 0;
for (let i = 0; i < +frames; i += +every, made++) fs.writeFileSync(`${folder}/${String(made + 1).padStart(4, '0')}.jpg`, await s.shot(page, { ...viewOf(shot, i / (frames - 1)), dt: every / 30, quality: 0.95 }));
console.log(folder, made, 'frames,', ((Date.now() - from) / made / 1000).toFixed(2), 's each');
await s.close();
