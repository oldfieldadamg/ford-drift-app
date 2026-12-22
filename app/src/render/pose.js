// Where to draw the car: a blend of the last two physics steps, so motion is smooth at any frame rate.
const FIELDS = ['x', 'y', 'a', 'z', 'gh', 'vx', 'vy', 'sp', 'gp', 'gr', 'roll', 'pitch', 'heave', 'vsteer', 'spin', 'spinR', 'phi', 'yc'];
const JUMP = 60; // further than any car goes in one step: a reset or a new run

export function readPose(state, out = {}) {
  for (const f of FIELDS) out[f] = state[f] || 0;
  const roll = state.ro;
  out.phi = roll ? roll.s * roll.phi : 0;
  out.yc = roll ? roll.yc : 0;
  out.rolling = !!roll && (Math.abs(roll.phi) > 1e-4 || roll.full);
  return out;
}

export function blendPose(a, b, t, out = {}) {
  if (Math.hypot(b.x - a.x, b.y - a.y) > JUMP) t = 1;
  for (const f of FIELDS) out[f] = a[f] + (b[f] - a[f]) * t;
  if (!a.rolling) out.phi = b.phi, out.yc = b.yc;
  out.rolling = b.rolling;
  return out;
}
