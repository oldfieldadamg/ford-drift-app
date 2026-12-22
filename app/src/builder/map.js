// Pick a real place to trace. Only this file contacts map servers, and only while the player has the map open.
import { button, el } from '../ui/dom.js';
import { SIZE } from './lines.js';

const LAYERS = {
  sat: { name: 'Satellite', credit: 'Imagery \u00a9 Esri, Maxar, Earthstar Geographics, GIS User Community', url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}` },
  osm: { name: 'Street map', credit: '\u00a9 OpenStreetMap contributors', url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png` },
};
const DEEPEST = 19, MOST_TILES = 700, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The usual web map: the world is a square of 256 pixels at zoom 0 and twice as wide with every step.
export const toX = (lon, z) => (lon + 180) / 360 * 256 * 2 ** z;
export const toY = (lat, z) => { const s = Math.sin(clamp(lat, -85.05, 85.05) * Math.PI / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256 * 2 ** z; };
export const toLon = (x, z) => x / (256 * 2 ** z) * 360 - 180;
export const toLat = (y, z) => { const n = Math.PI - 2 * Math.PI * y / (256 * 2 ** z); return 180 / Math.PI * Math.atan(Math.sinh(n)); };
export const metresPerPixel = (lat, z) => 156543.03392 * Math.cos(lat * Math.PI / 180) / 2 ** z;
/** "36.37, 140.93" as [lat, lon], or nothing. */
export function asPlace(text) {
  const m = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/);
  return m && [clamp(+m[1], -85, 85), clamp(+m[2], -180, 180)];
}

const at = { lat: 42.3001, lon: -83.231, z: 15, layer: 'sat' }, tiles = new Map(); // where the map was left

function tile(layer, z, x, y, loaded) {
  const n = 2 ** z, key = `${layer}/${z}/${((x % n) + n) % n}/${y}`;
  if (y < 0 || y >= n) return undefined;
  let t = tiles.get(key);
  if (!t) {
    t = { image: new Image(), ok: false };
    t.image.crossOrigin = 'anonymous'; // so that the picture may be read for auto-trace
    t.image.onload = () => { t.ok = true; loaded(); };
    t.image.onerror = () => { t.failed = true; loaded(true); }; // asked for again the next time the map is opened
    t.image.src = LAYERS[layer].url(z, ((x % n) + n) % n, y);
    tiles.set(key, t);
    if (tiles.size > MOST_TILES) for (const old of [...tiles.keys()].slice(0, 150)) tiles.delete(old);
  }
  return t;
}
/** Draws the map w x h around a place. Says whether no tile is still on its way. from: zoom of the tiles to use. */
function paint(g, w, h, { lat, lon, z, layer }, loaded, from = clamp(Math.round(z), 1, DEEPEST)) {
  const k = 2 ** (z - from), cx = toX(lon, from), cy = toY(lat, from), size = 256 * k;
  let all = true;
  g.fillStyle = '#1a2233';
  g.fillRect(0, 0, w, h);
  for (let y = Math.floor((cy - h / 2 / k) / 256); y <= Math.floor((cy + h / 2 / k) / 256); y++) for (let x = Math.floor((cx - w / 2 / k) / 256); x <= Math.floor((cx + w / 2 / k) / 256); x++) {
    const t = tile(layer, from, x, y, loaded), left = (x * 256 - cx) * k + w / 2, top = (y * 256 - cy) * k + h / 2;
    if (t?.ok) { g.drawImage(t.image, left, top, size + 0.6, size + 0.6); continue; }
    if (t && !t.failed) all = false;
    const n = 2 ** (from - 1), big = tiles.get(`${layer}/${from - 1}/${(((x >> 1) % n) + n) % n}/${y >> 1}`); // the coarser one until it is there
    if (big?.ok) g.drawImage(big.image, (x & 1) * 128, (y & 1) * 128, 128, 128, left, top, size + 0.6, size + 0.6);
  }
  return all;
}

