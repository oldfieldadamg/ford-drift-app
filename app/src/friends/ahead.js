// Where a friend's car is now. What arrives is always a little old, so the car is moved on by what it was doing: its speed, how hard it was pulling, braking and cornering, and how it was turning.
// When the next message says that it did something else, the picture glides over to the truth instead of jumping. docs/friends.md
const TAU = 2 * Math.PI, wrap = a => a - TAU * Math.round(a / TAU);
export const AHEAD = {
  piece: 1 / 60,   // s: steps of the way ahead
  keeps: 1,        // s: how long it goes on pulling and cornering as it did
  swings: 0.2,     // s: how long a change of its turning goes on
  glides: 16,      // 1/s: how quickly the picture comes back to the truth
  most: 0.4,       // s: further ahead nobody can guess. The car rolls out from there
  jump: 70,        // units: further off it was put somewhere else
};

/** s: a message (packet.js). pushes: [{ t, vx, vy, av }] that the car has had since, which the message cannot know of yet. Returns { x, y, a, vx, vy, av } that many seconds later. */
export function wayAhead(s, secs, pushes = []) {
  let { x, y, a, vx, vy, av } = s, v = Math.hypot(vx, vy), left = Math.max(0, secs), gone = 0, next = 0;
  const due = pushes.filter(p => p.t > s.t).sort((p, q) => p.t - q.t), along = v > 15 ? (s.ax * vx + s.ay * vy) / v : 0, across = v > 15 ? (s.ay * vx - s.ax * vy) / v : 0; // as the car sees it: a bend goes on as a bend
  while (left > 1e-6) {
    const h = Math.min(AHEAD.piece, left), fades = Math.exp(-(gone + h / 2) / AHEAD.keeps), tired = gone > AHEAD.most;
    while (next < due.length && due[next].t <= s.t + gone + h) { vx += due[next].vx; vy += due[next].vy; av += due[next].av; next++; }
    v = Math.hypot(vx, vy);
    const was = [vx, vy];
    if (v > 15 && !tired) {
      const f = Math.max(along * fades, -v / h), g = across * fades, ux = vx / v, uy = vy / v;
      vx += (f * ux - g * uy) * h; vy += (f * uy + g * ux) * h;
    } else { const k = Math.exp(-(tired ? 3 : 1) * h); vx *= k; vy *= k; if (tired) av *= k; }
    const wasTurning = av;
    if (!tired) av += s.aa * Math.exp(-(gone + h / 2) / AHEAD.swings) * h;
    x += (was[0] + vx) / 2 * h; y += (was[1] + vy) / 2 * h; a += (wasTurning + av) / 2 * h;
    gone += h; left -= h;
  }
  return { x, y, a, vx, vy, av };
}

export function createAhead() {
  const off = { x: 0, y: 0, a: 0, vx: 0, vy: 0, av: 0 }, keys = ['x', 'y', 'a'];
  let last, shown, pushes = [], was = 0;
  return {
    get last() { return last; }, get shown() { return shown; },
    /** How far the picture was from the truth when the last message came: units and radians. */
    missed: { far: 0, turned: 0 },
    /** A new message, at the time now of the room. Older ones than the last are of no use. */
    take(s, now) {
      if (last && !(s.t > last.t)) return;
      const fresh = !last || s.run !== last.run || now - last.t > 2, before = shown && !fresh && this.at(now);
      last = s;
      pushes = pushes.filter(p => p.t > s.t);
      if (!before) { for (const k of Object.keys(off)) off[k] = 0; shown = undefined; return; }
      const p = wayAhead(s, now - s.t, pushes), far = Math.hypot(before.x - p.x, before.y - p.y);
      if (far > AHEAD.jump) { for (const k of Object.keys(off)) off[k] = 0; return; }
      off.x = before.x - p.x; off.y = before.y - p.y; off.a = wrap(before.a - p.a);
      off.vx = before.vx - p.vx; off.vy = before.vy - p.vy; off.av = before.av - p.av;
      this.missed = { far, turned: Math.abs(off.a) };
    },
    /** The car touched something here that its own device has not told us of yet. */
    push(t, vx, vy, av) { if (last) pushes.push({ t, vx, vy, av }); },
    /** Two cars that overlap are drawn apart, at once. */
    shove(x, y) { off.x += x; off.y += y; if (shown) { shown.x += x; shown.y += y; } },
    /** Where the car is drawn at this time of the room; time only goes forwards. */
    at(now) {
      if (!last) return undefined;
      const dt = Math.max(0, Math.min(0.1, now - was)), w = AHEAD.glides, e = Math.exp(-w * dt);
      was = Math.max(was, now);
      if (dt) for (const k of keys) { const v = `${k === 'a' ? 'a' : ''}v${k === 'a' ? '' : k}`, c = off[v] + w * off[k]; off[k] = (off[k] + c * dt) * e; off[v] = (off[v] - w * c * dt) * e; } // as a spring with just enough damping
      const p = wayAhead(last, now - last.t, pushes);
      return shown = { x: p.x + off.x, y: p.y + off.y, a: p.a + off.a, vx: p.vx + off.vx, vy: p.vy + off.vy, av: p.av + off.av };
    },
  };
}
