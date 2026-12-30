// What people left in the Endless Rockies: old mines where a mine road ends, a log cabin beside some trails in the woods, cairns on passes and lookouts. Where each piece stands and what of it stops a truck. The pieces: tools/scenery/mines.py; their sizes here are those of data/scenery/rockies.json. The picture: world/endless/mines.js.
// Metres. A piece looks towards its front; a: turned so that its front (+z) points there.
import { HALF, YARD } from './endless-network.js';

/** Half sizes of what stops a truck: [across, along the front's way, middle across, middle along]. */
const SOLID = {
  portal: [[1.2, 1.2, -2.4, -0.8], [1.2, 1.2, 2.4, -0.8], [1.3, 0.6, 0, -1.2]], cart: [[0.7, 0.5, 0, 0]], orebin: [[3.3, 1.9, 0, 0]], 'miners-house': [[2.7, 4.3, 0, 0.5], [1.3, 1.9, 3.6, -1.6]], shed: [[2.4, 1.8, 0, 0]], mill: [[5.5, 12.4, 0, 0]],
  'shaft-house': [[2.8, 3.3, 0, 0], [2.4, 2.4, 4.9, -1]], headframe: [[1.7, 1.4, 0, 4.5], [1.6, 0.6, 0, 0], [0.35, 0.35, -1.6, -6.3], [0.35, 0.35, 1.6, -6.3]], boiler: [[2.2, 0.8, 0, 0]], 'cabin-logs': [[2.9, 2.5, 0, 0]], 'tram-tower': [[1.9, 1.6, 0, 0]], cairn: [[0.45, 0.45, 0, 0]], waste: [],
};

