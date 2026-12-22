// Runs inside the live game's page (see golden.mjs): opens models with v4.8's own Car Workshop and writes down what it makes of them.
/* global parseGLTFFile, parseOBJ, parseSTL, assignRoles, guessSetup, processModel, validatePkg, srcFromPkg, v31TrackId */
export function installWorkshopRecorder() {
  const r4 = v => Math.round(v * 1e4) / 1e4;
  function tell(src, set) {
    let b;
    try { b = processModel(src, set); } catch (e) { return { failed: e.message }; }
    return { dims: [b.dims.len, b.dims.wid, b.dims.h].map(r4), wheels: b.wheels.map(w => [w.x, w.y, w.z, w.r, w.front].map(r4)), triangles: b.parts.map(p => p.idx.length / 3), how: b.wheels.length ? /found by (part names|shape)/.exec(b.wheelMsg)[1] : null };
  }
  const old = ({ length, wheels, ...s }) => ({ ...s, ...(length && { lengthM: length }), ...(wheels && { wheelMode: wheels, wheels: wheels !== 'off' }) });
  const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));

  /** models: { name: { files: { name: base64 }, sets } }, cars: { name: car file }. */
  window.__workshop = async ({ models, cars }) => {
    const out = {};
    for (const [name, { files, sets }] of Object.entries(models)) {
      const all = Object.entries(files).map(([n, d]) => new File([bytes(d)], n)), [main, extra] = all;
      const src = /obj$/.test(main.name) ? parseOBJ(await main.text(), extra ? await extra.text() : null) : /stl$/.test(main.name) ? parseSTL(await main.arrayBuffer()) : await parseGLTFFile(main, new Map());
      assignRoles(src);
      const g = guessSetup(src);
      out[name] = { guess: [g.fwd, g.up, g.lengthM], mats: src.mats.map(m => [m.name, m.role, m.tris, ...(m.avg || m.color).map(v => Math.round(v * 1000) / 1000)]), built: sets.map(s => tell(src, { ...g, detail: 0, wheels: true, ...old(s) })) };
    }
    for (const [name, file] of Object.entries(cars)) {
      const p = validatePkg(file), src = srcFromPkg(p), set = { fwd: '+x', up: '+y', lengthM: p.dims.len / 10, detail: 0, wheels: true };
      out[name] = { built: ['auto', 'shape', 'names'].map(wheels => tell(src, { ...set, wheelMode: wheels })) };
    }
    out.trackId = v31TrackId('some.pack', 'k1'); // a pack's track keeps its id
    return JSON.parse(JSON.stringify(out));
  };
}
