// Damage while driving, on screen: gives the player's car the bent shape that worker.js works out, glass that breaks, and parts that come off. Loaded by denting.js once a run is under way. docs/crash.md.
import { BufferAttribute, BufferGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { bytes } from '../core/load.js';
import { LINEAR, PAINT } from '../render/materials.js';
import { LITTLE, hardOf, joules, labOf } from './hits.js';

const files = import.meta.glob('../../data/damage/*.bin', { query: '?url', import: 'default' });
const LEAST = 2.2, G = 100; // LEAST: m/s straight into something, 5 mph: what bumpers take. G: units/s2

/** get: { stage, sim, clod(piece): earth.clod, clock(): its time }. */
export async function createDamage(id, car, get) {
  const url = await files[`../../data/damage/${id}-bent.bin`](), file = new Uint8Array(await bytes(url, null));
  const { sc, c } = car.place, materials = car.materials, worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  let made, from, run = 0, busy = false, waits, worn = false, shown = true, crack, gone = false; const flying = [], group = new Group();
  const ready = new Promise((done, fail) => {
    worker.onerror = e => fail(new Error(e.message || 'No worker'));
    worker.onmessage = ({ data: d }) => {
      if (gone) return;
      if (d.error) { console.error(d.error); busy = false; fail(new Error(d.error)); return; }
      if (d.ready) { from = { unit: d.unit, mid: d.mid }; made = build(d.ready); done(); return; }
      if (d.pos) { if (d.run === run) wear(d); else worker.postMessage({ back: { pos: d.pos, nor: d.nor } }, [d.pos.buffer, d.nor.buffer]); }
      if (d.landed && d.run === run) get.hurt?.(d.hurt);
      if (d.over && d.run === run) { busy = false; get.hurt?.(d.hurt); if (waits) { const h = waits; waits = undefined; send(h); } }
    };
  });
  worker.postMessage({ bytes: file.buffer, to: { sc, c, ...sizeOf(file) }, materials, linear: LINEAR, warm: { v: [0, 9], n: [0, -1], w: 0, round: { at: [0.3, 3.2], r: 0.2 } } }, [file.buffer]);
  await ready;
  let bolted; bolts();

  /** Accessories bend along with the frame that they are bolted to. */
  function bolts() {
    const mesh = car.fitted?.mesh; if (mesh === bolted?.mesh) return;
    bolted = mesh && { mesh, whole: ['position', 'normal'].map(k => mesh.geometry.getAttribute(k).array.slice()) };
    if (bolted) worker.postMessage({ bolt: { pos: bolted.whole[0], nor: bolted.whole[1] } });
  }
  function dressed(arrays) { if (bolted && car.fitted?.mesh === bolted.mesh && arrays) ['position', 'normal'].forEach((k, i) => { const q = bolted.mesh.geometry.getAttribute(k); if (arrays[i].length !== q.array.length) return; q.array = arrays[i]; q.needsUpdate = true; }); }

  function build(a) {
    const off = car.fitted?.off; // parts of the body that came off for them
    if (off) { const at = i => [0, 1, 2].map(k => a.pos[i * 3 + k] * sc + c[k]), cut = (index, from, to, panel) => { for (let t = from; t < to; t += 3) if (off([index[t], index[t + 1], index[t + 2]].map(at), panel)) index[t + 1] = index[t + 2] = index[t]; }; for (const [start, count, m] of a.groups) cut(a.index, start, start + count, materials[m] === PAINT); cut(a.lamps, 0, a.lamps.length, false); }
    const attributes = { position: new BufferAttribute(a.pos, 3), normal: new BufferAttribute(a.nor, 3, true), color: new BufferAttribute(a.color, 3, true), shut: new BufferAttribute(a.shut, 1), kind: new BufferAttribute(a.kind, 1) };
    const shape = (index, names = Object.keys(attributes)) => { const g = new BufferGeometry(); for (const k of names) g.setAttribute(k, attributes[k]); g.setIndex(new BufferAttribute(index, 1)); return g; };
    const shell = shape(a.index); for (const g of a.groups) shell.addGroup(...g);
    const shield = shape(a.shield, ['position']); shield.setAttribute('uv', new BufferAttribute(new Float32Array(a.pos.length / 3 * 2).map((_, i) => (i % 2 ? a.pos[(i >> 1) * 3 + 1] * sc / 6 : a.pos[(i >> 1) * 3 + 2] * sc / 6)), 2));
    return { shell, lamps: shape(a.lamps), solid: shape(a.solid, ['position']), open: shape(a.open, ['position']), shield, attributes, part: a.part, rest: { pos: a.pos.slice(), nor: a.nor.slice() } };
  }
  function set(pos, nor) { const { position: p, normal: n } = made.attributes, old = { pos: p.array, nor: n.array }; p.array = pos; n.array = nor; p.needsUpdate = n.needsUpdate = true; return old; }
  /** The roof as it is now and as it came, its height within wide of a place: the driver ducks under it (driver/figure.js). */
  let tops;
  function roof() {
    const { rest, attributes: { position: { array } } } = made, y = i => rest.pos[i * 3 + 1] * sc + c[1];
    if (!tops) { let high = 0; for (let i = 0; i < rest.pos.length / 3; i++) if (Math.abs(rest.pos[i * 3] * sc + c[0]) < 12) high = Math.max(high, y(i)); tops = Array.from({ length: rest.pos.length / 3 }, (_, i) => i).filter(i => Math.abs(rest.pos[i * 3] * sc + c[0]) < 12 && y(i) > high - 1.6); }
    const over = points => { const all = tops.map(i => [0, 1, 2].map(k => points[i * 3 + k] * sc + c[k])); return (x, z, wide) => all.reduce((low, p) => (Math.hypot(p[0] - x, p[2] - z) < wide ? Math.min(low, p[1]) : low), Infinity); };
    return { now: over(array), whole: over(rest.pos) };
  }
  let bent;
  function wear({ pos, nor, wheels, news, extra }) {
    for (const q of news) if (q.kind === 'part') fly(q, get.sim.state); // as it looks in the last picture
    const old = set(pos, nor); worker.postMessage({ back: old }, [old.pos.buffer, old.nor.buffer]);
    if (!worn) { worn = true; if (shown) car.wear(made); }
    if (extra) { bent = [extra.pos, extra.nor]; if (shown) dressed(bent); }
    if (shown) car.roof = roof();
    car.hurt(wheels.map(w => ({ ...w, x: w.z / from.unit, z: -w.x / from.unit })));
    for (const q of news) broken(q, pos);
  }
  // ---- glass and what comes off
  const v = new Vector3(), up = new Vector3(), spin = new Quaternion(), clear = { pane: [0.72, 0.86, 0.83], lens: [0.86, 0.88, 0.9], red: [0.75, 0.06, 0.05], amber: [0.9, 0.5, 0.08] };
  const place = ([l, y, f]) => v.set(f / from.unit + from.mid, y / from.unit, -l / from.unit); // from the soft body into the model
  function broken({ kind, name, at, hit, size }) {
    const { state } = get.sim, world = car.inner.matrixWorld;
    if (kind === 'crack') { cracks(hit); return; }
    if (kind === 'part') return;
    const many = kind === 'pane' ? 70 : 14, tint = kind === 'pane' ? clear.pane : /Tail|High/.test(name) ? clear.red : /Marker/.test(name) ? clear.amber : clear.lens;
    for (let k = 0; k < many; k++) {
      const p = place(at.map((q, a) => q + (Math.random() - 0.5) * size[a])).applyMatrix4(world).clone(), side = [Math.random() - 0.5, Math.random() - 0.5];
      const vh = 8 + Math.random() * 22, h = Math.max(1, p.y - state.z || 0), g = G, vx = state.vx * 0.75 + side[0] * 45, vy = state.vy * 0.75 + side[1] * 45;
      get.clod({ x: p.x, y: p.z, h: p.y, vx, vy, vh, t: get.clock(), land: (vh + Math.sqrt(vh * vh + 2 * g * h)) / g, size: 0.1 + Math.random() * 0.14, turn: Math.random(), tint, bounce: 0.3 });
    }
  }
  let texture;
  /** The windshield is laminated: it cracks and stays. */
  function cracks(hit) {
    if (!crack) {
      texture = new CanvasTexture(web()); texture.repeat.set(1, 1);
      crack = new Mesh(made.shield, new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      crack.renderOrder = 1.6;
    }
    const at = place(hit); texture.offset.set(0.5 - at.z / 6, 0.5 - (at.y - c[1]) / 6); crack.visible = true; car.over(crack);
  }
  /** A mirror, a spoiler, the hood: it gets a mesh of its own, tumbles over the road and stays there. */
  function fly({ ids, wide }, state) {
    const { part, attributes, shell } = made, list = [], index = shell.getIndex().array, g = new BufferGeometry(), groups = [];
    for (const { start, count, materialIndex } of shell.groups) { const at = list.length; for (let i = start; i < start + count; i += 3) if (ids.includes(part[index[i]])) list.push(index[i], index[i + 1], index[i + 2]); if (list.length > at) groups.push([at, list.length - at, materialIndex]); }
    if (!list.length) return;
    const now = new Map(), pos = [], nor = [], col = [], shut = [], kind = []; const idx = list.map(i => { if (!now.has(i)) { now.set(i, now.size); for (let a = 0; a < 3; a++) { pos.push(attributes.position.array[i * 3 + a]); nor.push(attributes.normal.array[i * 3 + a]); col.push(attributes.color.array[i * 3 + a]); } shut.push(attributes.shut.array[i]); kind.push(attributes.kind.array[i]); } return now.get(i); });
    const mid = [0, 1, 2].map(a => { let lo = 1e9, hi = -1e9; for (let i = a; i < pos.length; i += 3) { lo = Math.min(lo, pos[i]); hi = Math.max(hi, pos[i]); } return Math.round((lo + hi) / 2); });
    g.setAttribute('position', new BufferAttribute(Int16Array.from(pos, (q, i) => q - mid[i % 3]), 3)); g.setAttribute('normal', new BufferAttribute(Int8Array.from(nor), 3, true)); g.setAttribute('color', new BufferAttribute(Uint16Array.from(col), 3, true)); g.setAttribute('shut', new BufferAttribute(Uint8Array.from(shut), 1)); g.setAttribute('kind', new BufferAttribute(Uint8Array.from(kind), 1)); g.setIndex(idx); for (const q of groups) g.addGroup(...q);
    const m = new Mesh(g, car.shell.material); m.scale.setScalar(sc); m.position.set(mid[0] * sc + c[0], mid[1] * sc + c[1], mid[2] * sc + c[2]).applyMatrix4(car.inner.matrixWorld); m.quaternion.setFromRotationMatrix(car.inner.matrixWorld); m.castShadow = m.receiveShadow = true;
    group.add(m); flying.push({ m, v: new Vector3(state.vx * 0.8 + (Math.random() - 0.5) * 40, 25 + Math.random() * 25, state.vy * 0.8 + (Math.random() - 0.5) * 40), axis: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), turn: (6 + Math.random() * 8) * (wide ? 0.35 : 1), thick: wide ? 1.4 : 0.6 });
  }
  function move(dt) {
    for (const f of flying) {
      if (f.down > 0) { f.down -= dt; up.set(0, 1, 0).applyQuaternion(f.m.quaternion); spin.setFromUnitVectors(up, v.set(0, up.y < 0 ? -1 : 1, 0)); f.m.quaternion.slerp(spin.multiply(f.m.quaternion), Math.min(1, dt * 9)); } // lies flat in the end
      if (f.still) continue;
      f.v.y -= G * dt; f.m.position.addScaledVector(f.v, dt); f.m.quaternion.premultiply(spin.setFromAxisAngle(f.axis, f.turn * dt));
      const low = (get.height?.(f.m.position.x, f.m.position.z) || 0) + f.thick;
      if (f.m.position.y < low) { f.m.position.y = low; f.v.y = Math.abs(f.v.y) * 0.3; f.v.x *= 0.72; f.v.z *= 0.72; f.turn *= 0.6; f.down = 0.8; if (f.v.length() < 4) f.still = true; }
    }
  }
  function send(h) { bolts(); busy = true; worker.postMessage({ hit: h }); }
  const self = {
    car, group, ready: true,
    /** d: of strike() in physics/collide.js. */
    struck(d) { if (d.land) { worker.postMessage({ land: d.land, belly: d.belly }); return; } const h = labOf(d, from), hard = hardOf(h); if (!(hard > LEAST && joules(h) > LITTLE)) return; if (busy) { if (!waits || hard > hardOf(waits)) waits = h; } else send(h); },
    update: move,
    get worn() { return worn; }, get busy() { return busy; }, made,
    /** In the garage the car is whole. */
    show(on) { shown = on; car.wear(on && worn ? made : undefined); car.roof = on && worn ? roof() : undefined; dressed(on && worn ? bent : bolted?.whole); if (crack) crack.visible = on && worn; group.visible = on; },
    repair() {
      run++; busy = false; waits = undefined; worker.postMessage({ repair: true, run }); car.wear(); car.hurt(); car.roof = undefined; worn = false; dressed(bolted?.whole); bent = undefined; set(made.rest.pos.slice(), made.rest.nor.slice());
      if (crack) { crack.removeFromParent(); crack.visible = false; } for (const { m } of flying.splice(0)) { m.removeFromParent(); m.geometry.dispose(); }
    },
    dispose() { gone = true; worker.terminate(); car.wear(); car.hurt(); car.roof = undefined; dressed(bolted?.whole); group.removeFromParent(); for (const g of [made.shell, made.lamps, made.solid, made.open, made.shield]) g.dispose(); crack?.removeFromParent(); crack?.material.dispose(); texture?.dispose(); for (const { m } of flying) m.geometry.dispose(); },
  };
  return self;
}
const sizeOf = file => { const long = new DataView(file.buffer).getUint32(0, true), { unit, mid } = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + long))); return { unit, mid }; };

