// What can be changed on an exhaust, as the page shows it: names, choices, sliders and one line about what it does. No browser here.
import { canCross, headersFor, LIMITS, sideLength } from '../../../app/src/audio/exhaust.js';

const IN = 25.4;
const inches = (mm, digits) => `${(mm / IN).toFixed(digits)} in`;
/** Units on the screen: [from the setup's unit to the slider, back, step, text]. */
const UNITS = {
  length: [m => m * 1000 / IN, v => v * IN / 1000, 0.5, m => [inches(m * 1000, 1), `${Math.round(m * 100)} cm`]],
  width: [mm => mm / IN, v => v * IN, 0.125, mm => [inches(mm, 2), `${Math.round(mm)} mm`]],
  share: [v => v * 100, v => v / 100, 5, v => [`${Math.round(v * 100)}%`, '']],
  note: [v => v, v => v, 5, v => [`${Math.round(v)} Hz`, `${inches(sideLength(v) * 1000, 0)} long`]],
};
const slider = (key, name, unit, own) => { const [to, back, step, text] = UNITS[unit], [low, high] = LIMITS[key]; return { key, name, own, to, back, step, text, min: Math.ceil(to(low) / step) * step, max: Math.floor(to(high) / step) * step }; };

const HEADERS = {
  equal: ['Equal length', 'All pipes the same length into one collector: even pulses, a clean note.'], pairs: ['4-2-1', 'Pipes join two by two, then once more. Uneven pairs put a low beat under the note.'],
  dual: ['4 into 2', 'Two pipes to the back, each with a muffler of its own. Uneven pairs sound deepest, a bit like a motorcycle.'], crossed: ['180\u00b0 crossover', 'Pipes cross to the other side, so each collector gets even pulses. The V8 burble goes, and a race car\u2019s howl comes.'],
  banks: ['Each side its own', 'No pipes cross, as on a street V8: the uneven burble comes back.'], single: ['6 into 1', 'All six pipes into one collector.'],
};

/** The parts of a setup: [{ id, name, about, choices: { key, list: [[value, name]] }, more, sliders }]. own: stockSizes() of the engine. */
export function cards(motor, own, parts) {
  const { has } = own, header = parts.header || 'stock', four = ['pairs', 'dual'].includes(header), list = [];
  const kinds = headersFor(motor).map(h => [h, h === 'stock' ? 'Car\u2019s own' : h === 'equal' && motor !== 'm50' && !['flat6', 'ecoboost', 'turbos', 'f1'].includes(motor) ? '4-1 equal' : HEADERS[h][0]]);
  list.push({
    id: 'header', name: has.turbo ? 'Manifold' : 'Header', about: header === 'stock' ? 'The first pipes behind the engine. Longer ones lower their ring; unequal ones make the beat uneven.' : HEADERS[header][1],
    choices: [{ key: 'header', list: kinds }, four && { key: 'pairs', name: 'Which cylinders join', list: [['even', motor === 'itb' || motor === 'sr20' || motor === 'beams' ? '1+4, 2+3: even' : 'Far apart: even'], ['uneven', motor === 'itb' || motor === 'sr20' || motor === 'beams' ? '1+2, 3+4: uneven' : 'Close together: uneven']] }].filter(Boolean),
    sliders: [slider('primary', 'Length of the first pipes', 'length', own.primary), slider('bore', 'Diameter of the first pipes', 'width', own.bore), header === 'pairs' && slider('second', 'Length of the second pipes', 'length', own.second), slider('spread', 'Difference in length', 'length', header === 'stock' ? own.spread : 0)].filter(Boolean),
  });
  if (has.cat) list.push({ id: 'cat', name: 'Catalyst', about: 'Its narrow channels soften every pulse. Without it, everything gets louder and sharper.', choices: [{ key: 'cat', list: [['stock', 'Car\u2019s own'], ['sport', 'High-flow'], ['none', 'None']] }], sliders: [] });
  list.push({ id: 'pipe', name: 'Pipe', about: 'The pipe under the car. Length moves the notes it holds on to; a wider one is louder, a narrower one hisses sooner.', choices: [], sliders: [slider('pipe', 'Length', 'length', own.pipe), slider('dia', 'Diameter', 'width', own.dia)] });
  if (canCross(motor, parts)) list.push({ id: 'cross', name: 'Crossover', about: 'Where the two sides meet. An H joins them a little and stays deep; an X mixes them almost fully and is smoother and higher.', choices: [{ key: 'cross', list: [['stock', header === 'dual' ? 'None' : 'Car\u2019s own'], header !== 'dual' && ['none', 'None'], ['h', 'H-pipe'], ['x', 'X-pipe']].filter(Boolean) }], sliders: [] });
  list.push({
    id: 'res', name: 'Resonator', about: 'A small straight-through box with packing. Takes away rasp and hiss, hardly any bass.',
    choices: [{ key: 'res', list: [has.resonator ? ['stock', 'Car\u2019s own'] : ['stock', 'None'], has.resonator && ['none', 'None'], ['packed', 'Straight-through']].filter(Boolean) }],
    sliders: parts.res === 'none' || (!parts.res && !has.resonator) ? [] : [slider('resLen', 'Length', 'length', own.resLen), slider('resDia', 'Diameter', 'width', own.resDia)],
  });
  list.push({
    id: 'muf', name: 'Muffler', about: { packed: 'A pipe with holes and packing around it: loud, clean, a little less rasp.', chambers: 'Empty rooms that throw the pulses back: takes the edge off and leaves the low notes.', quiet: 'The gas goes to and fro three times, as in a family car: the quietest.', none: 'Just pipe.' }[parts.muf] || 'The big box at the back. A larger one is quieter and takes out more of the middle.',
    choices: [{ key: 'muf', list: [has.muffler ? ['stock', 'Car\u2019s own'] : ['stock', 'None'], has.muffler && ['none', 'None'], ['packed', 'Straight-through'], ['chambers', 'Chambered'], ['quiet', 'Three-pass']].filter(Boolean) }],
    sliders: parts.muf === 'none' || (!parts.muf && !has.muffler) ? [] : [slider('mufLen', 'Length', 'length', own.mufLen), slider('mufDia', 'Diameter', 'width', own.mufDia)],
  });
  list.push({ id: 'tail', name: 'Tailpipe', about: 'The last piece. A wider tip takes the edge off, so the tone gets deeper.', choices: [], sliders: [slider('tail', 'Length', 'length', own.tail), slider('tip', 'Diameter of the tip', 'width', own.tip)] });
  list.push({
    id: 'side', name: 'J-pipe', about: 'A closed pipe on the side that swallows one note and its odd multiples. Against drone: hold the revs where it drones, then move this until it goes.',
    choices: [{ key: 'side', list: [['stock', 'None'], [120, 'Fitted']] }], sliders: parts.side ? [slider('side', 'Note it swallows', 'note', 120)] : [],
  });
  list.push({ id: 'pops', name: 'Pops', about: 'Fuel that burns in the pipe when you lift. On a real car this is set in the engine\u2019s computer.', choices: [], sliders: [slider('pops', 'Pops off the gas', 'share', own.pops)] });
  return list;
}
