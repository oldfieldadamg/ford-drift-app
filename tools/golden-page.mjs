// Runs inside the live game's page (see golden.mjs). Uses the game's own global names.
/* global save, G, P, SCENES, TRACK_DEFS, CARS, v27GM, step, startSession, refreshParams, prepTrack, buildScene, trackQuery,
   carFromPkg, validatePkg, v47Base, clamp, padLays, wheelLayout, wheelMeshes, lookOf */
export function installRecorder() {
  const SEED = 7, HZ = 60, COUNTDOWN = 3, DRIVE = 20, EVERY = 6;
  const r3 = v => Math.round(v * 1000) / 1000, r6 = v => (v == null ? null : +v.toFixed(6));
  const reseed = () => { let s = SEED; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  let clock = 0, events = [], marks = 0, t = 0;
  performance.now = () => clock;

  // Sound off (it draws random numbers); messages, tyre marks and hits are written down.
  updateAudio = initAudio = prepareEngine = engBurst = v27MusicStart = () => {};
  const tap = (type, fn, pick) => function (...a) { events.push([r3(t), type, pick(a)]); return fn.apply(this, a); };
  toast = tap('toast', toast, a => String(a[0]));
  v26Sub = tap('note', v26Sub, a => String(a[0]));
  v27HitFx = tap('hit', v27HitFx, a => r3(a[1]));
  const mark = addMark; addMark = function () { marks++; return mark.apply(this, arguments); };

  // Follows the road, except for the fixed manoeuvres: a handbrake turn, a slide each way, a lift, a run off the road, a full stop.
  function driver(d) {
    const c = G, T = TRACK_DEFS[c.track], n = T.pts.length, sp = Math.hypot(c.vx, c.vy), q = trackQuery(T, c.x, c.y);
    const spc = T.len / n, at = k => T.pts[T.open ? Math.min(n - 1, q.mi + k) : (q.mi + k) % n];
    const p = at(Math.max(3, Math.round((60 + sp * 0.35) / spc)));
    let e = Math.atan2(p[1] - c.y, p[0] - c.x) - c.a; e = Math.atan2(Math.sin(e), Math.cos(e));
    let bend = 0;
    for (let k = 0; k * spc < 80 + sp * 0.9; k++) bend = Math.max(bend, Math.abs(T.kap[T.pts.indexOf(at(k))]));
    const want = Math.sqrt(130 / Math.max(bend, 1e-5));
    const o = { steer: r3(clamp(e * 2.2, -1, 1)), throttle: sp < want ? 1 : 0, brake: sp > want * 1.15 ? 0.7 : 0, hand: false, boost: false, clutch: false };
    if (d < 0) return o;
    if (d >= 5 && d < 5.4) Object.assign(o, { steer: 0.8, throttle: 0, brake: 0, hand: true });
    else if (d >= 5.4 && d < 6.6) Object.assign(o, { steer: 0.5, throttle: 1, brake: 0 });
    else if (d >= 6.6 && d < 8) Object.assign(o, { steer: -0.8, throttle: 0.9, brake: 0, hand: d < 6.9 });
    else if (d >= 8 && d < 9) Object.assign(o, { throttle: 0, brake: 0 });
    else if (d >= 11 && d < 12.5) Object.assign(o, { boost: true, clutch: d > 12 && d < 12.3, throttle: 1, brake: 0 });
    else if (d >= 13.5 && d < 16.5) Object.assign(o, { steer: 0.35, throttle: 1, brake: 0 });
    else if (d >= 16.5) Object.assign(o, { steer: 0, throttle: 0, brake: 1 });
    return o;
  }

  // A car file as the game reads it, without the 3D model.
  window.__car = pkg => {
    const car = JSON.parse(JSON.stringify(validatePkg(pkg)));
    delete car.bin;
    car.mesh = { wheels: car.mesh.wheels };
    return car;
  };

  // Where the wheels go for some looks, and the shapes of the wheel styles as totals per column of their vertices.
  window.__wheels = pkgs => {
    const r5 = v => +v.toFixed(5), looks = [{}, { rim: 20 }, { side: 6, wWid: 1.3 }, { wStyle: 'five' }, { rim: 24, side: 2, wStyle: 'dish', wWid: 0.7 }], layouts = [];
    for (const p of pkgs.map(validatePkg)) { CARS[p.uid] = carFromPkg(p); CARS[p.uid].wheels = p.mesh.wheels; v47Base(CARS[p.uid]); }
    for (const car of ['mustang', ...pkgs.map(p => p.uid)]) for (const look of looks) for (const ride of [0, 60]) {
      save.lookBy = { [car]: look };
      if (car === 'mustang') save.tune = { ride }; else save.tuneBy = { [car]: { ride } };
      const { ride: up, w } = wheelLayout(CARS[car], lookOf(CARS[car]));
      layouts.push({ car, look, ride, up: r5(up), wheels: w.map(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, r5(v)]))) });
    }
    glMesh = all => {
      const a = [], t = Array(12).fill(0), at = (k, j) => [all[k + j], all[k + j + 1], all[k + j + 2]].join();
      for (let k = 0; k < all.length; k += 36) if (new Set([at(k, 0), at(k, 12), at(k, 24)]).size === 3) a.push(...all.slice(k, k + 36)); // not the ones without area
      a.forEach((v, i) => { t[i % 12] += v * (1 + (i % 7)); });
      return [a.length / 12, ...t.map(v => +v.toFixed(2))];
    };
    const { rims, tyre } = wheelMeshes();
    return JSON.parse(JSON.stringify({ layouts, shapes: { ...rims, tyre: tyre(0.7) } }));
  };

  window.__record = def => {
    if (def.pkg) {
      const p = validatePkg(def.pkg);
      CARS[p.uid] = carFromPkg(p); v47Base(CARS[p.uid]);
    }
    if (def.like) for (const k in save) delete save[k];
    Object.assign(save, JSON.parse(JSON.stringify(def.save || {})));
    save.car = def.car; save.track = def.track; v27GM().mode = def.mode; refreshParams();
    const before = JSON.parse(JSON.stringify(save));
    events = []; marks = 0; t = 0; clock = 0;
    reseed();
    startSession();
    if (!G || G.track !== def.track || (G.car.id !== def.car)) throw new Error(`the game refused ${def.car} on ${def.track}`);
    reseed();
    const inputs = [], samples = [], n = (COUNTDOWN + DRIVE) * HZ, dt = 1 / HZ / def.split;
    let top = 0, off = 0;
    for (let k = 0; k < n; k++) {
      const u = def.like ? def.inputs[k] : driver((k - COUNTDOWN * HZ) / HZ);
      window.__input = u; inputs.push(u);
      for (let j = 0; j < def.split; j++) { clock += dt * 1000; t = k / HZ + (j + 1) * dt; step(dt); }
      top = Math.max(top, Math.hypot(G.vx, G.vy)); if (!G.on) off++;
      if ((k + 1) % EVERY === 0) samples.push({ t: r3((k + 1) / HZ), x: r6(G.x), y: r6(G.y), z: r6(G.z), a: r6(G.a), vx: r6(G.vx), vy: r6(G.vy), av: r6(G.av) });
    }
    if (G.over) throw new Error('the run ended early');
    const run = { car: def.car, track: def.track, mode: def.mode, save: before, seed: SEED, dt: 1 / HZ, split: def.split };
    if (def.like) run.inputsFrom = def.like; else run.inputs = inputs;
    Object.assign(run, { marks, score: r6(G.score), maxAngle: r6(G.maxAngle), samples, events });
    const hits = events.filter(e => e[1] === 'hit').length;
    return { run, stats: `top ${Math.round(top * 0.22)} mph, end ${(Math.hypot(G.vx, G.vy) * 0.22).toFixed(1)} mph, slide ${Math.round(G.maxAngle)} deg, off road ${(off / HZ).toFixed(1)} s, ${hits} hits, ${G.propsHit || 0} objects moved, air ${(G.maxAir || 0).toFixed(1)} s, ${marks} marks` };
  };

  // What you can hit on a track. Drift mode also puts out zone flags; they are the only difference between modes.
  window.__colliders = key => {
    const build = mode => {
      v27GM().mode = mode; delete SCENES[key];
      const T = prepTrack(key), finish = v27ColFinish; let R = null, solid = 0;
      v27ColFinish = function (a, b) { R = { b: b.b.slice(), c: b.c.slice() }; finish.apply(this, arguments); solid = T.colL.length; };
      try { buildScene(key); } finally { v27ColFinish = finish; }
      const props = (T._cap || []).map(q => ({ kind: q.D.kind, x: q.x, y: q.y, yaw: q.yb, hx: q.D.hx, hz: q.D.hz, h: q.D.h, m: q.D.m }));
      const out = { b: R.b, c: R.c, props };
      if (!T.pad) out.cones = T.cones;
      if (T._walls) out.walls = T._walls;
      const trunks = T.colL.slice(solid).map(o => [o.x, o.z, o.r]); // mountain roads: trees beside the road
      if (trunks.length) out.trunks = trunks;
      delete SCENES[key];
      return JSON.parse(JSON.stringify(out));
    };
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const drift = build('drift'), grip = build('ta');
    if (!same({ ...drift, props: drift.props.filter(p => p.kind !== 'zflag') }, grip)) throw new Error(`${key}: scenery differs between modes`);
    const T = TRACK_DEFS[key];
    if (T.pad) { // practice pads have layouts; only the painted lines and cones may differ
      const f = key === 'skid' ? 'padLayout' : 'mlLayout', old = save[f];
      for (const L of Object.keys(padLays(T))) { save[f] = L; if (!same(build('drift'), drift)) throw new Error(`${key}: scenery differs for layout ${L}`); }
      save[f] = old;
    }
    return drift;
  };
}
