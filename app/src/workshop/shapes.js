// Reads .obj models (with their .mtl file) and .stl models.
import { clamp } from '../physics/util.js';
import { createSource, isWheelName } from './source.js';

/** colours: the text of the .mtl file, or nothing. */
export function readObj(text, colours) {
  const known = {};
  let now;
  for (const line of (colours || '').split(/\r?\n/)) {
    const [what, ...rest] = line.trim().split(/\s+/);
    if (what === 'newmtl') known[now = rest.join(' ')] = {};
    else if (now === undefined) continue;
    else if (what === 'Kd') known[now].color = [0, 1, 2].map(j => (Number.isFinite(+rest[j]) ? clamp(+rest[j], 0, 1) : 0.7));
    else if ((what === 'd' && +rest[0] < 0.9) || (what === 'Tr' && +rest[0] > 0.1)) known[now].alpha = true;
  }
  const at = [], turned = [], source = createSource(), { mats } = source, numbers = new Map(), chunks = [{ wheel: false }, { wheel: true }].map(c => ({ ...c, pos: [], nor: [], col: [], mat: [], idx: [], ids: new Map() }));
  const material = name => { if (!numbers.has(name)) numbers.set(name, mats.push({ name: name.slice(0, 60) || 'Default', color: [0.72, 0.72, 0.75], alpha: false, ...(Object.hasOwn(known, name) && known[name]) }) - 1); return numbers.get(name); };
  let mat = material(''), wheel = false;
  for (const raw of text.split('\n')) {
    const line = raw.trim(), gap = line.search(/\s/), what = gap < 0 ? line : line.slice(0, gap), rest = gap < 0 ? '' : line.slice(gap).trim();
    if (what === 'v' || what === 'vn') { const p = rest.split(/\s+/); (what === 'v' ? at : turned).push(+p[0], +p[1], +p[2]); }
    else if (what === 'usemtl') mat = material(rest);
    else if (what === 'o' || what === 'g') wheel = isWheelName(rest);
    else if (what === 'f') {
      const c = chunks[wheel || isWheelName(mats[mat].name) ? 1 : 0], ids = [];
      for (const corner of rest.split(/\s+/)) {
        const [p, , d] = corner.split('/').map(v => parseInt(v, 10)), from = p < 0 ? at.length / 3 + p : p - 1, dir = d < 0 ? turned.length / 3 + d : d - 1;
        if (Number.isNaN(from)) continue;
        const key = `${from}/${dir}/${mat}`;
        let id = c.ids.get(key);
        if (id === undefined) {
          c.ids.set(key, id = c.mat.push(mat) - 1);
          for (let j = 0; j < 3; j++) { c.pos.push(at[from * 3 + j] || 0); c.nor.push(turned[dir * 3 + j] || 0); c.col.push(mats[mat].color[j]); }
        }
        ids.push(id);
      }
      for (let k = 1; k + 1 < ids.length; k++) c.idx.push(ids[0], ids[k], ids[k + 1]);
    }
  }
  chunks.forEach(source.add);
  return source.finish();
}

const GREY = [0.75, 0.75, 0.78];
export function readStl(data) {
  const view = new DataView(data), count = data.byteLength >= 84 ? view.getUint32(80, true) : 0, source = createSource([{ name: 'STL body', color: GREY }]);
  let pos;
  if (count > 0 && 84 + count * 50 === data.byteLength) {
    pos = new Float32Array(count * 9);
    for (let i = 0; i < count; i++) for (let k = 0; k < 9; k++) pos[i * 9 + k] = view.getFloat32(84 + i * 50 + 12 + k * 4, true);
  } else {
    const found = [...new TextDecoder().decode(data).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap(m => [+m[1], +m[2], +m[3]]);
    pos = Float32Array.from(found.slice(0, found.length - found.length % 9));
  }
  const n = pos.length / 3;
  source.add({ pos, col: Float32Array.from({ length: n * 3 }, (_, i) => GREY[i % 3]), mat: 0, idx: Uint32Array.from({ length: n }, (_, i) => i) });
  return source.finish();
}
