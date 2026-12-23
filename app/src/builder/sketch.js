// The drawing of a track and everything that can be done to it, without a screen. It works like v4.8's Track Builder (builder.test.js compares them).
import { TRACK_THEMES } from '../physics/track-data.js';
import { FEAT } from '../physics/terrain.js';
import { genTrack } from '../physics/track-gen.js';
import { clamp } from '../physics/util.js';
import { GRID, dab, heightAt, hillsIn, hillsOut } from './hills.js';
import { SIZE, curve, far, fitInto, hitLine, hitPoint, onLine, tenth, toHandles } from './lines.js';

export const MODES = { free: 'Draw freehand', click: 'Edit points', branch: 'Add a route', jump: 'Place jumps, mud, water', hills: 'Sculpt hills' };
export const JUMPS = ['table', 'crest', 'whoops', 'mud', 'water'];
const START = { width: 220, size: 60, minR: 200, smooth: 4, reverse: false, start: 0, open: false };
const LIMITS = { width: [120, 360], size: [20, 100], minR: [80, 600], smooth: [0, 10], start: [0, 100] };
const KNOWN = ['name', 'theme', 'stars', 'raw', 'branches', 'handles', 'bh', 'opts', 'hm', 'jmp', 'desc'];
const pairs = list => list.map(p => [p[0], p[1]]);

