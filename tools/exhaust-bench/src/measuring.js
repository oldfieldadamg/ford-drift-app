// The worker that measures exhausts, so that the page and the sound go on meanwhile.
import { engine, hang, measure, stockOf } from './measure.js';

let module;
onmessage = async ({ data: { id, code, want, sheet, mic, red } }) => {
  module ||= WebAssembly.compile(code);
  const w = engine(await module, want, mic);
  if (!sheet) { postMessage({ id, stock: stockOf(w) }); return; }
  hang(w, sheet);
  postMessage({ id, ...measure(w, red) });
};