/** Opens the map. Resolves to { image, mpp } (metres per unit of the drawing), or to nothing. */
export function pickPlace() {
  for (const [key, t] of tiles) if (t.failed) tiles.delete(key);
  return new Promise(done => {
    const canvas = el('canvas', { 'aria-label': 'Map. Drag to move, pinch or scroll to zoom.' }), credit = el('small.credit'), note = el('p.note', { role: 'status' }, 'Fit the track in the frame.');
    const query = el('input', { type: 'search', placeholder: 'Place, circuit or lat, lon', 'aria-label': 'Find a place', key: 'map-q' }), fingers = new Map();
    let frame, answer, waiting = 0, pinch = null, open = true;
    const say = text => { note.textContent = text; };
    const draw = () => { if (open && !waiting) waiting = requestAnimationFrame(now); };
    const loaded = failed => { if (failed) say('Some of the map could not be loaded. Check the connection, or use a picture instead.'); draw(); };
    function now() {
      waiting = 0;
      if (!open) return;
      const { width: w, height: h } = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), g = canvas.getContext('2d');
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
      g.setTransform(d, 0, 0, d, 0, 0);
      paint(g, w, h, at, loaded);
      const fw = Math.min(w * 0.94, h * 0.92 * 1.5), fh = fw / 1.5, x = (w - fw) / 2, y = (h - fh) / 2;
      frame = { w, h, fw };
      g.fillStyle = 'rgba(5,8,15,.5)';
      for (const r of [[0, 0, w, y], [0, y + fh, w, y], [0, y, x, fh], [x + fw, y, x, fh]]) g.fillRect(...r);
      g.strokeStyle = '#4aa3ff';
      g.lineWidth = 2;
      g.strokeRect(x, y, fw, fh);
      credit.textContent = LAYERS[at.layer].credit;
    }
    function zoomAt(x, y, z) { // the place under the finger stays there
      z = clamp(z, 2, DEEPEST + 0.99);
      const k = 2 ** (z - at.z), dx = x - frame.w / 2, dy = y - frame.h / 2;
      Object.assign(at, { lon: toLon((toX(at.lon, at.z) + dx) * k - dx, z), lat: toLat((toY(at.lat, at.z) + dy) * k - dy, z), z });
      draw();
    }
    function pan(dx, dy) {
      at.lon = ((toLon(toX(at.lon, at.z) - dx, at.z) + 540) % 360) - 180;
      at.lat = clamp(toLat(toY(at.lat, at.z) - dy, at.z), -85, 85);
      draw();
    }
    async function find() {
      const text = query.value.trim(), place = asPlace(text);
      if (!text) return;
      if (place) { [at.lat, at.lon] = place; at.z = Math.max(at.z, 15); draw(); return; }
      say('Searching\u2026');
      try {
        const [hit] = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(text)}`)).json();
        if (!hit) { say('Nothing found. Try a city, the name of a circuit, or lat, lon.'); return; }
        const [, , west, east] = (hit.boundingbox || []).map(Number), wide = Math.max(Math.abs(east - west), 1e-4);
        Object.assign(at, { lat: +hit.lat, lon: +hit.lon, z: Number.isFinite(wide) ? clamp(Math.log2(360 * (frame?.fw || 600) * 0.8 / (wide * 256)), 3, 18) : 15 });
        say(`Found: ${String(hit.display_name).slice(0, 80)}. Fit the track in the frame.`);
        draw();
      } catch { say('The search did not answer. You can type lat, lon instead.'); }
    }
    function use() {
      const image = document.createElement('canvas'), g = image.getContext('2d'), k = SIZE[0] / frame.fw, z = at.z + Math.log2(k);
      [image.width, image.height] = SIZE;
      if (!paint(g, ...SIZE, { ...at, z }, loaded, clamp(Math.round(at.z), 1, DEEPEST))) { say('The map is still loading. Try again in a moment.'); return; }
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.fillRect(SIZE[0] - 400, SIZE[1] - 16, 400, 16);
      g.fillStyle = '#222';
      g.font = '10px sans-serif';
      g.textAlign = 'right';
      g.fillText(LAYERS[at.layer].credit, SIZE[0] - 4, SIZE[1] - 4);
      answer = { image, mpp: metresPerPixel(at.lat, z) };
      box.close();
    }
    const me = () => { say('Finding you\u2026'); navigator.geolocation?.getCurrentPosition(p => { Object.assign(at, { lat: p.coords.latitude, lon: p.coords.longitude, z: 16 }); say('This is where you are.'); draw(); }, () => say('This device did not give its position.'), { timeout: 10000 }); };
    const layer = el('select', { 'aria-label': 'Kind of map', onchange: () => { at.layer = layer.value; draw(); } }, Object.entries(LAYERS).map(([k, l]) => el('option', { value: k, selected: k === at.layer }, l.name)));
    const zoom = by => () => zoomAt(frame.w / 2, frame.h / 2, Math.round(at.z) + by);
    query.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); find(); } };
    const box = el('dialog.ask.map', { 'aria-label': 'Map' },
      el('div.tools', {}, query, button('FIND', { onclick: find }), layer, button('\u2212', { onclick: zoom(-1), 'aria-label': 'Zoom out' }), button('+', { onclick: zoom(1), 'aria-label': 'Zoom in' }), navigator.geolocation && button('NEAR ME', { onclick: me })),
      el('div.sheet', {}, canvas, credit), el('div.under', {}, note, el('div.buttons', {}, button('CANCEL', { onclick: () => box.close() }), button('USE THIS VIEW', { onclick: use, key: 'map-use' }, 'main'))));

    const spot = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const both = () => { const [a, b] = fingers.values(); return { d: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
    canvas.onpointerdown = e => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, spot(e)); if (fingers.size === 2) pinch = { ...both(), z: at.z }; };
    canvas.onpointermove = e => {
      const was = fingers.get(e.pointerId), p = spot(e);
      if (!was) return;
      fingers.set(e.pointerId, p);
      if (fingers.size === 1) pan(p[0] - was[0], p[1] - was[1]);
      if (fingers.size !== 2 || !pinch) return;
      const { d, m } = both();
      pan(m[0] - pinch.m[0], m[1] - pinch.m[1]);
      pinch.m = m;
      zoomAt(m[0], m[1], pinch.z + Math.log2(d / pinch.d));
    };
    canvas.onpointerup = canvas.onpointercancel = e => { fingers.delete(e.pointerId); pinch = null; };
    canvas.addEventListener('wheel', e => { e.preventDefault(); zoomAt(...spot(e), at.z - e.deltaY * 0.0022); }, { passive: false });
    const seen = new ResizeObserver(draw);
    seen.observe(canvas);
    box.onclose = () => { open = false; seen.disconnect(); box.remove(); done(answer); };
    document.body.append(box);
    box.showModal();
  });
}
