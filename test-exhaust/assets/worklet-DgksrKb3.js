// Runs the engine simulation (firing.wasm, from tools/engine-sound/) on the browser's sound thread. simulate.js starts it and tells it the revs.
// The build copies this file as it is, so it imports nothing.
const FADE = 0.012, WARM = 0.25, EACH = 0.5; // seconds: fading in and out, running unheard at the start, between two reports of the cost

registerProcessor('engine-firing', class extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [['rpm', 800], ['gas', 0], ['cut', 0]].map(([name, defaultValue]) => ({ name, defaultValue, automationRate: 'k-rate' })); }

  /** code: the bytes of firing.wasm. engine: its number in cars.h. cabin: the number of another cabin than this engine's own. settings: its levels and idle air. levels: how loud, outside and from the driver's seat. */
  constructor({ processorOptions: { code, engine, cabin, settings, levels } }) {
    super();
    const none = () => 8, wasm = new WebAssembly.Instance(new WebAssembly.Module(code), { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports;
    wasm._initialize();
    wasm.begin(sampleRate, engine, ...settings);
    if (cabin) wasm.cabin(cabin);
    Object.assign(this, { wasm, levels, alive: true, on: false, inside: 0, wanted: 0, gain: 0, warm: WARM * sampleRate, busy: 0, heard: 0 });
    this.port.onmessage = ({ data }) => { Object.assign(this, data); }; // { on, wanted, alive, sheet: another exhaust, from exhaust.js }
    this.port.postMessage({ stock: Array.from(this.paper()) });
  }

  /** The exhaust as it is now, as numbers: see glue.cpp. */
  paper() { return new Float64Array(this.wasm.memory.buffer, this.wasm.exhaust(), 80); }

  process(_, [out], { rpm, gas, cut }) {
    const n = out[0].length, change = this.inside !== this.wanted || !!this.sheet, goal = this.on && this.warm <= 0 && !change ? this.levels[this.inside] : 0;
    if (this.warm <= 0 && this.gain === 0 && goal === 0) { // nothing to be heard: costs nothing
      if (!change || !this.alive) return this.alive;
      this.inside = this.wanted;
      this.wasm.mic(this.inside ? 3 : 0);
      this.warm = 0.03 * sampleRate; // its filters have not run for a while
      if (this.sheet) { this.paper().set(this.sheet); this.wasm.refit(); this.sheet = undefined; this.warm = 0.08 * sampleRate; } // the new pipes have to fill with sound
    }
    const from = Date.now(), at = this.wasm.render(n, rpm[0], gas[0], cut[0] > 0.5 ? 1 : 0), pcm = new Float32Array(this.wasm.memory.buffer, at, 2 * n);
    const step = Math.max(...this.levels) / (FADE * sampleRate), right = out[1];
    let { gain } = this;
    for (let i = 0; i < n; i++) {
      gain = goal > gain ? Math.min(goal, gain + step) : Math.max(goal, gain - step);
      out[0][i] = pcm[2 * i] * gain;
      if (right) right[i] = pcm[2 * i + 1] * gain;
    }
    this.gain = gain;
    this.warm -= n;
    this.busy += Date.now() - from; // whole milliseconds, right on average
    this.heard += n / sampleRate;
    if (this.heard >= EACH) { this.port.postMessage(this.busy / 1000 / this.heard); this.busy = this.heard = 0; }
    return this.alive || this.gain > 0;
  }
});
