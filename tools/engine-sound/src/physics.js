// The gas model of engine-sim by Ange Yaghi (github.com/ange-yaghi/engine-sim, MIT License, Copyright 2022 AngeTheGreat),
// rewritten in JavaScript for a browser's audio thread. The crank turns at the revs the game asks for, so the original's
// rigid bodies (crank, rods, pistons) are not needed: only the gas in the intake, the cylinders and the exhaust is simulated.
const R = 8.31446, MOL = 0.02897, ATM = 101325, HCR = 1.4, INCH = 0.0254, THOU = INCH / 1000, CELSIUS = 273.15, PI = Math.PI;
const CHOKED = (2 / (HCR + 1)) ** (HCR / (HCR - 1)), CHOKED_RATE = Math.sqrt(HCR) * (2 / (HCR + 1)) ** ((HCR + 1) / (2 * (HCR - 1)));
const POW = Float64Array.from({ length: 1026 }, (_, i) => (i / 1024) ** (1 / HCR));
const root = r => { const x = r * 1024, i = x | 0; return POW[i] + (POW[i + 1] - POW[i]) * (x - i); };

function flowConstant(scfm, drop) { // how open a passage is, from its flow on a flow bench
  const r = (ATM - drop) / ATM, T = CELSIUS + 25, mol = scfm * 0.002641 * 453.59237 / 60;
  const rate = Math.sqrt(2 * HCR / (HCR - 1) * (1 - r ** ((HCR - 1) / HCR))) * r ** (1 / HCR) * ATM / Math.sqrt(R * T);
  return mol / rate;
}
export const bench = scfm => flowConstant(scfm, 28 * 3386.3886667 * 0.0734824), carb = scfm => flowConstant(scfm, 1.5 * 3386.3886667);

class Gas {
  constructor(V, width) { this.V = V; this.width = width; this.reset(ATM, CELSIUS + 25, 0, 1, 0); }
  reset(P, T, fuel, inert, o2) { this.n = P * this.V / (R * T); this.E = T * 2.5 * this.n * R; this.m = 0; this.fuel = fuel; this.inert = inert; this.o2 = o2; }
  get P() { return this.E / (2.5 * this.V); }
  get T() { return this.E / (2.5 * this.n * R); }
  volume(V) { const d = V - this.V; this.E -= d * this.P; this.V = V; }
  /** Pressure of the moving gas, in the direction it moves. */
  push(way) {
    const M = MOL * this.n, v = way * this.m / M;
    if (!(v > 0)) return 0;
    const P = this.P, x = 1 + 0.2 * v * v * M / (P * HCR * this.V), x2 = x * x, x3 = x2 * x;
    return P * (Math.sqrt(x3 * x3 * x) - 1);
  }
  settle(dt, beta) { // no faster than sound, and slower with time
    const M = MOL * this.n, c2 = this.P * HCR * this.V / M;
    let v = this.m / M;
    if (v * v > c2) { this.E += 0.5 * M * (v * v - c2); v = Math.sign(v) * Math.sqrt(c2); this.m = v * M; }
    if (!beta) return;
    this.m -= (this.push(1) - this.push(-1)) * this.V / this.width * dt * beta;
    const w = this.m / M;
    this.E = Math.max(0, this.E - 0.5 * M * (w * w - v * v));
  }
  gain(dn, per, from) {
    const n = this.n + dn, a = this.n / n, b = dn / n;
    this.E += dn * per; this.n = n;
    this.fuel = this.fuel * a + from.fuel * b; this.inert = this.inert * a + from.inert * b; this.o2 = this.o2 * a + from.o2 * b;
  }
}

