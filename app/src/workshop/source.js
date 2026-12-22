// A 3D model while it is read: points with a colour and a material each. The readers in gltf.js and shapes.js fill it, build.js makes a car of it. No screen here.
import { clamp } from '../physics/util.js';

export const MOST = 2500000; // triangles
const NAMED = /wheel|tire|tyre|(^|[^a-z])rims?([^a-z]|$)|felge|reifen|roue|rueda|llanta|pneu/i, NOT = /steer|lenk|volant|spare|arch|well|house|liner|fender|cover|guard|trim_?ring|wheelbase/i;
/** Does this name of a part or material mean a wheel? */
export const isWheelName = name => NAMED.test(name || '') && !NOT.test(name || '');
/** A colour value for light as one for the screen. */
export const toScreen = v => clamp(+v || 0, 0, 1) ** (1 / 2.2);

/** mats: [{ name, color, alpha, metal, rough, emis, textured }]; only name and color are needed. */
export function createSource(mats = []) {
  const chunks = [];
  let triangles = 0;
  return {
    mats,
    /** pos, col: three numbers per point, nor the same or nothing. mat: one number, or one per point. wheel: this belongs to a wheel. idx: three points per triangle. */
    add(chunk) {
      triangles += chunk.idx.length / 3;
      if (triangles > MOST) throw new Error(`This model has more than ${MOST / 1e6} million triangles. Reduce it in your 3D program first.`);
      if (chunk.idx.length) chunks.push(chunk);
    },
    /** { pos, nor, col, mat, wheel, idx, mats }: everything in one piece. */
    finish() {
      const points = chunks.reduce((n, c) => n + c.pos.length / 3, 0);
      if (!points) throw new Error('There are no triangles in that file.');
      const s = { pos: new Float32Array(points * 3), nor: new Float32Array(points * 3), col: new Float32Array(points * 3), mat: new Uint16Array(points), wheel: new Uint8Array(points), idx: new Uint32Array(triangles * 3), mats };
      let at = 0, to = 0;
      for (const c of chunks) {
        const n = c.pos.length / 3;
        s.pos.set(c.pos, at * 3);
        if (c.nor) s.nor.set(c.nor, at * 3);
        s.col.set(c.col, at * 3);
        if (typeof c.mat === 'number') s.mat.fill(c.mat, at, at + n); else s.mat.set(c.mat, at);
        s.wheel.fill(c.wheel ? 1 : 0, at, at + n);
        for (const i of c.idx) s.idx[to++] = at + (i < n ? i : 0);
        at += n;
      }
      if (!s.pos.every(Number.isFinite)) throw new Error('The model is damaged: some of its points are nowhere.');
      directions(s);
      count(s);
      return s;
    },
  };
}

/** Points without a direction get one from the triangles around them. */
function directions({ pos, nor, idx }) {
  const n = pos.length / 3, need = new Uint8Array(n);
  let any = false;
  for (let i = 0; i < n; i++) if (!(Math.abs(nor[i * 3]) + Math.abs(nor[i * 3 + 1]) + Math.abs(nor[i * 3 + 2]) > 1e-6)) { need[i] = 1; any = true; nor.fill(0, i * 3, i * 3 + 3); }
  if (!any) return;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    for (const q of [a, b, c]) if (need[q / 3]) { nor[q] += uy * vz - uz * vy; nor[q + 1] += uz * vx - ux * vz; nor[q + 2] += ux * vy - uy * vx; }
  }
  for (let i = 0; i < n; i++) {
    if (!need[i]) continue;
    const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]);
    if (l > 1e-12) for (let j = 0; j < 3; j++) nor[i * 3 + j] /= l; else nor[i * 3 + 1] = 1;
  }
}

/** How many triangles each material has, how many of them on wheels, and its average colour. */
function count({ idx, mat, col, wheel, mats }) {
  const sums = mats.map(() => [0, 0, 0]);
  mats.forEach(m => { m.triangles = 0; m.onWheels = 0; });
  for (let t = 0; t < idx.length; t += 3) {
    const v = idx[t], m = mats[mat[v]];
    if (!m) continue;
    m.triangles++;
    if (wheel[v]) m.onWheels++;
    for (let j = 0; j < 3; j++) sums[mat[v]][j] += col[v * 3 + j];
  }
  mats.forEach((m, i) => { m.average = m.triangles ? sums[i].map(v => v / m.triangles) : m.color || [0.7, 0.7, 0.7]; });
}

/** What a part is made of. The names are those of the car files. */
export const ROLES = { paint: 'Body paint', plain: 'Its own colour', glass: 'Glass', chrome: 'Chrome or metal', head: 'Headlight', tail: 'Tail light' };

function guess(m) {
  const n = (m.name || '').toLowerCase(), e = m.emis || [0, 0, 0];
  if (/glass|window|windshield|windscreen|glas|vidrio|scheibe|lens/.test(n) || m.alpha) return /tail|rear/.test(n) ? 'tail' : /head|front/.test(n) ? 'head' : 'glass';
  if (/tail.?light|taillight|tail.?lamp|rear.?light|brake.?light|stop.?light|r(u|ue|ü)cklicht/.test(n)) return 'tail';
  if (/head.?light|headlamp|head.?lamp|front.?light|(^|[^a-z])drl([^a-z]|$)/.test(n)) return 'head';
  if (Math.max(...e) > 0.5) return e[0] > e[1] * 1.8 ? 'tail' : 'head';
  if (/chrome|metal|steel|alu|exhaust|(^|[^a-z])rims?([^a-z]|$)/.test(n) || (m.metal > 0.85 && m.rough < 0.3 && !m.textured)) return 'chrome';
  if (/paint|carpaint|car_paint|body|exterior|bodywork|(^|[^a-z])lack|karosserie|carroceria/.test(n)) return 'paint';
  return 'plain';
}
/** Gives every material a role by its name. Without any paint, the biggest plain one that is not on the wheels becomes the paint. */
export function guessRoles({ mats }) {
  for (const m of mats) m.role ||= guess(m);
  if (mats.some(m => m.role === 'paint')) return;
  const best = mats.filter(m => m.role === 'plain' && !m.picture && m.triangles > m.onWheels * 2).reduce((a, m) => (!a || m.triangles > a.triangles ? m : a), null);
  if (best) best.role = 'paint';
}
