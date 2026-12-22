// Runs inside the live game's page (see golden.mjs). Uses the game's own global names.
/* global save, G, P, SCENES, TRACK_DEFS, CARS, v27GM, step, startSession, refreshParams, prepTrack, buildScene, trackQuery,
   carFromPkg, validatePkg, v47Base, v4pShift, $, clamp, padLays, wheelLayout, wheelMeshes, lookOf */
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
  // clean: only follows the road, for races and whole laps.
  function driver(d, clean) {
    const c = G, T = TRACK_DEFS[c.track], n = T.pts.length, sp = Math.hypot(c.vx, c.vy), q = trackQuery(T, c.x, c.y);
    const spc = T.len / n, at = k => T.pts[T.open ? Math.min(n - 1, q.mi + k) : (q.mi + k) % n];
    const p = at(Math.max(3, Math.round((60 + sp * 0.35) / spc)));
    let e = Math.atan2(p[1] - c.y, p[0] - c.x) - c.a; e = Math.atan2(Math.sin(e), Math.cos(e));
    let bend = 0;
    for (let k = 0; k * spc < 80 + sp * 0.9; k++) bend = Math.max(bend, Math.abs(T.kap[T.pts.indexOf(at(k))]));
    const want = Math.sqrt(130 / Math.max(bend, 1e-5));
    const o = { steer: r3(clamp(e * 2.2, -1, 1)), throttle: sp < want ? 1 : 0, brake: sp > want * 1.15 ? 0.7 : 0, hand: false, boost: false, clutch: false };
    if (d < 0 || clean) return o;
    if (d >= 5 && d < 5.4) Object.assign(o, { steer: 0.8, throttle: 0, brake: 0, hand: true });
    else if (d >= 5.4 && d < 6.6) Object.assign(o, { steer: 0.5, throttle: 1, brake: 0 });
    else if (d >= 6.6 && d < 8) Object.assign(o, { steer: -0.8, throttle: 0.9, brake: 0, hand: d < 6.9 });
    else if (d >= 8 && d < 9) Object.assign(o, { throttle: 0, brake: 0 });
    else if (d >= 11 && d < 12.5) Object.assign(o, { boost: true, clutch: d > 12 && d < 12.3, throttle: 1, brake: 0 });
    else if (d >= 13.5 && d < 16.5) Object.assign(o, { steer: 0.35, throttle: 1, brake: 0 });
    else if (d >= 16.5) Object.assign(o, { steer: 0, throttle: 0, brake: 1 });
    return o;
  }

  // The Drag Strip: gas and brake until the light, then flat out. react: seconds after green, less than 0 is a red light.
  function dragDriver(react) {
    const go = G.dg.left != null || G.dg.clk >= G.dg.green + react;
    return { steer: 0, throttle: 1, brake: go ? 0 : 1, hand: false, boost: false, clutch: false };
  }
  // Changes gear by hand near the limiter, and down again when slow. Every third shift is early.
  function shifter(shifts) {
    const { v4pS: S, v4pM: M } = G;
    if (S.sh > 0) return 0;
    if (S.g < M.N - 1 && S.x > (shifts.length % 3 === 2 ? 0.8 : 0.96)) return 1;
    return S.g > 0 && S.x < 0.4 ? -1 : 0;
  }
  // The other cars: bots, the opponent on the Drag Strip.
  const others = () => [...G.bots, ...(G.dg?.opp ? [G.dg.opp] : [])].map(b => [r6(b.x), r6(b.y), r6(b.a)]);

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

  // What the garage and the Tuning Bay say and do: per car and save, the physics numbers and the words on screen.
  window.__menu = pkgs => {
    for (const p of pkgs) { CARS[p.uid] = carFromPkg(validatePkg(p)); v47Base(CARS[p.uid]); }
    const words = html => { const d = document.createElement('div'); d.innerHTML = html; return d; }, copy = v => JSON.parse(JSON.stringify(v)), out = [];
    const numbers = b => Object.fromEntries(Object.entries(b).filter(([, v]) => ['number', 'string', 'boolean'].includes(typeof v)).map(([k, v]) => [k, typeof v === 'number' ? r6(v) : v]));
    for (const id of ['mustang', ...pkgs.map(p => p.uid)]) for (const [n, own] of [
      { },
      { up: { engine: 3, tires: 2, susp: 1, steer: 5, turbo: 1 }, rally: { [id]: 1 }, track: 'offroad' },
      { tune: { grip: 3.5, mass: 1500, ride: 40, soft: 0.8, awdF: 30, front: 45, power: 700 }, look: { tyre: 'rally' }, drive: 'awd', gm: 'ta' },
      { preset: { n: 'Mine', t: { grip: 5, stability: 0, bbias: 60 }, ty: 'semi' }, start: 'u:Mine', gm: 'race', track: 'suzuka' },
    ].entries()) {
      save.car = id;
      save.track = own.track || 'fair';
      save.up = own.up || {};
      save.rally = own.rally || {};
      save.lookBy = own.look ? { [id]: own.look } : {};
      save.driveBy = own.drive ? { [id]: own.drive } : {};
      save.tune = id === 'mustang' ? own.tune || {} : {};
      save.tuneBy = id === 'mustang' ? {} : { [id]: own.tune || {} };
      save.presets = own.preset ? { [id]: [own.preset] } : {};
      save.tuneTag = {};
      save.myTune = {};
      save.gm = { mode: own.gm || 'drift' };
      save.gmTune = own.start ? { race: own.start } : {};
      v27GM();
      v38State();
      const car = curCar(), item = { name: `${id} ${n}`, save: copy(save), P: numbers(effParams(car)), line: v48ChipInfo(car), figures: [...words(statBars()).querySelectorAll('span')].map(e => e.textContent), stars: v26Starter(car) };
      v38TuneUI();
      item.next = $('#v38n').textContent.replace(/TUNING BAY$/, '');
      if (n === 0) {
        const perf = words(v4pPerfHTML(car));
        item.perf = [...perf.querySelectorAll('tr')].slice(1).map(r => [...r.children].map(c => c.textContent));
        item.about = perf.lastChild.textContent;
      }
      v38Use(car, save.gmTune[v38Mode()] || 'mine');
      Object.assign(item, { used: numbers(effParams(car)), tags: copy(save.tuneTag), kept: copy(save.myTune) });
      out.push(item);
    }
    return copy(out);
  };

  // How a run in one of the modes stands at its end, and what the results screen says.
  function ending() {
    const c = G, d = c.dg, out = { time: r6(c.rt), pos: c.posN, laps: (c.lap?.laps || []).map(r6), order: c.bots.map(b => r3(b.dist || 0)) };
    if (c.lap?.laps.length) { const g = JSON.parse(localStorage.getItem(`frd_g|${c.car.id}|${c.track}`)); out.ghost = { t: r6(g.t), d: g.d }; }
    if (d) out.drag = { left: r6(d.left), rt: r6(d.rt), red: !!d.red, et: r6(d.et), trap: r6(d.trap), sp: d.sp, opp: d.opp ? [r6(d.opp.rt), r6(d.opp.et)] : null };
    if (c.v39) out.tandem = [r6(c.v39.tan), r6(c.v39.best), c.v39.b.state];
    if (c.over) out.results = { title: $('#ovTitle').textContent, rows: [...document.querySelectorAll('#ovStats .stat')].map(e => [...e.children].map(x => x.textContent)), credits: save.credits };
    return out;
  }

  window.__record = def => {
    for (const pkg of def.pkgs || []) {
      const p = validatePkg(pkg);
      CARS[p.uid] = carFromPkg(p); v47Base(CARS[p.uid]);
    }
    if (def.like) for (const k in save) delete save[k];
    const own = JSON.parse(JSON.stringify(def.save || {}));
    Object.assign(save, { ...own, opts: { ...save.opts, ...own.opts } });
    if (own.custom) window.__own(own.custom);
    save.car = def.car; save.track = def.track; v27GM().mode = def.mode; refreshParams();
    const before = JSON.parse(JSON.stringify(save));
    events = []; marks = 0; t = 0; clock = 0;
    reseed();
    const later = window.setTimeout, timers = []; // messages on a timer come at the same moment of the run every time
    if (def.modes) window.setTimeout = (f, ms) => { timers.push({ at: clock + ms - 1e-6, f }); return 0; };
    const date = Date.now;
    if (def.modes) Date.now = () => Math.floor(Math.random() * 65536); // the bots' skills come from the clock
    startSession();
    window.setTimeout = later; Date.now = date;
    if (!G || G.track !== def.track || (G.car.id !== def.car)) throw new Error(`the game refused ${def.car} on ${def.track}`);
    reseed();
    const inputs = [], samples = [], shifts = [], every = def.modes ? 30 : EVERY, n = (COUNTDOWN + (def.drive || DRIVE)) * HZ, dt = 1 / HZ / def.split;
    let top = 0, off = 0;
    for (let k = 0; k < n && !G.over; k++) {
      const u = def.like ? def.inputs[k] : def.mode === 'drag' ? dragDriver(def.react) : driver((k - COUNTDOWN * HZ) / HZ, def.clean);
      const shift = def.manual && k > 0 ? shifter(shifts) : 0;
      if (shift) { shifts.push([k, shift]); v4pShift(shift); }
      window.__input = u; inputs.push(u);
      for (let j = 0; j < def.split; j++) { clock += dt * 1000; t = k / HZ + (j + 1) * dt; step(dt); for (const m of timers.filter(m => m.at <= clock)) { timers.splice(timers.indexOf(m), 1); m.f(); } }
      top = Math.max(top, Math.hypot(G.vx, G.vy)); if (!G.on) off++;
      if ((k + 1) % every === 0) samples.push({ t: r3((k + 1) / HZ), x: r6(G.x), y: r6(G.y), z: r6(G.z), a: r6(G.a), vx: r6(G.vx), vy: r6(G.vy), av: r6(G.av), ...(def.modes && { others: others() }) });
    }
    if (G.over !== !!def.ends) throw new Error(def.ends ? 'the run did not end' : 'the run ended early');
    const run = { car: def.car, track: def.track, mode: def.mode, save: before, seed: SEED, dt: 1 / HZ, split: def.split };
    if (def.like) run.inputsFrom = def.like; else run.inputs = inputs;
    if (def.modes) Object.assign(run, { cars: def.cars, every, inputs: inputs.map(u => [u.steer, u.throttle, u.brake, +u.hand, +u.boost, +u.clutch]), shifts, end: ending() });
    Object.assign(run, { marks, score: r6(G.score), maxAngle: r6(G.maxAngle), samples, events });
    const hits = events.filter(e => e[1] === 'hit').length;
    return { run, stats: `top ${Math.round(top * 0.22)} mph, end ${(Math.hypot(G.vx, G.vy) * 0.22).toFixed(1)} mph, slide ${Math.round(G.maxAngle)} deg, off road ${(off / HZ).toFixed(1)} s, ${hits} hits, ${G.propsHit || 0} objects moved, air ${(G.maxAir || 0).toFixed(1)} s, ${marks} marks${def.modes ? `, ${JSON.stringify({ ...run.end, ghost: run.end.ghost?.d.length })}` : ''}` };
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
