// What make.mjs takes the cars of a full parking lot apart with: directions and shade from the full model for a shape with fewer triangles, and what one sees through the windows.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { readPart } from '../../app/src/core/model.js';
import { shown } from '../../app/src/core/seen.js';
import { GLASS, METAL, PAINT, PLAIN } from '../detailed-car.mjs';

const COAT = 12, PICTURES = [11, 15];
const data = new URL('../../app/data/', import.meta.url);

/** A model of the game with its parts as arrays; what has the car's picture on it gets the picture's colours. */
export function open(id) {
  const meta = JSON.parse(readFileSync(new URL(`models/${id}.json`, data))), raw = readFileSync(new URL(`models/${id}.bin`, data)), b = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw, buffer = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const picture = meta.picture && points(new URL(`models/${id}.webp`, data).pathname);
  return { meta, parts: meta.parts.map(p => {
    const part = readPart(buffer, p), uv = Number.isInteger(p.uv) && new Uint16Array(buffer, p.uv, p.v * 2);
    if (uv && picture) part.mat.forEach((m, i) => { if (PICTURES.includes(m)) { const x = Math.min(picture.w - 1, uv[i * 2] / 65535 * picture.w | 0), y = Math.min(picture.h - 1, uv[i * 2 + 1] / 65535 * picture.h * (m === 15 ? 0.5 : 1) | 0), at = (y * picture.w + x) * 3; for (let k = 0; k < 3; k++) part.col[i * 3 + k] = picture.rgb[at + k]; } });
    part.mat = part.mat.map(m => (m <= METAL ? m : m === COAT ? PAINT : PLAIN));
    return part;
  }) };
}
function points(file) { // 256 points wide is enough for a colour at each corner
  const out = execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\ni=Image.open(sys.argv[1]).convert("RGB"); i=i.resize((256, max(1, 256*i.height//i.width)), Image.BOX); sys.stdout.buffer.write(i.width.to_bytes(4,"little")+i.height.to_bytes(4,"little")+i.tobytes())', file], { maxBuffer: 1 << 26 });
  return { w: out.readUInt32LE(0), h: out.readUInt32LE(4), rgb: out.subarray(8) };
}

const chosen = (part, keep) => ({ ...part, idx: part.idx.filter((_, i) => keep(Math.floor(i / 3))) });
/** The body in pieces: { body, hood, panes, inside }, only what one can see from outside. hood: [from, to], its triangles in the file. inside: what is behind the glass. */
export function apart(body, hood = [0, 0]) {
  const known = new Set(), twice = Array.from({ length: body.idx.length / 3 }, (_, t) => { const k = [0, 1, 2].map(j => body.pos.subarray(body.idx[t * 3 + j] * 3, body.idx[t * 3 + j] * 3 + 3).join()).sort().join(' '); return known.has(k) || !known.add(k); }), of = chosen(body, t => !twice[t]); // some models have every panel twice
  const glass = t => of.mat[of.idx[t * 3]] === GLASS, isHood = (from => t => from[t] >= hood[0] && from[t] < hood[1])(twice.flatMap((v, t) => (v ? [] : [t]))), closed = shown(of), panes = [], solid = [];
  for (let t = 0; t < closed.length; t++) (glass(t) ? panes : solid).push(t);
  const through = shown(chosen(of, t => !glass(t))), open = new Uint8Array(closed.length); solid.forEach((t, i) => { open[t] = through[i]; });
  return { body: chosen(of, t => closed[t] && !glass(t) && !isHood(t)), hood: chosen(of, t => closed[t] && isHood(t)), panes: chosen(of, t => closed[t] && glass(t)), inside: chosen(of, t => open[t] && !closed[t] && !glass(t)) };
}

export { turned } from '../../app/src/core/fewer-looks.js';
