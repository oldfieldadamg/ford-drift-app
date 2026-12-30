// The g-force on the cabin floor over time, as the instruments of a crash test draw it.
export function drawChart(canvas, told, t) {
  const r = Math.min(2, devicePixelRatio), w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
  if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
  const g = canvas.getContext('2d'), { trace } = told, end = Math.min(trace.t.at(-1), Math.max(0.16, Math.min(told.over * 1.25, 0.3))), n = trace.t.findIndex(v => v > end), list = trace.x.slice(0, n < 0 ? undefined : n).map((x, i) => Math.hypot(x, trace.z[i])), top = Math.max(20, Math.ceil(Math.max(...list) / 10) * 10), X = v => v / end * w, Y = v => h - 13 - v / top * (h - 20);
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.font = '11px system-ui'; g.textBaseline = 'middle';
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; for (const v of [0, top / 2, top]) { g.beginPath(); g.moveTo(26, Math.round(Y(v)) + 0.5); g.lineTo(w, Math.round(Y(v)) + 0.5); g.stroke(); }
  g.fillStyle = '#aeb6bf'; g.textAlign = 'left'; g.fillText(`${top} g`, 0, Y(top) + 1); g.fillText('0', 0, Y(0)); g.textBaseline = 'alphabetic'; g.textAlign = 'right'; g.fillText(`${Math.round(end * 1000)} ms`, w, h - 1); g.textBaseline = 'middle';
  const line = (upTo, color, wide) => { g.beginPath(); list.forEach((v, i) => { const x = 26 + X(trace.t[i]) * (w - 26) / w; if (trace.t[i] <= upTo) i ? g.lineTo(x, Y(v)) : g.moveTo(x, Y(v)); }); g.strokeStyle = color; g.lineWidth = wide; g.stroke(); };
  line(1e9, 'rgba(255,255,255,.35)', 1); line(t, '#4a9dff', 2);
}
