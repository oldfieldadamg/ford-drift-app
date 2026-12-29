// Starts a simulated engine on the browser's sound thread. Loaded when the first sound is made, so the start download does not grow.
import code from './firing/firing.wasm?url&no-inline';
import worklet from './firing/worklet.js?url&no-inline';
import { fit } from './exhaust.js';
import { createWatch } from './simulated.js';

const ready = new WeakMap(); // the bytes of the simulation, by context
export function prepare(ctx) {
  if (!ready.has(ctx)) {
    const all = Promise.all([fetch(code).then(r => { if (!r.ok) throw new Error(`${r.status} for the engine sound`); return r.arrayBuffer(); }), ctx.audioWorklet.addModule(worklet)]);
    ready.set(ctx, all);
    all.catch(() => ready.delete(ctx)); // the next car tries again
  }
  return ready.get(ctx);
}

/** want: from simulated(). out: where it is heard. onSlow(): the device cannot keep up. onEnd(): it broke. */
export async function simulate(ctx, { motor, engine, cabin, settings, levels, idle, exhaust }, out, { onSlow, onEnd }) {
  const [bytes] = await prepare(ctx), watch = createWatch();
  const node = new AudioWorkletNode(ctx, 'engine-firing', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { code: bytes, engine, cabin, settings, levels }, parameterData: { rpm: idle } });
  const { rpm, gas, cut } = Object.fromEntries(node.parameters), tell = d => node.port.postMessage(d);
  let on = false, inside = 0, share = 0, stock, parts = exhaust;
  const hang = () => { if (stock) tell({ sheet: fit(motor, stock, parts) }); };
  node.onprocessorerror = onEnd;
  node.port.onmessage = ({ data }) => { if (data.stock) { ({ stock } = data); if (parts) hang(); return; } share = data; if (watch(data)) onSlow(); };
  node.connect(out);
  return {
    /** The share of the sound thread's time that it takes. */
    get share() { return share; },
    get inside() { return !!inside; },
    set on(v) { if (v !== on) tell({ on: on = v }); },
    /** Another exhaust on the running engine: parts as in exhaust.js, none for the car's own. */
    exhaust(next) { parts = next; hang(); },
    /** Once per picture. seat: heard from the driver's seat. */
    drive(revs, pedal, sparkless, seat) {
      const t = ctx.currentTime;
      if (+seat !== inside) tell({ wanted: inside = +seat });
      rpm.setTargetAtTime(revs, t, 0.008);
      gas.setTargetAtTime(pedal, t, 0.02);
      cut.setValueAtTime(sparkless ? 1 : 0, t);
    },
    end() { node.port.onmessage = node.onprocessorerror = null; tell({ on: false, alive: false }); setTimeout(() => node.disconnect(), 60); },
  };
}
