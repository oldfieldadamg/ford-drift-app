// Everything that can be knocked over: cones, drums, tyre stacks, signs, flags, light towers. A few draw calls for all of them.
import { BatchedMesh, BufferAttribute, BufferGeometry, Matrix4 } from 'three';
import { MeshB } from './build/mesh.js';

const PLAIN = 500; // from here on things that have a simpler shape show it
const FAR = 3400, SPARE = 400; // cones come and go with the pad layout
const RED = [0.78, 0.1, 0.08], WHITE = [0.95, 0.95, 0.95], ORANGE = [1, 0.42, 0.05];

const MODELS = {
  cone(m) {
    m.box(0, 0.4, 0, 8, 0.8, 8, [0.08, 0.08, 0.09], 0);
    m.lathe([[3.4, 0.8], [2.3, 4.4]], 12, [1, 0.38, 0.04], 0);
    m.lathe([[2.3, 4.4], [1.8, 6.6]], 12, WHITE, 0);
    m.lathe([[1.8, 6.6], [0.35, 11]], 12, [1, 0.38, 0.04], 0);
  },
  drum(m) {
    m.lathe([[5, 0], [5, 3]], 14, RED, 0);
    m.lathe([[5, 3], [5, 5.4]], 14, WHITE, 0);
    m.lathe([[5, 5.4], [5, 9]], 14, RED, 0);
    m.lathe([[5, 9], [4.4, 9.4], [0, 9.4]], 14, [0.3, 0.3, 0.32], 10);
  },
  tyre(m) {
    for (let y = 0; y < 9; y += 3.3) m.lathe([[6.4, y], [7.2, y + 0.7], [7.2, y + 2.6], [6.4, y + 3.3]], 16, [0.1, 0.1, 0.11], 0);
    m.lathe([[6.4, 9.9], [3.6, 9.9]], 16, [0.07, 0.07, 0.08], 0);
    m.lathe([[7.25, 8.3], [7.25, 9.1]], 16, [0.9, 0.9, 0.9], 0);
  },
  water(m) {
    m.box(0, 3.6, 0, 13, 7.2, 5.6, ORANGE, 0);
    m.box(0, 7.6, 0, 11, 0.8, 4.6, WHITE, 0);
    for (const x of [-5.4, 5.4]) m.box(x, 3.6, 0, 1.4, 7.4, 5.8, WHITE, 0);
  },
};

/** 12-number vertices as three.js geometry; picture: keep the uv instead of colour and material. phase is 1 on flag cloth. A material from 100 to 101: cloth, and how far it is from its pole. */
export function toGeometry(a, picture) {
  const n = a.length / 12, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), rest = picture ? new Float32Array(n * 2) : new Uint8Array(n * 4), phase = new (picture ? Float32Array : Uint8Array)(n);
  for (let i = 0; i < n; i++) {
    const v = i * 12, kind = a[v + 11];
    for (let k = 0; k < 3; k++) { position[i * 3 + k] = a[v + k]; normal[i * 3 + k] = a[v + 3 + k]; }
    phase[i] = kind >= 100 ? kind - 99 : kind >= 60 ? 1 : 0;
    if (picture) { rest[i * 2] = a[v + 9]; rest[i * 2 + 1] = a[v + 10]; }
    else { for (let k = 0; k < 3; k++) rest[i * 4 + k] = a[v + 6 + k] * 255; rest[i * 4 + 3] = kind; }
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3))
    .setAttribute('phase', new BufferAttribute(phase, 1)).setAttribute(picture ? 'uv' : 'tint', new BufferAttribute(rest, picture ? 2 : 4));
}

const turn = new Matrix4();
/** Where an object stands or lies: the live game's v28DrawProps and drawCones. ground: height under it. */
export function placeObject(out, thing, ground, extraTurn = 0) {
  const { x, y, D, tilt = 0, dir = 0, spin = 0, ry = 0, yb = 0 } = thing, flat = D?.shape === 'b';
  out.makeTranslation(x, ground, y);
  if (flat && tilt > 0.001) { // tips over its edge
    const edge = thing.piv || 1;
    out.multiply(turn.makeRotationY(-dir)).multiply(turn.makeTranslation(edge, 0, 0)).multiply(turn.makeRotationZ(-tilt));
    out.multiply(turn.makeTranslation(-edge, 0, 0)).multiply(turn.makeRotationY(dir + yb));
  } else if (flat) out.multiply(turn.makeRotationY(yb));
  else if (tilt > 0.001) {
    out.multiply(turn.makeRotationY(-dir)).multiply(turn.makeTranslation(0, Math.sin(tilt) * (D?.h ?? 3.6), 0));
    out.multiply(turn.makeRotationZ(-tilt)).multiply(turn.makeRotationY(spin + ry));
  } else out.multiply(turn.makeRotationY(-ry));
  return extraTurn ? out.multiply(turn.makeRotationY(extraTurn)) : out;
}

