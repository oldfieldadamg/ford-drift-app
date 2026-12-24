import { Engine } from './physics.js';
import { ENGINES } from './engines.js';
const { AudioWorkletProcessor, registerProcessor, sampleRate } = globalThis;

registerProcessor('engine-sim', class extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [['rpm', 800], ['gas', 0], ['cut', 0]].map(([name, defaultValue]) => ({ name, defaultValue, automationRate: 'k-rate' })); }
  constructor({ processorOptions: o }) {
    super();
    this.engine = new Engine(ENGINES[o.engine], sampleRate, o); this.engine.rpm = o.rpm || ENGINES[o.engine].idle; this.pair = [0, 0]; this.alive = true;
    for (let i = 0; i < sampleRate * 0.4; i++) this.engine.next(this.pair); // running already when it is first heard
    this.port.onmessage = () => { this.alive = false; };
  }
  process(_, [out], { rpm, gas, cut }) {
    const { engine, pair } = this, from = engine.rpm, n = out[0].length;
    engine.gas = gas[0]; engine.cut = cut[0] > 0.5;
    for (let i = 0; i < n; i++) { engine.rpm = from + (rpm[0] - from) * i / n; engine.next(pair); for (let k = 0; k < out.length; k++) out[k][i] = pair[k] || 0; }
    return this.alive;
  }
});
/** The original's levelling: the loudest recent sample always comes out equally loud. */
registerProcessor('engine-level', class extends AudioWorkletProcessor {
  constructor() { super(); this.peak = 1e-9; this.gain = 0; }
  process([x], [out]) {
    if (!x.length) return true;
    for (let i = 0; i < x[0].length; i++) {
      let top = 0;
      for (const c of x) top = Math.max(top, Math.abs(c[i]));
      this.peak = Math.max(top, this.peak * 0.9998, 1e-9); this.gain = 0.9 * this.gain + 0.07 / this.peak;
      for (let k = 0; k < out.length; k++) out[k][i] = Math.max(-1, Math.min(1, (x[k] || x[0])[i] * this.gain));
    }
    return true;
  }
});
