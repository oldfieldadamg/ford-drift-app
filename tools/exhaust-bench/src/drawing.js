// The exhaust from above, to scale along its length (widths are drawn larger). Returns SVG as text; no browser here.
const PART = { front: 'pipe', mid: 'pipe', rear: 'pipe', cat: 'cat', resonator: 'res', muffler: 'muf', tail: 'tail', turbo: 'turbo' };
const FOUR = [0, 2, 3, 1]; // fours fire 1-3-4-2: where each cylinder stands
const mean = l => l.reduce((a, b) => a + b, 0) / l.length, f = v => v.toFixed(1);

/** sheet: from fit(). own: the engine's own sheet. wide: px. chosen: id of the part that is being changed. physical: bank of each cylinder on the engine itself. */
export function draw({ sheet, own, wide, chosen, physical }) {
  const n = own[0], home = physical || own.slice(22, 22 + n), goes = sheet.slice(22, 22 + n), rows = Math.max(...goes) + 1, sides = Math.max(...home) + 1, pairs = sheet[2], high = 150, middle = high / 2 - 4;
  const block = Math.min(70, wide * 0.17), left = 4 + block, primary = mean(sheet.slice(14, 14 + n)), second = pairs ? sheet[3] : 0, total = primary + second + sheet.pipes.reduce((t, p) => t + p.len, 0), px = (wide - left - 10) / total;
  const row = b => middle + (rows === 1 ? 0 : (b ? 1 : -1) * 32), thick = d => Math.max(4, d * 135), mark = id => (id === chosen ? ' class="on"' : ''), out = [], x1 = left + primary * px, x2 = x1 + second * px;
  const seen = {}, place = i => { const side = home[i], k = (seen[side] ??= 0, seen[side]++), each = home.filter(b => b === side).length, at = sides === 1 && n === 4 ? FOUR[i] : k; return sides === 1 ? [left, middle + (at - (each - 1) / 2) * 13] : [left - (each - 1 - at) * block / each * 0.85, middle + (side ? 1 : -1) * 27]; };
  const curve = (x, y, to, end) => `M${f(x)} ${f(y)}C${f(x + (to - x) * 0.55)} ${f(y)} ${f(to - (to - x) * 0.45)} ${f(end)} ${f(to)} ${f(end)}`;
  out.push(`<rect class="block" x="4" y="${middle - 27}" width="${f(block)}" height="54" rx="5"/><text class="name" x="${f(4 + block / 2)}" y="${middle + 4}">${n === 8 ? 'V8' : n === 6 ? '6 cyl' : '4 cyl'}</text>`);
  const bore = thick(sheet[1]), head = [];
  const members = b => goes.map((g, i) => (g === b ? i : -1)).filter(i => i >= 0), partner = (i, m) => { const k = m.indexOf(i); return pairs === 2 ? Math.min(k, 3 - k) : k % 2; };
  for (let i = 0; i < n; i++) { const [x, y] = place(i), b = goes[i], m = members(b); head.push(`<path style="stroke-width:${f(bore)}" d="${curve(x, y, x1, row(b) + (pairs && m.length === 4 ? (partner(i, m) ? 9 : -9) : 0))}"/>`); }
  if (pairs) for (let b = 0; b < rows; b++) for (const s of [-9, 9]) head.push(`<path style="stroke-width:${f(thick(sheet[4]))}" d="${curve(x1, row(b) + s, x2, row(b))}"/>`);
  out.push(`<g data-part="header"${mark('header')}>${head.join('')}</g>`);
  let x = x2;
  const joints = [];
  sheet.pipes.forEach((p, i) => {
    const w = p.len * px, t = thick(p.dia), id = PART[p.role], box = ['cat', 'res', 'muf', 'turbo'].includes(id);
    for (let b = 0; b < rows; b++) out.push(`<g data-part="${id}"${mark(id)}><rect class="${box ? 'box' : 'pipe'}${id === 'turbo' ? ' turbo' : ''}" x="${f(x)}" y="${f(row(b) - t / 2)}" width="${f(w + (box ? 0 : 0.6))}" height="${f(t)}" rx="${box ? 4 : 0}"/></g>`);
    x += w;
    joints[i] = x;
  });
  if (rows === 2 && sheet[6] > 0) { const at = joints[sheet[5]], much = sheet[6] > 0.6; out.push(`<g data-part="cross"${mark('cross')}>${(much ? [[-9, 9], [9, -9]] : [[0, 0]]).map(([a, b]) => `<path style="stroke-width:6" d="M${f(at + a)} ${row(0)}L${f(at + b)} ${row(1)}"/>`).join('')}</g>`); }
  if (sheet[10] >= 0) { const at = joints[sheet[10]] - 3, long = sheet[11] * px; for (let b = 0; b < rows; b++) { const dir = rows === 2 && !b ? -1 : 1, y = row(b) + dir * 22; out.push(`<g data-part="side"${mark('side')}><path style="stroke-width:${f(thick(sheet[12]) * 0.8)}" d="M${f(at)} ${row(b)}V${f(y - dir * 6)}Q${f(at)} ${f(y)} ${f(at - 6)} ${f(y)}H${f(Math.max(at - long, left))}"/></g>`); } }
  const feet = total / 0.3048;
  out.push(`<text class="total" x="${f(wide - 6)}" y="${high - 6}">${feet.toFixed(1)} ft (${total.toFixed(1)} m) from valve to tip</text>`);
  return `<svg viewBox="0 0 ${wide} ${high}" width="${wide}" height="${high}" role="img" aria-label="The exhaust from above">${out.join('')}</svg>`;
}
