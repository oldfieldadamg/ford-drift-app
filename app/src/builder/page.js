// The Track Builder's page: the drawing with its tools, and the controls beside it (side.js). The rules are in sketch.js.
import './builder.css';
import { ask } from '../ui/ask.js';
import { button, el } from '../ui/dom.js';
import { drawSketch } from './draw.js';
import { openDraft, saveDraft } from './draft.js';
import { BRUSHES } from './hills.js';
import { SIZE, far } from './lines.js';
import { pickPlace } from './map.js';
import { TOO_BIG, readTrack } from './read.js';
import { fileName, findCode, openCode, trackCode, trackFile } from './share.js';
import { resultOf, sidePanel } from './side.js';
import { MODES, createSketch } from './sketch.js';
import { PIXELS, traceRoad } from './trace.js';

const SETTLE = 90, KEEP = 2500; // milliseconds until the road is made again, and between two drafts

/**
 * root: #builder in index.html. storage: localStorage, or nothing.
 * game: { tracks, custom } of the sim in use (getters), keep(id, spec) and remove(id) (promises), test(spec), drive(id), closed(), car(code): a car's share code was pasted, saved(id), share(id), unshare(id): promises of what to say, community(): show the shared tracks }.
 */
export function createBuilder(root, game, storage) {
  const hint = el('p.hint', { role: 'status' }), say = text => { hint.textContent = text; };
  const s = createSketch(say), back = { image: null, strength: 0.65, tolerance: 34 }, canvas = el('canvas', { width: SIZE[0], height: SIZE[1], 'aria-label': 'Drawing of the track' });
  let trail = null, finger = null, tracing = false, pasted = '', drawn = -1, moved = 0, kept = '', drafted = 0, asked = 0, started = false;

  const select = (label, key, options, onchange) => { const e = el('select', { key, 'aria-label': label }, Object.entries(options).map(([v, t]) => el('option', { value: v }, t))); e.onchange = () => onchange(e.value); return e; };
  const mode = select('What tapping does', 'b-mode', MODES, m => { if (m === 'branch' && !s.good) { s.setMode('click'); say(`Finish the ${s.stage ? 'stage' : 'loop'} first, then add routes.`); } else { s.setMode(m); say(s.help()); } });
  const type = select('Kind of track', 'b-type', { loop: 'Circuit', stage: 'Stage (A to B)' }, t => { s.setType(t === 'stage'); redraw(); });
  const undo = button('UNDO', { key: 'b-undo', onclick: () => { s.undo(); redraw(); } }), cut = button('DELETE POINT', { key: 'b-cut', onclick: () => s.removePoint() }), close = button('CLOSE LOOP', { key: 'b-close', onclick: () => s.close() });
  const strength = el('input', { type: 'range', key: 'b-force', min: 1, max: 20, step: 1, 'aria-label': 'Strength of the brush' }), size = el('input', { type: 'range', key: 'b-brush', min: 20, max: 200, step: 5, 'aria-label': 'Size of the brush' }), height = el('output');
  strength.oninput = () => { s.brush.str = +strength.value; };
  size.oninput = () => { s.brush.size = +size.value; };
  const tools = Object.entries(BRUSHES).map(([k, t]) => button(t, { key: `b-tool-${k}`, onclick: () => { s.brush.tool = k; s.changed(); } }));
  const brush = el('div.brush', {}, tools, button('CLEAR HILLS', { key: 'b-flat', onclick: () => s.flatten() }), el('label', {}, 'Size', size), el('label', {}, 'Strength', strength), height);
  const result = el('div.result', { 'aria-live': 'polite' }), side = el('div.page', { tabIndex: -1 }), test = button('TEST DRIVE', { key: 'b-test', title: 'Drive it now, without saving', onclick: tryIt }), save = button('SAVE', { key: 'b-save', onclick: keep }, 'main');
  save.dataset.first = '';
  root.append(
    el('div.work', {}, el('div.bar', { role: 'group', 'aria-label': 'Tools' }, mode, type, undo, cut, close), brush, el('div.paper', {}, canvas), hint),
    el('div.beside', {}, el('header', {}, button('\u2039 BACK', { key: 'b-back', onclick: leave }), el('h1', {}, 'Track Builder'), test, save), side));

  const own = () => { const { good, broken } = game.tracks; return [...Object.keys(good), ...Object.keys(broken)].map(id => ({ id, name: String(game.custom[id]?.name || 'Track without a name'), stage: !!game.custom[id]?.opts?.open, broken: broken[id], shared: !!game.custom[id]?.sh, from: game.custom[id]?.comm?.author })); };
  function redraw() {
    const focus = side.contains(document.activeElement) && document.activeElement.dataset.key, y = side.scrollTop;
    side.replaceChildren(...sidePanel({ sketch: s, back, own: own(), act, pasted, tracing, result }).flat().filter(Boolean));
    side.scrollTop = y;
    if (focus) side.querySelector(`[data-key="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
    drawn = -1;
  }
  const content = () => JSON.stringify([s.spec(), s.closed]);
  const settled = () => { if (s.stale) s.regen(); };
  const unsaved = () => (s.pts.length > 0 || s.branches.length > 0) && content() !== kept;
  /** Before something takes the place of a drawing that is not saved. */
  const mayGo = async () => !unsaved() || !!(await ask({ title: 'Replace the drawing?', detail: 'It has changes that are not saved.', ok: 'REPLACE IT', danger: true }));
  const failed = e => { console.info(e); say(e.message); };

  function openTrack(id) {
    s.open(structuredClone(game.custom[id]), id);
    kept = content();
    redraw();
    say(`Opened \u201c${s.name}\u201d. ${s.help()}`);
  }
  /** pasted text, a file or a code: { text, kind }. */
  async function importText(text) {
    const code = findCode(text), mine = ++asked;
    try {
      let from = text;
      if (code) {
        const opened = await openCode(code);
        if (opened.kind !== 'T') { leave(); game.car(code); return; }
        from = opened.text;
      }
      const read = readTrack(from);
      if (mine !== asked) return;
      s.take(read);
      redraw();
      say(`${read.geo ? `GPS route of ${(read.geo.len / 1000).toFixed(2)} km` : `${read.pts.length} points`} imported${read.branches.length ? `, with ${read.branches.length} extra route${read.branches.length > 1 ? 's' : ''}` : ''}. ${s.help()}`);
    } catch (e) { failed(e); }
  }
  async function keep() {
    settled();
    if (!s.good) { say(s.gen?.err || (s.stage ? 'Finish the stage first.' : 'Draw a loop and close it first.')); return; }
    const id = s.id && Object.hasOwn(game.custom, s.id) ? s.id : `c${Date.now().toString(36)}`;
    try { await game.keep(id, s.spec()); } catch (e) { failed(e); return; }
    s.id = id;
    if (!s.name.trim()) s.name = s.spec().name;
    kept = content();
    draft(true);
    redraw();
    say(`Saved \u201c${s.name.trim()}\u201d. It is on the DRIVE page, and under My tracks here.`);
    const more = await game.saved(id);
    if (more && root.isConnected) { redraw(); say(more); }
  }
  function tryIt() {
    settled();
    if (!s.good) { say(s.gen?.err || (s.stage ? 'Finish the stage first.' : 'Draw a loop and close it first.')); return; }
    draft(true);
    const spec = s.spec();
    game.test({ ...spec, name: `${spec.name} (test drive)`, desc: 'Test drive' });
  }
  function draft(now = false) {
    const t = performance.now();
    if (!started || (!now && (t - drafted < KEEP || drafted > moved || s.dragging))) return;
    drafted = t;
    saveDraft(storage, unsaved() ? { spec: s.spec(), closed: s.closed, editId: s.id, name: s.name } : null);
  }
  function leave() { settled(); draft(true); root.hidden = true; game.closed(); }

  const act = {
    text(t) { pasted = t; }, importText, drive: id => game.drive(id),
    async edit(id) { if (await mayGo()) openTrack(id); },
    async fresh() { if (!(await mayGo())) return; s.fresh(); kept = ''; redraw(); say(s.help()); },
    async ddc() { const t = (await import('../../data/ddc-outline.json')).default; if (!(await mayGo())) return; s.take({ pts: t.points, meta: t }); redraw(); say('The outline of the DDC Handling Track, to change as you like.'); },
    async remove(id) {
      if (!(await ask({ title: `Delete \u201c${game.custom[id]?.name || 'this track'}\u201d?`, detail: `Its best times stay, but the track is gone.${game.custom[id]?.sh ? ' It stays in Community tracks; UNSHARE takes it out there.' : ''}`, ok: 'DELETE', danger: true }))) return;
      await game.remove(id);
      if (s.id === id) { s.id = null; kept = ''; }
      redraw();
      say('Track deleted.');
    },
    async share(id, on) { say(on ? 'Sharing\u2026' : 'Taking it out of Community tracks\u2026'); const text = await (on ? game.share(id) : game.unshare(id)); redraw(); say(text); },
    community() { leave(); game.community(); },
    async file(f) { if (f.size > TOO_BIG) { say('That file is too big for a track.'); return; } importText(await f.text()); },
    exportFile(id) {
      settled();
      if (!id && !s.ready) { say('Finish a track first, or export one under My tracks.'); return; }
      const spec = id ? game.custom[id] : s.spec(), a = el('a', { download: fileName(spec.name), href: URL.createObjectURL(new Blob([JSON.stringify(trackFile(spec))], { type: 'application/json' })) });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      say(`Exported as ${a.download}. v4.8 can open it too.`);
    },
    async code(link) {
      settled();
      if (!s.good) { say('Finish the track first, then share it.'); return; }
      const code = await trackCode(s.spec());
      pasted = link ? `${location.origin}${location.pathname}#frd=${code}` : code;
      const copied = await navigator.clipboard?.writeText(pasted).then(() => true, () => false);
      redraw();
      say(`${copied ? `The share ${link ? 'link' : 'code'} is copied` : 'Copy it from the text box'}. ${link ? 'Whoever opens it gets the track in their Track Builder.' : 'Paste it into the text box here or in v4.8.'}`);
    },
    surface(v) {
      s.set('surf', v);
      if (v === 'dirt') { if (s.o.jumps === 'none') s.o.jumps = 'some'; if (s.theme !== 'dirt') { s.theme = 'dirt'; say('The scenery is now off-road too. Change it under Scenery if you like.'); } }
      redraw();
    },
    picture(f) {
      const image = new Image(), url = URL.createObjectURL(f);
      image.onload = () => {
        const c = el('canvas', { width: SIZE[0], height: SIZE[1] }), g = c.getContext('2d'), k = Math.min(SIZE[0] / image.width, SIZE[1] / image.height), w = image.width * k, h = image.height * k;
        g.fillStyle = '#0b1424';
        g.fillRect(0, 0, ...SIZE);
        g.drawImage(image, (SIZE[0] - w) / 2, (SIZE[1] - h) / 2, w, h);
        URL.revokeObjectURL(url);
        behind(c, null);
        say('Now tap points along the road, or press AUTO-TRACE and tap the road.');
      };
      image.onerror = () => { URL.revokeObjectURL(url); say('That picture could not be opened. Try a PNG or JPG.'); };
      image.src = url;
    },
    async map() {
      const place = await pickPlace();
      if (!place || !(await mayGo())) return;
      s.clear();
      kept = '';
      behind(place.image, place.mpp);
      say('Tap points along the road all the way round, then tap the green start point.');
    },
    noPicture() { back.image = null; tracing = false; s.mpp = null; redraw(); say(s.help()); },
    trace() { tracing = !tracing; redraw(); say(tracing ? 'Tap the middle of the road in the picture.' : s.help()); },
  };
  function behind(image, mpp) { back.image = image; s.mpp = mpp; if (!s.pts.length) s.setMode('click'); redraw(); }
  function trace(p) {
    tracing = false;
    const c = el('canvas', { width: PIXELS[0], height: PIXELS[1] }), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(back.image, 0, 0, ...PIXELS);
    try {
      const { pts, closed } = traceRoad(g.getImageData(0, 0, ...PIXELS).data, p, back.tolerance);
      s.drawn(pts, 5);
      s.id = null;
      say(`${closed ? 'Found a loop' : 'Found a line; its ends are joined'}. Check that it follows the right road, and drag points where it does not.`);
    } catch (e) { failed(e); }
    redraw();
  }

  // The pointer. The drawing keeps its shape inside the canvas, with a margin above and below or left and right.
  const scale = () => { const r = canvas.getBoundingClientRect(), k = Math.min(r.width / SIZE[0], r.height / SIZE[1]) || 1; return { k, x: r.left + (r.width - SIZE[0] * k) / 2, y: r.top + (r.height - SIZE[1] * k) / 2 }; };
  const spot = e => { const { k, x, y } = scale(); return [Math.max(0, Math.min(SIZE[0], (e.clientX - x) / k)), Math.max(0, Math.min(SIZE[1], (e.clientY - y) / k))]; };
  const showHeight = p => { height.textContent = `Here: ${Math.round(s.heightAt(p) / 10)} m`; };
  canvas.onpointerdown = e => {
    if (finger != null || e.button > 0) return;
    e.preventDefault();
    document.activeElement?.blur();
    const p = spot(e);
    if (tracing) { trace(p); return; }
    let follow = true;
    if (s.mode === 'free') trail = [p]; else follow = s.down(p, (e.pointerType === 'mouse' ? 13 : 22) / scale().k, performance.now());
    if (s.mode === 'hills') showHeight(p);
    drawn = -1;
    if (follow) { finger = e.pointerId; canvas.setPointerCapture(e.pointerId); }
  };
  canvas.onpointermove = e => {
    if (e.pointerId !== finger) return;
    const p = spot(e);
    if (!trail) { s.move(p); if (s.mode === 'hills') showHeight(p); } else if (far(p, trail.at(-1)) > 5) { trail.push(p); drawn = -1; }
  };
  canvas.onpointerup = canvas.onpointercancel = e => {
    if (e.pointerId !== finger) return;
    finger = null;
    const line = trail;
    trail = null;
    drawn = -1;
    if (!line) { s.up(); return; }
    if (line.length < 8) { say(`That was too short. Drag to draw a whole ${s.stage ? 'stage' : 'loop'}.`); return; }
    s.drawn(line);
    redraw();
    say(`Your line now has ${s.pts.length} points. ${s.help()}`);
  };
  canvas.oncontextmenu = e => e.preventDefault();
  window.addEventListener('keydown', e => {
    if (root.hidden || document.querySelector('dialog[open]') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if ((e.code === 'Delete' || e.code === 'Backspace') && s.sel) { e.preventDefault(); s.removePoint(); }
    if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey) && !e.shiftKey) { e.preventDefault(); s.undo(); redraw(); }
  });

  function sync() {
    mode.value = s.mode;
    type.value = s.stage ? 'stage' : 'loop';
    close.textContent = s.stage ? 'FINISH STAGE' : 'CLOSE LOOP';
    close.disabled = s.closed;
    cut.hidden = close.hidden = s.mode !== 'click';
    cut.disabled = !s.sel;
    undo.disabled = !s.canUndo;
    brush.hidden = s.mode !== 'hills';
    tools.forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(BRUSHES)[i] === s.brush.tool));
    size.value = s.brush.size;
    strength.value = s.brush.str;
    test.disabled = save.disabled = !s.good && !s.stale;
  }
  let shownFor;
  return {
    sketch: s,
    get open() { return !root.hidden; },
    leave,
    /** id: a track of the player's, code: from a shared link, note: what to say, for example after a test drive. Without any, the drawing is as it was left. */
    async show({ id, code, note } = {}) {
      root.hidden = false;
      if (!started) {
        started = true;
        const old = openDraft(storage);
        s.fresh();
        if (old) try { s.open(old.spec, Object.hasOwn(game.custom, old.editId || '') ? old.editId : null, old.closed !== false); s.name = String(old.name ?? s.name); say(`Your unsaved drawing is back. ${s.help()}`); } catch (e) { console.info(e); s.fresh(); }
        else say(s.help());
      }
      redraw();
      sync();
      save.focus({ preventScroll: true });
      if (note) say(note);
      if (id && id === s.id) say(`This is \u201c${s.name}\u201d as you left it. ${s.help()}`); else if (id && await mayGo()) openTrack(id);
      if (code && await mayGo()) await importText(code);
    },
    /** Once per picture while the page is open. */
    frame() {
      const now = performance.now();
      if (drawn !== s.version) {
        const dots = Math.max(1, Math.min(2, scale().k * (window.devicePixelRatio || 1)));
        if (canvas.width !== Math.round(SIZE[0] * dots)) { canvas.width = Math.round(SIZE[0] * dots); canvas.height = Math.round(SIZE[1] * dots); }
        drawSketch(canvas, s, { back: back.image && back, trail });
        sync();
        if (shownFor !== s.gen || !s.gen) { result.replaceChildren(...resultOf(s).filter(Boolean)); shownFor = s.gen; }
        if (drawn !== -1) moved = now;
        drawn = s.version;
      } else if (s.stale && now - moved > SETTLE) s.regen();
      draft();
    },
    /** The page is about to be closed. */
    flush() { if (started) draft(true); },
  };
}
