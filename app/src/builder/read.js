// Reads a track from text: this game's own files, lists of points, and routes from a GPS (GPX, KML, GeoJSON). Works without a browser.
const MOST = 20000, MB = 20;
const fine = p => Math.abs(p[0]) < 1e9 && Math.abs(p[1]) < 1e9; // not for NaN either
const TANGLED = 30; // times as long as the drawing is wide. A real circuit or mountain road has 2 to 4; far more would keep the game busy for minutes
function tangled(lines) {
  const [w, h] = [0, 1].map(k => { let [a, b] = [Infinity, -Infinity]; for (const l of lines) for (const p of l) { a = Math.min(a, p[k]); b = Math.max(b, p[k]); } return b - a; });
  const long = lines.reduce((n, l) => n + l.reduce((m, p, i) => (i ? m + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0), 0);
  return long > TANGLED * Math.hypot(w, h);
}
const thin = pts => { const k = Math.ceil(pts.length / MOST); return k > 1 ? pts.filter((_, i) => i % k === 0) : pts; };
const point = p => (Array.isArray(p) ? [+p[0], +p[1]] : [+(p?.x ?? p?.X), +(p?.y ?? p?.Y ?? p?.z)]);
export const TOO_BIG = MB * 1e6;

/** { pts, open, branches, meta, geo } for sketch.take(). Throws an error in plain words. */
export function readTrack(text) {
  const all = String(text || '').trim();
  if (!all) throw new Error('There is nothing to import.');
  if (all.length > TOO_BIG) throw new Error(`That is over ${MB} MB, which is too much for a track.`);
  let data = null;
  try { data = JSON.parse(all); } catch { /* not JSON */ }
  const geo = route(all, data);
  if (geo) return { pts: thin(geo.pts), open: false, branches: [], meta: { name: geo.name }, geo };
  let pts, meta = {};
  if (Array.isArray(data)) pts = data.map(point);
  else if (data && typeof data === 'object') {
    const list = data.points || data.raw || data.ctrl || data.path || data.centerline || data.centreline || data.pts;
    if (!Array.isArray(list)) throw new Error('There is no list of \u201cpoints\u201d in that file.');
    pts = list.map(point);
    meta = data;
  } else pts = all.split(/\r?\n/).map(l => l.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi)).filter(m => m?.length >= 2).map(m => [+m[0], +m[1]]);
  pts = pts.filter(fine);
  const open = meta.type === 'stage' || meta.open === true, need = open ? 2 : 4;
  if (pts.length < need) throw new Error(`A track needs at least ${need} points.`);
  const branches = (Array.isArray(meta.branches) ? meta.branches : []).filter(Array.isArray).map(b => b.map(point).filter(fine)).filter(b => b.length >= 2);
  if (tangled([pts, ...branches])) throw new Error('That road is too long and too tangled for a track.');
  return { pts: thin(pts), open, branches, meta };
}

const SIGNS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'' };
const plain = t => t.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, d, h, name) => (d || h ? String.fromCodePoint(Math.min(0x10ffff, d ? +d : parseInt(h, 16))) : SIGNS[name] ?? all)).trim();

/** Latitude and longitude of the longest line in an XML file. Read by pattern, so that a file that was cut off still gives what it has. */
function fromXml(text) {
  const xml = text.replace(/<!--[\s\S]*?-->/g, ''), name = plain(xml.match(/<name\b[^>]*>([\s\S]*?)<\/name>/)?.[1] || '');
  const number = (tag, k) => Number(tag.match(new RegExp(`\\b${k}\\s*=\\s*["']([^"']+)["']`))?.[1] ?? NaN);
  for (const kind of ['trkpt', 'rtept', 'wpt']) {
    const found = [...xml.matchAll(new RegExp(`<${kind}\\b([^>]*)>`, 'g'))];
    if (found.length >= 4) return { name, places: found.map(m => [number(m[1], 'lat'), number(m[1], 'lon')]) };
  }
  const lines = [...xml.matchAll(/<coordinates\b[^>]*>([^<]*)/g)].map(m => m[1].trim().split(/\s+/).map(t => t.split(',').map(Number)).filter(v => v.length >= 2 && fine(v)));
  return { name, places: longest(lines).map(v => [v[1], v[0]]) };
}
const longest = lines => lines.reduce((a, b) => (b.length > a.length ? b : a), []);

function fromGeoJson(data) {
  const lines = [];
  let name = '';
  const take = a => { if (!Array.isArray(a) || !a.length) return; if (Array.isArray(a[0]) && typeof a[0][0] === 'number') lines.push(a); else a.forEach(take); };
  (function walk(o) {
    if (!o || typeof o !== 'object') return;
    if (o.type === 'FeatureCollection') { if (Array.isArray(o.features)) o.features.forEach(walk); } else if (o.type === 'Feature') { name ||= String(o.properties?.name || ''); walk(o.geometry); } else if (o.coordinates) take(o.coordinates); else if (Array.isArray(o.geometries)) o.geometries.forEach(walk);
  }(data));
  return { name, places: longest(lines).map(v => [+v?.[1], +v?.[0]]) };
}

/** A GPS route in metres around its middle: { pts, name, len, bounds: { w, h } }, or nothing. */
function route(text, data) {
  const found = /^</.test(text) && /<(gpx|kml|trkpt|rtept|coordinates)\b/i.test(text) ? fromXml(text)
    : /^(FeatureCollection|Feature|LineString|MultiLineString|Polygon|MultiPolygon)$/.test(data?.type || '') ? fromGeoJson(data) : null;
  const places = (found?.places || []).filter(p => fine(p) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180);
  if (places.length < 4) return undefined;
  const [la, lo] = [0, 1].map(k => places.reduce((n, p) => n + p[k], 0) / places.length), kx = 111320 * Math.cos(la * Math.PI / 180);
  const pts = places.map(p => [(p[1] - lo) * kx, -(p[0] - la) * 110540]);
  const [w, h] = [0, 1].map(k => pts.reduce((m, p) => Math.max(m, p[k]), -Infinity) - pts.reduce((m, p) => Math.min(m, p[k]), Infinity));
  return { pts, name: found.name.slice(0, 40), len: pts.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), bounds: { w, h } };
}