/** Cracks as in laminated glass: rays from where it was hit, rings between them that do not close, fine crumbs in the middle. */
function web() {
  const S = 1024, canvas = document.createElement('canvas'); canvas.width = canvas.height = S; const g = canvas.getContext('2d'), rnd = Math.random; g.translate(S / 2, S / 2); g.lineCap = 'round';
  const rays = Array.from({ length: 19 }, (_, k) => ({ a: (k + rnd() * 0.7) / 19 * 2 * Math.PI, bend: (rnd() - 0.5) * 0.35, long: S * (0.22 + 0.28 * rnd()) })), at = (r, d) => { const a = r.a + r.bend * d / S * 2 + 0.03 * Math.sin(d / 23 + r.a * 9); return [Math.cos(a) * d, Math.sin(a) * d]; };
  const line = (points, wide, alpha) => { g.strokeStyle = `rgba(225,236,236,${alpha})`; g.lineWidth = wide; g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  for (const r of rays) { const n = 24; for (let i = 0; i < n; i++) line([at(r, r.long * i / n), at(r, r.long * (i + 1) / n)], 2.6 * (1 - i / n) + 0.7, 0.85 * (1 - 0.6 * i / n)); }
  for (let ring = 1; ring < 8; ring++) rays.forEach((r, k) => { const q = rays[(k + 1) % rays.length], d = 10 * ring ** 1.55 * (0.85 + 0.3 * rnd()); if (d < Math.min(r.long, q.long) && rnd() < 0.8) line([at(r, d), at(q, d * (0.88 + 0.24 * rnd()))], 1.4, 0.65 - ring * 0.05); });
  for (let k = 0; k < 260; k++) { const a = rnd() * 7, d = 34 * rnd() ** 1.5; g.fillStyle = `rgba(235,242,242,${0.25 + 0.5 * rnd()})`; g.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1 + 3 * rnd(), 1 + 3 * rnd()); }
  return canvas;
}