/** world: from buildWorld. materials: { shape, fr, dh, glh, cloth }. height(x, y): ground. */
export function createObjects(world, materials, height) {
  const shapes = { ...world.shapes };
  for (const [name, build] of Object.entries(MODELS)) { const m = new MeshB(); build(m); shapes[name] = { vertices: m.a, texture: '' }; }
  const uses = {};
  for (const o of world.objects) for (const p of o.parts) uses[p] = (uses[p] || 0) + 1;

  const meshes = {}, ids = {};
  for (const texture of ['', 'fr', 'dh', 'glh', 'cloth']) {
    const mine = Object.entries(shapes).filter(([k, s]) => s.texture === texture && (!texture || uses[k]));
    if (!mine.length) continue;
    const count = mine.reduce((n, [k]) => n + (uses[k] || 0), texture ? 0 : SPARE);
    const mesh = meshes[texture] = new BatchedMesh(count, mine.reduce((n, [, s]) => n + s.vertices.length / 12, 0), 0, materials[texture || 'shape']);
    mesh.sortObjects = false;
    mesh.frustumCulled = false; // each object is checked on its own
    mesh.castShadow = !texture;
    mesh.receiveShadow = true;
    for (const [k, s] of mine) { const g = toGeometry(s.vertices, !!texture); ids[k] = mesh.addGeometry(g); g.dispose(); }
  }

  let drawn = []; // one entry per object in the run: { parts: [[mesh, instance]], turn, shown }
  let last = []; // where each one was put
  const matrix = new Matrix4();
  const clear = () => { for (const d of drawn) for (const [mesh, id] of d.parts) mesh.deleteInstance(id); drawn = []; };
  const make = (thing, i, stands) => {
    const model = stands ? stands.parts : [thing.t || 'cone'];
    return { turn: stands?.turn || 0, shown: true, model, far: (stands?.seen || FAR) ** 2, parts: model.map(k => { const mesh = meshes[shapes[k].texture]; return [mesh, mesh.addInstance(ids[k])]; }), plain: false, shapes: stands?.plain && [model, stands.plain].map(l => l.map(k => ids[k])) };
  };
  let run;
  return {
    /** What is drawn of the thing with this number in state.props: [{ vertices as in mesh.js, texture }], turned by turn. For render/debris.js, once it is bent or in pieces. */
    shapeOf(state, n) { const d = drawn[state.cones.length + n]; return { turn: d.turn, list: d.model.map(k => shapes[k]) }; },
    lookOf: texture => materials[texture || 'shape'],
    meshes: Object.values(meshes),
    moved: 0, // counts up when one of them has another place
    /** state: sim.state. */
    update(state) {
      const { cones, props, x, y } = state; let own = props.length; while (own && props[own - 1].t === 'loose') own--; // those behind them are drawn by render/debris.js
      const count = cones.length + own;
      if (run !== state || drawn.length !== count) {
        const things = cones.concat(props.slice(0, own));
        clear();
        last = new Float64Array(count).fill(NaN);
        run = state;
        let caps = 0;
        drawn = things.map((t, i) => make(t, i, t.t === 'cap' ? world.objects[caps++] : null));
      }
      for (let i = 0; i < count; i++) { // hundreds, in every picture: no garbage here
        const t = i < cones.length ? cones[i] : props[i - cones.length], d = drawn[i], dx = t.x - x, dy = t.y - y, off = dx * dx + dy * dy, shown = off < d.far && !t.broken, plain = off > PLAIN * PLAIN;
        if (shown !== d.shown) { d.shown = shown; for (const [mesh, id] of d.parts) mesh.setVisibleAt(id, shown); }
        if (d.shapes && plain !== d.plain) { d.plain = plain; d.parts.forEach(([mesh, id], k) => mesh.setGeometryIdAt(id, d.shapes[+plain][k])); }
        const now = t.x + t.y * 7 + (t.tilt || 0) * 11 + (t.spin || 0) * 13 + (t.yb || 0) * 17 + (t.ry || 0) * 19;
        if (now === last[i]) continue;
        last[i] = now; this.moved++;
        placeObject(matrix, t, height(t.x, t.y), d.turn);
        for (const [mesh, id] of d.parts) mesh.setMatrixAt(id, matrix);
      }
    },
    dispose() { for (const m of Object.values(meshes)) m.dispose(); },
  };
}
