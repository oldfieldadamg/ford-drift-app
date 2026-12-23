// Fewer triangles for a detailed car, where nobody sees it. Used when the game's own cars are exported and when a player imports one.
const KEEP = new Set([2, 3, 4]); // lights, tail lamps, glass: there a missing point shows as a hole
/** The most a body and a wheel have in the game's own cars. error: how far a surface may move, as a share of the part's size: about 1 cm on a body. */
export const LIMITS = { body: { triangles: 80000, error: 0.002 }, other: { triangles: 6000, error: 0.012 } };

/** part: as from readPart() in model.js. kinds: [its material number] = the game's; without it they are the same. simplifier: three's MeshoptSimplifier, ready. */
export function lighter(part, limit, simplifier, kinds) {
  const n = part.mat.length;
  if (part.idx.length / 3 <= limit.triangles) return part;
  const place = Float32Array.from(part.pos, v => v * part.sc), looks = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { looks[i * 6 + j] = part.nor[i * 3 + j] / 127; looks[i * 6 + 3 + j] = part.col[i * 3 + j] / 255; }
  const keep = [], rest = [];
  for (let i = 0; i < part.idx.length; i += 3) { const m = part.mat[part.idx[i]]; (KEEP.has(kinds ? kinds[m] : m) ? keep : rest).push(part.idx[i], part.idx[i + 1], part.idx[i + 2]); }
  const target = Math.max(3, limit.triangles * 3 - keep.length);
  const [less] = simplifier.simplifyWithAttributes(Uint32Array.from(rest), place, 3, looks, 6, [0.5, 0.5, 0.5, 1, 1, 1], null, target, limit.error, ['LockBorder']);
  return withPoints(part, Uint32Array.from([...keep, ...less]));
}

/** The part with only these triangles, and only the points they use. */
export function withPoints(part, idx) {
  const used = [...new Set(idx)], now = new Map(used.map((i, k) => [i, k]));
  const pick = (a, size) => { const out = new a.constructor(used.length * size); used.forEach((i, k) => out.set(a.subarray(i * size, (i + 1) * size), k * size)); return out; };
  return { ...part, idx: idx.map(i => now.get(i)), pos: pick(part.pos, 3), nor: pick(part.nor, 3), col: pick(part.col, 3), mat: pick(part.mat, 1), ...(part.uv && { uv: pick(part.uv, 2) }) };
}