/** Gas from a to b or back, through a passage k. areaA, areaB: cross sections, 0 if the stream does not stay a stream there. */
function flow(a, b, k, areaA, areaB, dt) {
  if (k <= 0) return 0;
  const Pa = a.P + a.push(1), Pb = b.P + b.push(-1), forward = Pa > Pb;
  const from = forward ? a : b, to = forward ? b : a, way = forward ? 1 : -1, P = forward ? Pa : Pb, r = forward ? Pb / Pa : Pa / Pb;
  const areaFrom = forward ? areaA : areaB, areaTo = forward ? areaB : areaA;
  let rate;
  if (r <= CHOKED) rate = CHOKED_RATE; else { const s = root(r); rate = Math.sqrt(Math.max(0, 7 * s * (s - r))); }
  const dn = Math.min(0.9 * from.n, dt * k * rate * P / Math.sqrt(R * from.T));
  const part = dn / from.n, dV = part * from.V, dM = part * MOL * from.n;
  if (dn > 0) {
    const M0 = MOL * from.n, N0 = MOL * to.n, before = 0.5 * (from.m * from.m / M0 + to.m * to.m / N0), dm = from.m * part, per = from.E / from.n;
    to.gain(dn, per, from);
    from.E -= per * dn; from.n -= dn;
    from.m -= dm; to.m += dm;
    to.E -= 0.5 * (from.m * from.m / (MOL * from.n) + to.m * to.m / (MOL * to.n)) - before;
  }
  for (const [g, area] of [[to, areaTo], [from, areaFrom]]) if (area) {
    const M = MOL * g.n, c = Math.sqrt(g.P * HCR * g.V / M), v = Math.min(c, dV / area / dt), m = g.m;
    g.m += way * v * dM;
    g.E = Math.max(0, g.E - 0.5 * (g.m * g.m - m * m) / M);
  }
  return dn * way;
}

/** The lift of a cam, by crank angle from its centre, as a table over the whole cycle. */
function lobe(duration, gamma, lift, flowOf) {
  const s = (2 * 50 * THOU / lift) ** (1 / gamma) - 1, k = Math.acos(s) / (duration / 4), N = 2048, out = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) { // i: -360 to 360 degrees of the crank
    const cam = Math.abs((i / N - 0.5) * 2 * PI), x = cam * k;
    out[i] = x >= PI ? 0 : flowOf(lift * (0.5 + 0.5 * Math.cos(x)) ** gamma);
  }
  return out;
}
const table = (list, step) => x => { const u = Math.max(0, x / step), i = Math.min(list.length - 1, Math.floor(u)), j = Math.min(list.length - 1, i + 1); return list[i] + (list[j] - list[i]) * (u - i > 1 ? 1 : u - i); };
const sample = (t, angle) => { let u = angle / (4 * PI); u -= Math.floor(u); const x = u * (t.length - 1), i = x | 0; return t[i] + (t[i + 1] - t[i]) * (x - i); };

class LowPass4 { // Butterworth, 4th order
  constructor(hz, rate) {
    const f = Math.tan(PI * hz / rate), m = -2 * Math.cos(5 * PI / 8), n = -2 * Math.cos(7 * PI / 8), f2 = f * f, f3 = f2 * f, f4 = f2 * f2, a0 = 1 + (m + n) * f + (2 + n * m) * f2 + (m + n) * f3 + f4;
    this.g = f4 / a0; this.a = [(-4 - 2 * (n + m) * f + 2 * (m + n) * f3 + 4 * f4) / a0, (6 - 2 * (2 + m * n) * f2 + 6 * f4) / a0, (-4 + 2 * (m + n) * f - 2 * (m + n) * f3 + 4 * f4) / a0, (1 - (n + m) * f + (2 + m * n) * f2 - (m + n) * f3 + f4) / a0];
    this.x = new Float64Array(4); this.y = new Float64Array(4);
  }
  f(v) {
    const { x, y, a } = this, out = this.g * (v + 4 * x[0] + 6 * x[1] + 4 * x[2] + x[3]) - a[0] * y[0] - a[1] * y[1] - a[2] * y[2] - a[3] * y[3];
    x[3] = x[2]; x[2] = x[1]; x[1] = x[0]; x[0] = v; y[3] = y[2]; y[2] = y[1]; y[1] = y[0]; y[0] = out;
    return out;
  }
}

