// g-force over time, as the instruments of a crash test draw it: of the cabin floor, or of the dummy's head and chest.
/** lines: [{ t, list, color, name }], all in g; over: how long the crash lasts, s; t: now. */
export function drawChart(canvas, lines, over, t) {
  const r = Math.min(2, devicePixelRatio), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !lines.length) return;
  if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
  const g = canvas.getContext('2d'), end = Math.min(lines[0].t.at(-1), Math.max(0.16, Math.min(over * 1.25, 0.3))), all = lines.map(l => { const n = l.t.findIndex(v => v > end); return l.list.slice(0, n < 0 ? undefined : n); }), most = Math.max(...all.map(l => l.reduce((a, v) => Math.max(a, v), 0))), step = most > 100 ? 50 : 10, top = Math.max(20, Math.ceil(most / step) * step), X = v => 26 + v / end * (w - 26), Y = v => h - 13 - v / top * (h - 20);
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.font = '11px system-ui'; g.textBaseline = 'middle';
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; for (const v of [0, top / 2, top]) { g.beginPath(); g.moveTo(26, Math.round(Y(v)) + 0.5); g.lineTo(w, Math.round(Y(v)) + 0.5); g.stroke(); }
  g.fillStyle = '#aeb6bf'; g.textAlign = 'left'; g.fillText(`${top} g`, 0, Y(top) + 1); g.fillText('0', 0, Y(0)); g.textBaseline = 'alphabetic'; g.textAlign = 'right'; g.fillText(`${Math.round(end * 1000)} ms`, w, h - 1);
  if (lines[0].name) { let x = 26; g.textAlign = 'left'; for (const l of lines) { g.fillStyle = l.color; g.fillText(l.name, x, h - 1); x += g.measureText(l.name).width + 12; } }
  const line = (l, list, upTo, color, wide) => { g.beginPath(); for (let i = 0; i < list.length && l.t[i] <= upTo; i++) i ? g.lineTo(X(l.t[i]), Y(list[i])) : g.moveTo(X(l.t[i]), Y(list[i])); g.strokeStyle = color; g.lineWidth = wide; g.stroke(); };
  lines.forEach((l, i) => line(l, all[i], 1e9, 'rgba(255,255,255,.3)', 1)); lines.forEach((l, i) => line(l, all[i], t, l.color, 2));
}
