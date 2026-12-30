// What stands behind the door: the cart's face or the pole. The film of a crash does not feel the dummy, so there a door skin that is thrown ahead of the cart would hit the dummy like a wall. A real one is a few pounds of sheet metal: it gives way until the cart or the pole itself is behind it.
/** film: of crash(). Returns null, or (x, y, z, t): how far the cart's face or the pole is behind a place of the door, m; 9 where neither is. */
export function backing(film) {
  const { shapes, things, fronts, times } = film, which = shapes.findIndex(s => s.kind === 'pole' || (s.kind === 'honeycomb' && film.id === 'side')); if (which < 0) return null;
  const s = shapes[which], o = which * 4, last = times.length - 1; let k = 0, at = null, p = null, sin = 0, cos = 1;
  const look = t => { if (t === at) return; at = t; if (times[k] > t) k = 0; while (k < last && times[k + 1] <= t) k++; const a = things[k], b = things[Math.min(last, k + 1)], h = k < last ? Math.max(0, (t - times[k]) / (times[k + 1] - times[k])) : 0; p = [0, 1, 2, 3].map(i => a[o + i] + (b[o + i] - a[o + i]) * h); sin = Math.sin(p[3]); cos = Math.cos(p[3]); };
  if (s.kind === 'pole') return (x, y, z, t) => { look(t); return Math.max(0, Math.hypot(x - p[0], z - p[2]) - s.r); };
  return (x, y, z, t) => {
    look(t); const dx = x - p[0], dz = z - p[2], u = cos * dx - sin * dz, w = sin * dx + cos * dz; // across and out of its back plate, as in obstacles.js
    const i = Math.floor((u + s.wide / 2) / s.cell), j = Math.floor((y - s.low) / s.cell); if (i < 0 || j < 0 || i >= s.nx || j >= s.ny) return 9;
    return Math.max(0, -w - fronts[k][which][j * s.nx + i]);
  };
}