/** say(text): what the player should know or do next. */
export function createSketch(say = () => {}) {
  // pts: points of the road, branches: points of the other routes, route: the one being drawn, sel: { b, i } the point picked, gen: the road from genTrack
  const s = { name: '', theme: 'fair', stars: 2, id: null, mode: 'free', brush: { tool: 'raise', size: 60, str: 6 }, mpp: null, stale: false, version: 0 };
  let before = [], drag = null, moved = false, tap = { t: 0, key: '' }, kept = null, level = 0;
  const blank = () => { Object.assign(s, { pts: [], branches: [], route: null, closed: false, gen: null, sel: null, hills: null, jumps: [] }); kept = null; };
  const reset = () => { blank(); s.o = { ...START, surf: 'asphalt', jumps: 'none' }; };
  reset();

  const stage = () => !!s.o.open, word = () => (stage() ? 'stage' : 'loop'), ready = () => s.closed && s.pts.length >= (stage() ? 2 : 4);
  const listOf = b => (b < 0 ? s.pts : s.branches[b]), line = () => curve(s.pts, s.closed && !stage());
  const shape = () => JSON.stringify([s.pts, s.branches, s.closed, stage()]);
  const asKept = () => kept && kept.shape === shape(); // a track that was opened and not touched keeps its road to the last digit
  const raw = () => (asKept() ? kept.raw : line()), routes = () => (asKept() ? kept.branches : s.branches.filter(b => b.length >= 2).map(b => curve(b, false)));
  const snapshot = () => JSON.stringify({ p: s.pts, b: s.branches, c: s.closed, o: s.o.open, j: s.jumps, h: s.hills ? Array.from(s.hills, v => Math.round(v * 10) / 10) : null });
  /** whole: the drawing is about to be replaced, so UNDO has to know which track it was too. */
  const remember = whole => { before.push({ shot: snapshot(), ...(whole && { id: s.id, kept }) }); if (before.length > 50) before.shift(); };
  const changed = () => { s.version++; };

  /** Makes the road again. */
  function regen() {
    s.stale = false;
    s.gen = null;
    if (ready()) {
      if (!asKept()) { const road = line(); for (const b of s.branches) for (const i of [0, b.length - 1]) b[i] = onLine(road, b[i])?.p || b[i]; }
      s.gen = genTrack(raw(), { ...s.o, branches: routes() });
    }
    changed();
  }
  function setMode(mode) { Object.assign(s, { mode: Object.hasOwn(MODES, mode) ? mode : 'click', route: null, sel: null }); changed(); }
  function fromLine(points) { Object.assign(s, { pts: toHandles(points, stage()), closed: true }); setMode('click'); }
  const good = () => ready() && s.gen?.ok;

  function help() {
    if (s.mode === 'free') return `Press and drag to draw ${stage() ? 'the stage from start to finish' : 'one loop'}. When you let go, it turns into points that you can move.`;
    if (s.mode === 'jump') return 'Tap the red line to place a jump. Tap a jump to change its kind; after the last kind it is removed.';
    if (s.mode === 'hills') return 'Drag to raise or lower the ground: blue is low, red is high. The road follows the hills.';
    if (s.mode === 'branch') return s.route ? 'Tap to shape the route, then tap the main road again to join it.' : 'Tap the main road where the shortcut or other route should leave it.';
    if (!ready()) return stage() ? 'Tap to place points from start to finish, then press FINISH STAGE.' : 'Tap to place points around the track. Tap the green start point to close the loop.';
    return 'Drag a point to move it. Tap the line to add one. Tap a point twice to remove it.';
  }
  function close() {
    if (s.mode !== 'click') setMode('click');
    if (s.closed) { say(stage() ? 'The stage is already finished.' : 'The loop is already closed.'); return; }
    const need = stage() ? 2 : 4;
    if (s.pts.length < need) { say(`Place at least ${need} points first.`); return; }
    remember();
    Object.assign(s, { closed: true, sel: null });
    regen();
    say(`${stage() ? 'Stage finished' : 'Loop closed'}. ${help()}`);
  }
  function removePoint() {
    if (!s.sel) { say('Tap a point first, or tap a point twice to remove it.'); return; }
    const { b, i } = s.sel, list = listOf(b);
    if (!list) return;
    remember();
    if (b >= 0 && (i === 0 || i === list.length - 1 || list.length <= 2)) { s.branches.splice(b, 1); say('Route deleted.'); } else {
      const need = b < 0 && s.closed ? (stage() ? 2 : 4) : 0;
      if (b < 0 && list.length <= need) { before.pop(); say(`A ${word()} needs at least ${need} points.`); return; }
      list.splice(i, 1);
      say(b < 0 ? 'Point deleted.' : 'Route point deleted.');
    }
    s.sel = null;
    regen();
  }
  function undo() {
    if (s.route) { s.route.pop(); if (!s.route.length) s.route = null; changed(); say(s.route ? 'Route point removed.' : 'Route cancelled.'); return; }
    const last = before.pop();
    if (!last) { say('Nothing to undo.'); return; }
    const d = JSON.parse(last.shot);
    if ('kept' in last) { s.id = last.id; kept = last.kept; }
    Object.assign(s, { pts: d.p, branches: d.b, closed: d.c, jumps: d.j, hills: d.h && Float32Array.from(d.h), sel: null });
    s.o.open = !!d.o;
    regen();
    say('Undone.');
  }

  function tapJump(p, r) {
    const at = s.jumps.findIndex(j => far(j.p, p) < r);
    if (at >= 0) {
      remember();
      const next = JUMPS[JUMPS.indexOf(s.jumps[at].ty) + 1];
      if (next) { s.jumps[at].ty = next; say(`Changed to ${FEAT[next].n.toLowerCase()}. Tap again for the next kind.`); } else { s.jumps.splice(at, 1); say('Jump removed.'); }
    } else {
      if (!good()) { say(`Finish the ${word()} first, then place jumps on it.`); return; }
      const on = onLine(line(), p);
      if (!on || on.d > r * 1.8) { say('Tap on the red line to place a jump there.'); return; }
      remember();
      s.jumps.push({ p: [Math.round(on.p[0]), Math.round(on.p[1])], ty: 'table' });
      say('Tabletop jump placed. Tap it again for a crest, whoops, a mud pit or a water splash, then once more to remove it.');
    }
    changed();
  }
  function tapRoute(p, r) {
    if (!good()) { setMode('click'); say(`Finish the ${word()} first, then add routes.`); return; }
    const on = onLine(line(), p);
    if (!s.route) {
      if (on.d > r * 1.6) { say('Start the route on the main road: tap on the red line.'); return; }
      s.route = [on.p];
    } else if (on.d < r && far(on.p, s.route[0]) > 40) {
      remember();
      s.branches.push([...s.route, on.p]);
      s.route = null;
      regen();
      say(`Route added (${s.branches.length} in total). Tap the main road to start another.`);
      return;
    } else s.route.push(p);
    changed();
    say(help());
  }
  function paint(p, first) {
    if (first) { remember(); level = heightAt(s.hills, p); }
    s.hills ||= new Float32Array(GRID.W * GRID.H);
    dab(s.hills, p, s.brush, level);
    changed();
  }
  /** A finger or the mouse goes down at p. r: how far from a point still counts. now: milliseconds. Says whether to follow the pointer. */
  function down(p, r, now) {
    if (s.mode === 'jump') { tapJump(p, r); return false; }
    if (s.mode === 'hills') { paint(p, true); return true; }
    if (s.mode === 'branch') { tapRoute(p, r); return false; }
    const hit = hitPoint(s, p, r);
    if (hit) {
      const key = `${hit.b}:${hit.i}`;
      if (tap.key === key && now - tap.t < 380) { tap = { t: 0, key: '' }; s.sel = hit; removePoint(); return false; }
      tap = { t: now, key };
      if (!s.closed && hit.b < 0 && hit.i === 0 && !stage() && s.pts.length >= 4) { close(); return false; }
      remember();
      s.sel = drag = hit;
      moved = false;
      changed();
      return true;
    }
    if (s.closed) {
      const on = hitLine({ ...s, open: stage() }, p, r);
      s.sel = null;
      changed();
      if (!on) { say(help()); return false; }
      remember();
      listOf(on.b).splice(on.seg + 1, 0, [p[0], p[1]]);
      s.sel = drag = { b: on.b, i: on.seg + 1 };
      moved = s.stale = true;
      say('Point added. Drag it into place.');
      return true;
    }
    remember();
    s.pts.push([p[0], p[1]]);
    changed();
    say(s.pts.length < 3 ? `Tap ${stage() ? 'from the start towards the finish' : 'around the track'} to place points (${s.pts.length} so far).` : `${s.pts.length} points. Go on, then ${stage() ? 'press FINISH STAGE' : 'tap the green start point or press CLOSE LOOP'}.`);
    return false;
  }
  function move(p) {
    if (s.mode === 'hills') { paint(p); return; }
    const list = drag && listOf(drag.b);
    if (!list?.[drag.i]) return;
    list[drag.i] = [clamp(p[0], 0, SIZE[0]), clamp(p[1], 0, SIZE[1])];
    moved = true;
    s.stale = ready();
    changed();
  }
  function up() {
    if (s.mode === 'hills') { say(`Hills changed. ${help()}`); return; }
    if (!drag) return;
    drag = null;
    if (!moved) { before.pop(); say('Point picked. Drag it, or press DELETE POINT.'); return; }
    regen();
  }

  function setType(open) {
    if (open === stage()) return;
    remember();
    s.o.open = open;
    if (!open && s.pts.length < 4) s.closed = false;
    regen();
    say(open ? `A stage goes from A to B: the first point is the start, the last one the finish. ${help()}` : `The circuit joins back to its start. ${help()}`);
  }
  /** A line drawn in one go, or traced from a picture. */
  function drawn(points, smooth = 0) {
    remember(true);
    blank();
    fromLine(points);
    s.o.smooth = Math.max(s.o.smooth, smooth);
    regen();
  }

  /** The track for the save, as v4.8 stores it. */
  function spec() {
    const g = s.gen, n = g?.branches?.length;
    return {
      ...kept?.extra, name: s.name.trim().slice(0, 40).trim() || 'My Track', theme: s.theme, stars: s.stars, raw: raw().map(tenth), branches: routes().map(b => b.map(tenth)), handles: s.pts.map(tenth), bh: s.branches.map(b => b.map(tenth)),
      opts: { ...s.o }, hm: hillsOut(s.hills), jmp: s.jumps.map(j => ({ p: [...j.p], ty: j.ty })),
      ...(g?.ok && { desc: asKept() && kept.o === JSON.stringify(s.o) ? kept.desc : `${stage() ? 'Point-to-point stage, about ' : 'Custom circuit. Lap about '}${Math.round(g.len / 10)} m, tightest corner about ${Math.round(g.minR)}.${n ? ` ${n} shortcut${n > 1 ? 's' : ''} / alternate route${n > 1 ? 's' : ''}.` : ''}` }),
    };
  }
  /** Opens a track from the save. id: where to keep it again; none for a new one. finished: false for a draft whose loop is still open. */
  function open(track, id = null, finished = true) {
    reset();
    before = [];
    Object.assign(s, { id, mpp: null, name: String(track.name || 'My Track'), theme: Object.hasOwn(TRACK_THEMES, track.theme) ? track.theme : 'fair', stars: clamp(track.stars | 0, 1, 3) });
    const surf = track.opts?.surf || (track.theme === 'dirt' ? 'dirt' : 'asphalt');
    s.o = { ...START, ...track.opts, surf, jumps: track.opts?.jumps || (surf === 'dirt' ? 'some' : 'none') };
    const list = v => (Array.isArray(v) ? v : []), old = list(track.handles).length < 2 && finished;
    if (old) s.pts = toHandles(pairs(track.raw), stage()); else s.pts = pairs(list(track.handles));
    s.branches = Array.isArray(track.bh) ? track.bh.filter(b => b.length >= 2).map(pairs) : list(track.branches).filter(b => b.length >= 2).map(b => toHandles(b, true));
    s.hills = hillsIn(track.hm);
    s.jumps = list(track.jmp).filter(j => Object.hasOwn(FEAT, j?.ty) && Array.isArray(j.p)).map(j => ({ p: [...j.p], ty: j.ty }));
    s.closed = finished;
    setMode('click');
    if (finished && Array.isArray(track.raw)) kept = { shape: shape(), raw: pairs(track.raw), branches: list(track.branches).map(pairs), o: track.desc && JSON.stringify(s.o), desc: track.desc };
    if (id) kept = { ...kept, extra: Object.fromEntries(Object.entries(track).filter(([k]) => !KNOWN.includes(k))) };
    regen();
  }
  /** A track from read.js in place of this one. */
  function take({ pts, open: isStage, branches = [], meta = {}, geo }) {
    remember(true);
    blank();
    Object.assign(s, { id: null, mpp: geo ? Math.max(geo.bounds.w / 820, geo.bounds.h / 520) : null });
    s.o.open = !!isStage;
    const drawnHere = meta.canvas === true && pts.every(([x, y]) => x >= -1 && x <= 901 && y >= -1 && y <= 601), fit = drawnHere ? p => [p[0], p[1]] : fitInto(pts.concat(...branches));
    fromLine(pts.map(fit));
    s.branches = branches.map(b => toHandles(b.map(fit), true));
    for (const [k, [least, most]] of Object.entries(LIMITS)) { if (meta[k] != null && Number.isFinite(+meta[k])) s.o[k] = +meta[k]; s.o[k] = clamp(s.o[k], least, most); }
    if (meta.reverse !== undefined) s.o.reverse = !!meta.reverse;
    if (['dirt', 'asphalt'].includes(meta.surf)) s.o.surf = meta.surf;
    if (['none', 'some', 'lots'].includes(meta.jumps)) s.o.jumps = meta.jumps;
    if (meta.canvas === true) {
      s.hills = hillsIn(meta.hm);
      s.jumps = (Array.isArray(meta.jmp) ? meta.jmp : []).filter(j => Object.hasOwn(FEAT, j?.ty) && Array.isArray(j.p) && j.p.every(v => Number.isFinite(+v))).map(j => ({ p: [+j.p[0], +j.p[1]], ty: j.ty }));
    }
    if (meta.name) s.name = String(meta.name).slice(0, 40);
    if (typeof meta.theme === 'string' && Object.hasOwn(TRACK_THEMES, meta.theme)) s.theme = meta.theme;
    if (meta.stars) s.stars = clamp(meta.stars | 0, 1, 3);
    regen();
  }

  return Object.defineProperties(s, Object.getOwnPropertyDescriptors({
    regen, setMode, setType, close, removePoint, undo, down, move, up, drawn, spec, open, take, help, changed, snapshot, line,
    get ready() { return ready(); }, get good() { return good(); }, get stage() { return stage(); }, get dragging() { return !!drag; }, get canUndo() { return !!before.length || !!s.route; },
    set(key, value) { s.o[key] = value; s.stale = true; changed(); },
    heightAt: p => heightAt(s.hills, p),
    flatten() { if (!s.hills) return; remember(); s.hills = null; changed(); say('Hills cleared. The track is flat again.'); },
    clear() { remember(true); blank(); s.id = null; if (s.mode === 'branch') setMode('click'); changed(); say(`Cleared. UNDO brings it back. ${help()}`); },
    fresh() { reset(); before = []; Object.assign(s, { id: null, name: '', theme: 'fair', stars: 2, mpp: null }); setMode('free'); },
  }));
}
