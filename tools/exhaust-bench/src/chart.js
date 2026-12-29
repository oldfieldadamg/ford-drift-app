// The sound's spectrum: the car's own exhaust and the setup, in thirds of an octave.
import { BANDS } from './measure.js';

const TICKS = [[50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [2000, '2k'], [5000, '5k']], RANGE = 48, HIGH = 190, ROOM = { left: 34, right: 10, top: 8, bottom: 22 };
const hertz = v => (v >= 1000 ? `${+(v / 1000).toFixed(1)} kHz` : `${Math.round(v)} Hz`);

/** box: where it goes. table: where the numbers go. */
export function createChart(box, table) {
  let last;
  function show({ own, mine, name }) {
    last = { own, mine, name };
    const wide = Math.max(280, box.clientWidth), top = Math.ceil(Math.max(...own.bands, ...(mine?.bands || [])) / 6) * 6;
    const x = hz => ROOM.left + Math.log2(hz / BANDS[0]) / Math.log2(BANDS.at(-1) / BANDS[0]) * (wide - ROOM.left - ROOM.right), y = v => ROOM.top + Math.min(RANGE, Math.max(0, top - v)) / RANGE * (HIGH - ROOM.top - ROOM.bottom);
    const line = bands => bands.map((v, i) => `${i ? 'L' : 'M'}${x(BANDS[i]).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const grid = [0, 12, 24, 36, 48].map(d => `<line x1="${ROOM.left}" x2="${wide - ROOM.right}" y1="${y(top - d)}" y2="${y(top - d)}"/><text x="${ROOM.left - 6}" y="${y(top - d) + 4}" text-anchor="end">${d ? `\u2212${d}` : '0'}</text>`).join('');
    box.innerHTML = `<div class="legend"><span><i class="own"></i>Car\u2019s own</span>${mine ? `<span><i class="mine"></i>${name}</span>` : ''}<span class="unit">dB</span></div><svg viewBox="0 0 ${wide} ${HIGH}" width="${wide}" height="${HIGH}" role="img" aria-label="Loudness of each pitch"><g class="grid">${grid}${TICKS.map(([hz, t]) => `<text x="${x(hz)}" y="${HIGH - 5}" text-anchor="middle">${t}</text>`).join('')}<text x="${wide - ROOM.right}" y="${HIGH - 5}" text-anchor="end">Hz</text></g><path class="own" d="${line(own.bands)}"/>${mine ? `<path class="mine" d="${line(mine.bands)}"/>` : ''}<line class="hair" y1="${ROOM.top}" y2="${HIGH - ROOM.bottom}" hidden/></svg><div class="tip" hidden></div>`;
    const svg = box.querySelector('svg'), hair = box.querySelector('.hair'), tip = box.querySelector('.tip');
    svg.onpointermove = svg.onpointerdown = e => {
      const at = (e.clientX - svg.getBoundingClientRect().left), i = BANDS.reduce((best, hz, k) => (Math.abs(x(hz) - at) < Math.abs(x(BANDS[best]) - at) ? k : best), 0), px = x(BANDS[i]);
      hair.removeAttribute('hidden'); hair.setAttribute('x1', px); hair.setAttribute('x2', px);
      tip.hidden = false;
      tip.innerHTML = `<b>${hertz(BANDS[i])}</b>Car\u2019s own ${Math.round(own.bands[i] - top)} dB${mine ? `<br>${name} ${Math.round(mine.bands[i] - top)} dB` : ''}`;
      tip.style.left = `${Math.min(wide - 130, Math.max(0, px - 60))}px`;
    };
    svg.onpointerleave = () => { hair.setAttribute('hidden', ''); tip.hidden = true; };
    table.innerHTML = `<table><tr><th>Pitch</th><th>Car\u2019s own</th>${mine ? `<th>${name}</th><th>Change</th>` : ''}</tr>${BANDS.map((hz, i) => `<tr><td>${hertz(hz)}</td><td>${(own.bands[i] - top).toFixed(1)}</td>${mine ? `<td>${(mine.bands[i] - top).toFixed(1)}</td><td>${(mine.bands[i] - own.bands[i]).toFixed(1)}</td>` : ''}</tr>`).join('')}</table>`;
  }
  return { show, redraw() { if (last) show(last); } };
}
