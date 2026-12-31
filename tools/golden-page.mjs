// Runs inside the live game's page (see golden.mjs). Uses the game's own global names.
/* global save, SCENES, CARS, v27GM, prepTrack, buildScene, carFromPkg, validatePkg, v47Base, $, wheelLayout, wheelMeshes, lookOf */
export function installRecorder() {
  const r6 = v => (v == null ? null : +v.toFixed(6));
  performance.now = () => 0;
  updateAudio = initAudio = prepareEngine = engBurst = v27MusicStart = () => {}; // sound off: it draws random numbers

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

  // What you can hit on a track of the player's own.
  window.__colliders = key => {
    v27GM().mode = 'ta'; delete SCENES[key]; // Drift also puts out the flags of v4.8's drift zones
    const T = prepTrack(key), finish = v27ColFinish; let R = null, solid = 0;
    v27ColFinish = function (a, b) { R = { b: b.b.slice(), c: b.c.slice() }; finish.apply(this, arguments); solid = T.colL.length; };
    try { buildScene(key); } finally { v27ColFinish = finish; }
    const props = (T._cap || []).map(q => ({ kind: q.D.kind, x: q.x, y: q.y, yaw: q.yb, hx: q.D.hx, hz: q.D.hz, h: q.D.h, m: q.D.m }));
    const trunks = T.colL.slice(solid).map(o => [o.x, o.z, o.r]); // mountain roads: trees beside the road
    delete SCENES[key];
    return JSON.parse(JSON.stringify({ b: R.b, c: R.c, props, cones: T.cones, ...(T._walls && { walls: T._walls }), ...(trunks.length && { trunks }) }));
  };
}
