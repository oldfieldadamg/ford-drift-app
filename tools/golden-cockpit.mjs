// Runs inside the live game's page (see golden.mjs): sizes and shapes of v4.8's cockpits, the interiors it finds in the 3D models, and how the dice swing.
/* global save, G, CARS, V32, VIN, v32Geo, v33Open, v35Seat, v32Build, v33Dials, v32Dice, v32Cam, v33Mirrors, vInFind, vInTris, vInAxis, glMesh, carFromPkg, validatePkg, cam */
export function installCockpitRecorder() {
  const r4 = v => +v.toFixed(4), round = v => (typeof v === 'number' ? r4(v) : Array.isArray(v) ? v.map(round) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, round(x)])) : v);
  // A shape as the number of its points and a sum over each of their 12 numbers.
  const total = list => { const a = [...list]; const t = Array(12).fill(0); a.forEach((v, i) => { t[i % 12] += v * (1 + (i % 7)); }); return [a.length / 12, ...t.map(v => +v.toFixed(2))]; };

  /** file: a car file with its model, or undefined for the Mustang. */
  window.__cockpit = file => {
    const pkg = file && validatePkg(file), car = file ? CARS[pkg.uid] = carFromPkg(pkg) : CARS.mustang;
    const draw = glMesh;
    glMesh = total;
    const wasIn = save.opts.cockpitIn;
    save.opts.cockpitIn = 'generic';
    const g = v32Build(car), { red, max, mesh, needle } = v33Dials(g, 7000), q = g.q;
    const shapes = { cab: g.cab, bonnet: g.bon, wheel: g.wheel, dice: g.d, string: g.str, glass: g.glass, dials: mesh, needle };
    save.opts.cockpitIn = wasIn;
    glMesh = draw;
    const { F, n } = vInTris(car), found = vInFind(car, F, n), w = found.wheel;
    const own = { why: found.why, ...(found.eye && { eye: found.eye, side: found.side, anchor: found.anchor, wheel: w && { at: w.c, size: w.e, axis: vInAxis(F, w.tris, w.c) } }) };
    return JSON.parse(JSON.stringify(round({ seat: v35Seat(car), q, mirrors: v33Mirrors(q), max, red, shapes, own })));
  };

  /** Where the driver looks and how the dice hang, over a made-up drive. */
  window.__dice = steps => {
    save.car = 'mustang';
    save.opts.cockpitIn = 'generic';
    V32.dice = null;
    V32.hy = 0;
    cam.shake = 0;
    const out = [], old = G;
    G = {};
    steps.forEach((c, i) => {
      Object.assign(G, c);
      v32Dice(G, 1 / 120);
      const v = v32Cam(G, CARS.mustang, 1 / 120);
      if (i % 20 === 19) out.push(round([V32.dice.d.flatMap(d => [d.f, d.s, d.sp]), v.eye, v.tgt, [...v.up]]));
    });
    G = old;
    return JSON.parse(JSON.stringify(out));
  };
}