/** Of one trail: { things: [{ name, x, z, h, a }], solid: circles [{ x, z, r, piece: of things }], clear: where no tree grows [[x, z, r]] }. net: from createNetwork. natural: the mountain. ground(x, z): with its trails. */
export function sitesOf(t, { net, natural, ground, luck, treeline }) {
  const things = [], solid = [], clear = [], pick = k => luck(t.key, k, 420);
  /** front: the way it looks, [x, z]. */
  function put(name, x, z, [fx, fz], h = ground(x, z)) {
    const l = Math.hypot(fx, fz) || 1, sin = fx / l, cos = fz / l; const piece = { name, x, z, h, a: Math.atan2(fx, fz) }; things.push(piece);
    for (const [w, d, mx, mz] of SOLID[name]) { // a box as a row of circles
      const r = Math.min(w, d), n = Math.max(1, Math.ceil(Math.max(w, d) / r)), far = Math.max(w, d) - r;
      for (let k = 0; k < n; k++) { const q = n > 1 ? -far + 2 * far * k / (n - 1) : 0, u = mx + (w > d ? q : 0), v = mz + (w > d ? 0 : q); solid.push({ x: x + u * cos + v * sin, z: z - u * sin + v * cos, r, piece }); }
    }
  }
  const free = (x, z, far) => !(net.around(x, z).near[0]?.d < HALF + far);
  if (t.end === 'mine') {
    const [ex, ez, , eh] = net.place(t, t.long), gx = natural(ex + 12, ez) - natural(ex - 12, ez), gz = natural(ex, ez + 12) - natural(ex, ez - 12), steep = Math.hypot(gx, gz) / 24, l = Math.hypot(gx, gz) || 1, down = [-gx / l, -gz / l], side = [down[1], -down[0]], R = YARD.mine + HALF;
    const at = (a, b) => [ex + side[0] * a + down[0] * b, ez + side[1] * a + down[1] * b], hand = pick(1) < 0.5 ? -1 : 1, stand = (name, a, b, front, h) => put(name, ...at(a, b), front, h), to = (a, b) => [side[0] * a + down[0] * b, side[1] * a + down[1] * b];
    clear.push([ex, ez, R + 15]);
    const back = net.place(t, t.long - 9), way = [Math.cos(back[2]), Math.sin(back[2])], open = (a, b, r) => { const [x, z] = at(a, b), u = x - ex, v = z - ez, s = u * way[0] + v * way[1]; return s > 0 || Math.abs(v * way[0] - u * way[1]) > HALF + r; }; // not where the road comes in
    if (steep > 0.2) {
      stand('portal', 2 * hand, -R - 0.4, down, eh); if (open(2 * hand, -R + 5, 1)) stand('cart', 2 * hand, -R + 5.2, side, eh);
      stand('waste', -2 * hand, R + 8, down, eh - 5);
      if (open(9 * hand, -2, 4)) stand(pick(2) < 0.5 ? 'miners-house' : 'shed', 9 * hand, -2, to(-hand, 0.4), eh);
      if (open(-9 * hand, -5, 3)) stand('shed', -9 * hand, -5, to(hand, 0.6), eh);
      const [mx, mz] = at(-30 * hand, 14), fall = (natural(...at(-30 * hand, 1)) - natural(...at(-30 * hand, 27))) / 26;
      if (fall > 0.2 && fall < 0.55 && [[-30, 14], [-30, 0], [-30, 28], [-23, 14], [-37, 14]].every(([a, b]) => free(...at(a * hand, b), 5))) { put('mill', mx, mz, down, natural(mx, mz) - 1.6); clear.push([mx, mz, 20]); }
      for (let k = 1; k <= 5; k++) { const [x, z] = at(14 * hand, R + 38 * k); if (natural(x, z) < natural(...at(14 * hand, R + 38 * k - 20)) && free(x, z, 5)) { put('tram-tower', x, z, down, natural(x, z) - 0.4); clear.push([x, z, 6]); } else break; }
    } else {
      stand('headframe', 0, -R - 7, down); stand('shaft-house', 13 * hand, -R - 1, to(-0.3 * hand, 1)); stand('waste', -16 * hand, -R - 12, side); if (open(-10 * hand, -4, 4)) stand('boiler', -10 * hand, -4, to(0.4, 1));
      stand('cabin-logs', -R - 5, 9, to(1, -0.3));
    }
    const s = t.long - 44, bin = s > 60 && net.place(t, s);
    if (bin) { // beside the road, its chutes over where the wagons stood
      const [x, z, w, h] = bin, up = natural(x - Math.sin(w) * 8, z + Math.cos(w) * 8) > natural(x + Math.sin(w) * 8, z - Math.cos(w) * 8) ? 1 : -1, n = [-Math.sin(w) * up, Math.cos(w) * up], q = [x + n[0] * (HALF + 3.6), z + n[1] * (HALF + 3.6)];
      if (net.around(...q).near.every(p => p.trail === t || p.d > 14)) { put('orebin', ...q, [-n[0], -n[1]], h + 0.1); clear.push([...q, 9]); }
    }
  } else if (['timber', 'creek'].includes(t.kind) && pick(3) < 0.45) { // a cabin where the ground is level enough
    for (let k = 0; k < 14; k++) {
      const [x, z, w] = net.place(t, t.long * (0.2 + 0.6 * pick(10 + k))), y = (pick(30 + k) < 0.5 ? -1 : 1) * (9 + 6 * pick(50 + k)), u = x - Math.sin(w) * y, v = z + Math.cos(w) * y;
      if (net.slope(u, v, 4) > 0.17 || natural(u, v) > treeline - 60 || net.around(u, v).near.some(p => p.d < HALF + 5)) continue;
      put('cabin-logs', u, v, [x - u, z - v], Math.min(...[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([a, b]) => ground(u + a, v + b))) - 0.05); clear.push([u, v, 8]); break;
    }
  }
  const top = t.end === 'view' ? t.long - 1 : t.kind === 'pass' && t.top * t.step > 60 && t.top * t.step < t.long - 60 ? t.top * t.step : 0;
  if (top) { const [x, z, w] = net.place(t, top), y = -HALF - (t.end ? YARD.view - 1 : 1.6); put('cairn', x - Math.sin(w) * y, z + Math.cos(w) * y, [1, 0]); }
  return { things, solid, clear };
}
