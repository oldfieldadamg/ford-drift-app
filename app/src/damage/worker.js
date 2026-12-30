// Works out hits beside the game, so that the picture never waits. body.js has the car; here are its arrays for three.js, and the pictures of a hit, one after the other as they are ready.
import { readCar } from '../crash/car-file.js';
import { createDamaged } from './body.js';

const LAMP = 40, STEP = 0.016; // LAMP: from here on what shines (core/lamp-jobs.js); STEP: seconds of the hit between two pictures
let bolted, body, to, count = 0, run = 0, spare = [], going = false;

self.onmessage = ({ data: d }) => {
  try {
    if (d.bytes) { const car = readCar(new Uint8Array(d.bytes)); to = d.to; count = car.count; body = createDamaged(car); const made = arrays(car, d.materials, d.linear); warm(d.warm); self.postMessage({ ready: made, unit: car.unit, mid: car.mid }, [...new Set(Object.values(made).filter(ArrayBuffer.isView).map(a => a.buffer))]); return; }
    if (d.back) { if (spare.length < 3) spare.push(d.back); return; }
    if (d.repair) { run = d.run; body.repair(); return; }
    if (d.bolt) { bolted = { shape: body.bolt(d.bolt.pos, d.bolt.nor, to), long: d.bolt.pos.length }; return; }
    if (d.land) { body.land(d.land, d.belly); if (!going) show({ landed: true, hurt: body.hurt() }); return; }
    if (d.hit && body.hit(d.hit)) { if (!going) { going = true; next(); } } else if (d.hit) self.postMessage({ run, over: true });
  } catch (e) { self.postMessage({ error: String(e?.stack || e) }); }
};

/** One hit for nothing: the browser makes fast code of what it has seen run. */
function warm(what) { if (what) { body.hit(what); const [pos, nor] = [new Int16Array(count * 3), new Int8Array(count * 3)]; while (!body.advance(STEP)) body.shape(pos, nor, to); } body.repair(); }

/** The car as it is now, for the picture. */
function show(more) {
  const { pos, nor } = spare.pop() || { pos: new Int16Array(count * 3), nor: new Int8Array(count * 3) };
  body.shape(pos, nor, to);
  const extra = bolted && { pos: new Float32Array(bolted.long), nor: new Int8Array(bolted.long) }; if (extra) bolted.shape(extra.pos, extra.nor);
  self.postMessage({ run, pos, nor, extra, wheels: body.wheels.map(w => ({ ...w })), news: body.news.splice(0), ...more }, [pos.buffer, nor.buffer, ...(extra ? [extra.pos.buffer, extra.nor.buffer] : [])]);
}
function next() {
  const mine = run;
  if (!body.busy) { going = false; return; } // repaired meanwhile
  try {
    const over = body.advance(STEP);
    show({ run: mine, over, hurt: over ? body.hurt() : undefined });
    if (over) { going = false; return; }
  } catch (e) { going = false; self.postMessage({ error: String(e?.stack || e) }); return; }
  setTimeout(next); // so that a repair can come in between
}

/** The car as the game draws it: triangles sorted by material, a coarse copy for the shadow. materials: of the body in car.js, in their order. linear: brightness for each step of a color. */
function arrays(car, materials, linear) {
  const lists = materials.map(() => []), lamps = [], { idx, mat, part } = car, plain = Math.max(0, materials.indexOf(0)), glass = materials.indexOf(4);
  for (let t = 0; t < idx.length; t += 3) { const m = mat[idx[t]], l = m >= LAMP ? lamps : lists[materials.includes(m) ? materials.indexOf(m) : plain]; l.push(idx[t], idx[t + 1], idx[t + 2]); }
  const groups = []; let at = 0; lists.forEach((l, k) => { if (l.length) groups.push([at, l.length, k]); at += l.length; });
  const pos = new Int16Array(count * 3), nor = new Int8Array(count * 3); body.shape(pos, nor, to);
  const color = Uint16Array.from(car.col, c => linear[c]), index = Uint32Array.from(lists.flat());
  return { pos, nor, color, shut: Uint8Array.from(car.shut), kind: Uint8Array.from(mat), part: Uint8Array.from(part), index, groups, lamps: Uint32Array.from(lamps), solid: coarse(pos, lists.filter((_, k) => k !== glass), 1), open: coarse(pos, lists.filter((_, k) => k !== glass), 0.6), shield: Uint32Array.from((lists[glass] || []).filter((_, i, l) => /Windshield/.test(car.parts[part[l[i]]].bit || ''))) };
}
/** As shadowGeometry() in render/car-mesh.js: points in the same small cube become one, but only those that move together. */
function coarse(pos, lists, cube) {
  const cell = cube / to.sc, first = new Map(), one = i => { const k = `${Math.round(pos[i * 3] / cell)} ${Math.round(pos[i * 3 + 1] / cell)} ${Math.round(pos[i * 3 + 2] / cell)}`; if (!first.has(k)) first.set(k, i); return first.get(k); }, merged = Uint32Array.from({ length: count }, (_, i) => one(i)), out = [], seen = new Set();
  for (const l of lists) for (let t = 0; t < l.length; t += 3) { const [a, b, c] = [merged[l[t]], merged[l[t + 1]], merged[l[t + 2]]]; if (a === b || b === c || a === c) continue; const [x, y, z] = [a, b, c].sort((p, q) => p - q), id = (x * count + y) * count + z; if (!seen.has(id)) { seen.add(id); out.push(a, b, c); } }
  return Uint32Array.from(out);
}