/** D: an engine from engines.js. rate: samples a second. every: audio samples per step of the engine; fine: gas steps in each of those. */
export class Engine {
  constructor(D, rate, { every = 5, fine = 4 } = {}) {
    Object.assign(this, { D, rate, every, fine });
    this.angle = 0; this.rpm = D.idle; this.gas = 0; this.cut = false; this.tick = 0;
    const area = PI * D.bore ** 2 / 4, runA = (2.2 * INCH) ** 2 * (D.ports || 1), exA = (1.75 * INCH) ** 2 * (D.ports || 1), runL = 12 * INCH;
    Object.assign(this, { area, runA, exA });
    this.plenum = new Gas(D.plenum || 1.325e-3, Math.sqrt(20e-4)); this.air = new Gas(1000, 100); this.sky = new Gas(1000, 10);
    const IN = [0, 58, 103, 156, 214, 249, 268, 280, 280, 281], OUT = [0, 37, 72, 113, 160, 196, 222, 235, 245, 246], size = D.heads || 1;
    const head = list => { const f = table(list, 50 * THOU); return lift => bench(f(lift) * size); };
    this.inCam = lobe(D.cam * PI / 180, D.gamma, D.lift * THOU, head(IN)); this.exCam = lobe(D.cam * PI / 180, D.gamma, D.lift * THOU, head(OUT));
    this.pipeA = PI * (2 * INCH) ** 2;
    this.pipes = D.pipes.map(p => ({ ...p, gas: new Gas(this.pipeA * p.length, p.length), last: 0, dc: 0, before: 0, soft: new LowPass4(1900, rate), air: new LowPass4(2000, rate), wobble: new LowPass4(10000, rate), history: new Float64Array(10), at: 0, sum: 0 }));
    this.cylinders = D.order.map((bank, i) => {
      const pipe = D.pipes[bank], primary = 29 * INCH + (D.primary[i] || 0), run = 149.6e-6 * (D.ports || 1) + runA * runL, ex = 50e-6 * (D.ports || 1) + exA * primary, way = (D.primary[i] || 0) + pipe.length;
      return {
        bank, start: (D.at ? D.at[i] : i * 720 / D.order.length) * PI / 180, gas: new Gas(D.chamber, D.bore), run: new Gas(run, run / runA), ex: new Gas(ex, ex / exA),
        lit: false, wait: new Float64Array(Math.max(1, Math.round(way / 343 * rate / every))), at: 0, loud: (D.loud?.[i] ?? 1) / way ** 2 / D.order.length, was: 0, x: 0, y: 0, V: D.chamber, speed: 0, eff: 0, mix: { fuel: 0, inert: 0, o2: 0 },
      };
    });
    for (const c of this.cylinders) { c.gas.V = this.size((4 * PI - c.start) % (4 * PI)); c.gas.reset(ATM, CELSIUS + 25, 0, 1, 0); }
    this.carb = carb(D.carb || 700); this.toRun = carb(D.runner || 100); this.toPipe = carb(D.header || 500); this.outlet = carb(1000);
  }
  size(theta) { const { D, area } = this, r = D.stroke / 2, L = D.rod || 0.16, s = r * Math.sin(theta); return D.chamber + area * (r + L - r * Math.cos(theta) - Math.sqrt(L * L - s * s)); }
  ignite(c) {
    const g = c.gas;
    if (c.lit || g.fuel <= 0) return;
    const afr = g.o2 / g.fuel, eq = afr / 12.5;
    if (eq < 0.5 || eq > 1.9) return;
    const stir = this.D.stroke * this.rpm / 60 * 2 * 0.5, dilution = g.inert / (g.o2 / 0.7) - 1, clamp = v => Math.min(1, Math.max(0, v));
    const mixing = 1 - clamp(stir / 2) * clamp(1 - dilution / 10), chance = 0.6 * (0.5 + 0.5 * Math.random());
    c.eff = mixing * chance + 1 - mixing;
    const laminar = Math.max(0.02, (0.305 - 0.549 * (eq - 1.21) ** 2) * (g.T / 298) ** (2.4 - 0.271 * eq ** 3.51) * (g.P / ATM) ** (-0.357 + 0.14 * eq ** 2.77)), u = stir / laminar;
    c.speed = laminar * (u < 5 ? 3 + 0.9 * u : u < 45 ? 2 * u - Math.max(0, 2.5 - (u - 5) * 0.25) : 90);
    c.lit = true; c.V = g.V; c.x = c.y = 0; c.mix = { fuel: g.fuel, inert: g.inert, o2: g.o2 };
  }
  burn(c, dt) {
    const g = c.gas, X = this.D.bore / 2, Y = g.V / this.area, x0 = c.x, y0 = c.y * g.V / c.V;
    c.x = Math.min(X, x0 + dt * c.speed); c.y = Math.min(Y, y0 + dt * c.speed);
    if (!(x0 < c.x || y0 < c.y)) { c.lit = false; return; }
    const n = (c.x ** 2 * c.y - x0 ** 2 * y0) * PI / g.V * g.n * c.eff, fuel = n * c.mix.fuel, o2 = n * c.mix.o2;
    const F = Math.max(0, Math.min(g.fuel * g.n, fuel, 0.08 * o2)), O = Math.max(0, Math.min(g.o2 * g.n, o2, 12.5 * fuel)), made = (F + O) * 34 / 27, total = g.n + made - F - O;
    g.fuel = (g.fuel * g.n - F) / total; g.o2 = (g.o2 * g.n - O) / total; g.inert = (g.inert * g.n + made) / total; g.n = total;
    g.E += F * 0.1 * 48.1e6 * (this.D.burn || 1);
    c.V = g.V;
  }
  step() {
    const { D, fine } = this, dt = this.every / this.rate, h = dt / fine, turn = this.rpm * 2 * PI / 60 * dt, cycle = 4 * PI;
    this.angle = (this.angle + turn) % cycle;
    const advance = (12 + 28 * Math.min(1, Math.max(0, this.rpm - 1000) / 3000)) * PI / 180;
    for (const c of this.cylinders) {
      let a = (this.angle - c.start) % cycle; if (a < 0) a += cycle;
      const V = this.size(a), spark = (a + advance) % cycle;
      if (spark < turn && !this.cut) this.ignite(c);
      c.gas.volume(V);
      c.in = sample(this.inCam, a - 476 * PI / 180 + 2 * PI); c.out = sample(this.exCam, a - 244 * PI / 180 + 2 * PI);
      c.top = V / this.area;
      c.skin = c.top * PI * D.bore + this.area * 2;
    }
    // The throttle: gas 0 to 1, squared like the original, and never quite shut.
    const plate = (D.shut || 0.996) * (1 - this.gas ** 2), open = this.carb * Math.cos(plate * PI / 2), { air, sky, plenum } = this;
    const mix = 10 * 4 / 41;
    for (let i = 0; i < fine; i++) {
      for (const p of this.pipes) { sky.reset(ATM, CELSIUS + 25, 0, 1, 0); flow(sky, p.gas, this.outlet, this.pipeA, 10, h); p.gas.settle(h, 1); }
      air.reset(ATM * (1 + (this.boost || 0)), CELSIUS + 25, 1 - mix, mix * 0.75, mix * 0.25);
      flow(air, plenum, open, 0, 0, h); plenum.settle(h, 0.5);
      for (const c of this.cylinders) {
        const { gas, run, ex } = c, pipe = this.pipes[c.bank].gas;
        gas.E += (CELSIUS + 90 - gas.T) * c.skin * 100 * h;
        flow(plenum, run, this.toRun, 20e-4, this.runA, h); run.settle(h, 0);
        const drawn = flow(run, gas, c.in, this.runA, this.area, h); run.settle(h, 0); gas.settle(h, 0);
        flow(gas, ex, c.out, this.area, this.exA, h); gas.settle(h, 0); ex.settle(h, 0);
        flow(ex, pipe, this.toPipe, this.exA, this.pipeA, h);
        run.settle(h, 0.5); gas.settle(h, 0.5); ex.settle(h, 1);
        if (Math.abs(drawn) > 1e-9) c.lit = false;
        if (c.lit) this.burn(c, h);
      }
    }
    for (const p of this.pipes) { p.last = p.sum; p.sum = 0; }
    const quiet = Math.min(1, this.rpm * PI / 30 / 40) ** 3;
    for (const c of this.cylinders) { // what leaves each cylinder's pipe, heard when it has travelled down the exhaust
      const e = c.ex, sound = quiet * 1600 * (e.P - ATM + 0.1 * e.push(1) + 0.1 * e.push(-1)), late = c.wait[c.at];
      c.wait[c.at] = sound; c.at = (c.at + 1) % c.wait.length;
      this.pipes[c.bank].sum += late * c.loud;
    }
  }
  /** One sample per pipe, before the exhaust's echo. */
  next(out) {
    if (this.tick === 0) this.step();
    const f = ++this.tick / this.every, { jitter } = this.D, noise = this.D.noise * (this.gas + (1 - this.gas) * (0.4 + 1.2 * this.rpm / this.D.red)), rate = this.rate;
    if (this.tick === this.every) this.tick = 0;
    for (let i = 0; i < this.pipes.length; i++) {
      const p = this.pipes[i], v = p.soft.f(p.last + (p.sum - p.last) * f), H = p.history;
      H[p.at] = v; p.at = (p.at + 1) % 10;
      const s = Math.min(9, Math.max(0, p.wobble.f(Math.random() * 9 * jitter))), a = Math.floor(s), b = Math.min(9, a + 1), w = H[(a + p.at) % 10] * (1 - s + a) + H[(b + p.at) % 10] * (s - a);
      p.dc += (w - p.dc) * 0.00131;
      const slope = (w - p.before) * rate; p.before = w;
      const hiss = p.air.f(Math.random() * 2 - 1);
      out[i] = slope * this.D.edge + (w - p.dc) * (noise * hiss + 1 - noise) * (1 - this.D.edge);
    }
  }
}
