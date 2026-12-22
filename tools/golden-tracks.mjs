// Runs inside the live game's page (see golden.mjs): draws tracks with v4.8's own Track Builder and writes down what it makes of them.
/* global save, TB, FEAT, tbEl, tbSetMode, tbSyncType, tbRegen, tbSpec, tbSave, tbLoad, tbImport, tbExportObj, tbClearAll, tbPointerDown, tbPointerMove, tbPointerUp, tbUndo, tbDeletePoint, tbCloseLoop,
   tbSnap, tbPaint, tbHillUI, tbAutoTrace, v26TrackCode, registerCustom */
export function installTrackRecorder() {
  const copy = v => JSON.parse(JSON.stringify(v)), hint = () => tbEl('tbHint').textContent;

  // What the player does, one step at a time. The same list runs on the new builder (builder.test.js).
  let now = 0;
  const DO = {
    mode: m => tbSetMode(m), type(t) { const s = tbEl('tbType'); s.value = t; s.onchange({ target: s }); }, set(k, v) { TB.o[k] = v; },
    down(x, y, k = 1, touch = false, wait = 1000) { now += wait; const real = performance.now; performance.now = () => now; tbPointerDown([x, y], k, touch); performance.now = real; },
    move: (x, y) => tbPointerMove([x, y]), up: () => tbPointerUp(),
    brush(tool, size, str) { tbHillUI(); Object.assign(TB.brush, { tool, size, str }); }, paint(x, y, first) { tbPaint([x, y], !!first); },
    undo: () => tbUndo(), del: () => tbDeletePoint(), close: () => tbCloseLoop(), regen: () => tbRegen(),
  };
  const fresh = () => { TB.o = { width: 220, size: 60, minR: 200, smooth: 4, reverse: false, start: 0, open: false }; TB.hist = []; TB.mpp = null; TB.editId = null; tbHillUI(); TB.brush = { tool: 'raise', size: 60, str: 6 }; TB.lastTap = { t: 0, key: '' }; tbClearAll(); tbSyncType(); tbSetMode('click'); tbEl('tbName').value = ''; tbEl('tbTheme').value = 'fair'; tbEl('tbStars').value = '2'; };

  /** { tracks: { id: { name, theme, stars, steps } }, edits: { name: steps }, texts: { name: text }, image: [width, height, rgba of 450 x 300 as numbers from picture()] } */
  window.__tracks = async ({ tracks, edits, texts, taps, pixels }) => {
    save.opts.fctShare = false; // saving must not share
    const out = { tracks: {}, edits: {}, texts: {}, traces: [] };
    const state = () => copy({ pts: TB.pts, branches: TB.branches, closed: TB.closed, o: TB.o, jmp: TB.jmp || [], hills: !!TB.hm, mpp: TB.mpp, name: tbEl('tbName').value, theme: tbEl('tbTheme').value, stars: +tbEl('tbStars').value });
    for (const [id, t] of Object.entries(tracks)) {
      fresh();
      tbEl('tbName').value = t.name; tbEl('tbTheme').value = t.theme; tbEl('tbStars').value = String(t.stars);
      for (const [what, ...args] of t.steps) DO[what](...args);
      tbRegen();
      save.custom[id] = {}; TB.editId = id;
      tbSave(false);
      const spec = copy(save.custom[id]), gen = copy(TB.gen);
      if (!spec.raw) throw new Error(`${id}: ${hint()}`);
      const exported = copy(tbExportObj(spec));
      await v26TrackCode(false);
      const code = tbEl('tbIO').value;
      tbLoad(copy(spec), id);
      out.tracks[id] = { spec, again: copy(tbSpec()), exported, code, gen };
      delete save.custom[id];
    }
    for (const [name, steps] of Object.entries(edits)) { fresh(); out.edits[name] = steps.map(([what, ...args]) => { DO[what](...args); return JSON.parse(tbSnap()); }); }
    for (const [name, text] of Object.entries(texts)) { fresh(); tbImport(text); const failed = /^Import failed/.test(hint()); out.texts[name] = failed ? { failed: hint() } : state(); }
    for (const [x, y, tol] of taps) {
      fresh();
      const c = document.createElement('canvas'); c.width = 900; c.height = 600; // every pixel four times, so that halving it gives the same picture back
      const g = c.getContext('2d'), im = g.createImageData(900, 600);
      for (let j = 0; j < 600; j++) for (let i = 0; i < 900; i++) for (let q = 0; q < 4; q++) im.data[(j * 900 + i) * 4 + q] = pixels[((j >> 1) * 450 + (i >> 1)) * 4 + q];
      g.putImageData(im, 0, 0);
      TB.bg = c; TB.tol = tol;
      tbAutoTrace(x, y);
      out.traces.push({ tap: [x, y, tol], pts: copy(TB.pts), smooth: TB.o.smooth, said: hint() });
      TB.bg = null;
    }
    fresh();
    return out;
  };
  window.__own = specs => { for (const id in specs) { save.custom[id] = specs[id]; const g = registerCustom(id, specs[id]); if (!g.ok) throw new Error(g.err); } };
}
