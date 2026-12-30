// Three courses of the Drift Masters championship, traced by hand from the drawings in its drivers' briefings: edges of the asphalt, the line it expects and its zones. The yardstick for physics/drift-line.js; docs/drift-zones.md has the links.
// Points are pixels of the drawings. m: metres in a pixel, from the length of the cars drawn on them, so sizes are right to about a tenth.
const P = s => s.trim().split(/\s+/).map(p => p.split(',').map(Number));
export const raw = {
 mondello: { m: 0.22,
  right: '1165,0 1130,110 1080,240 1045,320 990,385 920,435 860,452 800,458 740,455 650,450 560,448 440,450 400,465 340,500 290,560 265,610 268,660 290,700 340,750 400,773 520,780 700,785 790,798 830,800 880,795 940,760 985,700 1003,630 995,560 960,505 920,478 870,458 830,452 790,448',
  left: '1215,0 1195,90 1160,215 1112,345 1060,425 975,490 900,505 845,508 795,508 690,510 560,505 470,505 400,525 350,570 330,620 340,660 385,695 440,703 580,712 700,718 850,730 900,710 935,660 940,610 925,570 890,540 845,508 800,506',
  line: '1205,10 1198,40 1190,100 1170,170 1140,230 1100,285 1050,345 985,410 920,450 850,480 780,500 720,505 660,500 600,485 550,475 490,465 440,462 410,464 380,472 330,505 285,560 266,610 270,660 300,710 340,732 380,738 430,735 500,722 560,716 583,716 620,717 670,740 730,768 780,790 830,796 880,790 940,755 985,700 1000,640 998,580 975,530 945,500 910,482 870,468 835,465' },
 riga: { m: 0.293,
  left: '0,893 75,893 150,903 240,925 310,955 370,1000 420,1065 455,1130 480,1190 520,1280 560,1355 610,1430 655,1470 700,1475 900,1475 1060,1475 1130,1490 1180,1530 1260,1590 1320,1630 1370,1645 1410,1635 1440,1600 1442,1560 1420,1525 1385,1500',
  right: '0,925 75,930 150,935 220,955 290,990 350,1040 395,1110 430,1180 455,1255 490,1335 540,1420 625,1495 680,1528 780,1533 900,1525 1000,1527 1080,1545 1150,1585 1230,1635 1290,1680 1350,1700 1410,1700 1460,1670 1485,1620 1488,1560 1470,1510 1430,1478 1400,1470',
  line: '5,902 140,905 200,915 270,938 330,968 390,1020 430,1080 447,1130 462,1200 475,1260 490,1320 520,1370 560,1420 612,1460 660,1480 720,1512 780,1527 830,1524 900,1508 960,1497 1040,1490 1100,1495 1165,1522 1200,1560 1235,1610 1280,1655 1340,1690 1390,1697 1440,1680 1475,1640 1486,1590 1478,1540 1455,1503 1425,1480' },
 ferropolis: { m: 0.25,
  right: '555,95 490,110 400,130 340,145 300,170 250,215 200,290 150,375 122,430 125,480 150,520 185,542 230,545 270,535 305,505 325,460 332,400 340,340 350,305 375,280 407,272 440,282 462,305 470,345 470,400 470,440 485,480 510,530 545,550 590,551 640,537 675,500 688,460 685,420 670,395',
  left: '555,122 480,145 400,162 340,180 290,215 250,255 215,320 180,390 167,440 180,480 210,500 245,495 272,470 285,430 288,370 292,310 310,275 340,245 380,228 420,226 465,240 500,275 512,310 515,340 520,380 528,430 540,470 565,495 600,505 625,490 640,460 638,430 628,410',
  line: '555,108 490,117 430,130 380,148 330,172 275,215 230,260 185,330 150,380 125,425 125,470 145,515 185,537 235,541 280,520 308,485 318,450 305,400 302,340 310,295 335,258 380,235 425,232 470,250 502,290 513,330 505,370 490,420 488,465 500,510 530,543 575,549 625,540 660,510 682,465 680,420 672,400' },
};
// The zones as drawn: name, kind (o: along the outside of a bend, t: a box to touch, i: inner clip), first and last point
export const drawn = {
 mondello: [['OZ1', 't', 1192,87],['IZ2', 'i', 985,412],['OZ3', 't', 693,505],['OZ4', 'o', 395,468,305,705],['OZ5', 't', 583,716],['OZ6', 'o', 818,797,962,505],['OZ7', 't', 835,465]],
 riga: [['OZ1', 'o', 145,905,445,1130],['OZ2', 't', 497,1335],['IZ3', 'i', 628,1465],['OZ4', 't', 785,1527],['OZ5', 't', 1165,1522],['OZ6', 'o', 1300,1665,1425,1475]],
 ferropolis: [['IZ1', 'i', 315,190],['OZ2-4','o',142,388,305,495],['OZ5', 'o', 325,278,510,300],['OZ6-8','o',495,492,675,415]],
};

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Points `step` apart along a polyline. */
function even(q, step) {
  let all = 0, j = 0;
  const s = q.map((p, i) => (all += i ? far(p, q[i - 1]) : 0)), n = Math.round(all / step);
  return Array.from({ length: n + 1 }, (_, k) => {
    const t = all * k / n;
    while (j < q.length - 2 && s[j + 1] < t) j++;
    const f = (t - s[j]) / (s[j + 1] - s[j] || 1);
    return [q[j][0] + (q[j + 1][0] - q[j][0]) * f, q[j][1] + (q[j + 1][1] - q[j][1]) * f];
  });
}
/** A smooth curve through the points (Catmull-Rom, centripetal). */
function smooth(p, step) {
  const q = [], mix = (u, v, s, e, t) => u.map((x, j) => (x * (e - t) + v[j] * (t - s)) / (e - s));
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]], t1 = Math.sqrt(far(a, b) || 1), t2 = t1 + Math.sqrt(far(b, c)), t3 = t2 + Math.sqrt(far(c, d) || 1), n = Math.ceil(far(b, c) / step * 4);
    for (let k = 0; k < n; k++) { const t = t1 + (t2 - t1) * k / n, B = mix(b, c, t1, t2, t); q.push(mix(mix(mix(a, b, 0, t1, t), B, 0, t2, t), mix(B, mix(c, d, t2, t3, t), t1, t3, t), t1, t2, t)); }
  }
  return even([...q, p.at(-1)], step);
}

/** A course as physics/drift-line.js takes it, in game units: pts, tan, nrm, len, edges { lo, hi }, and line: where the drawing has the car. */
export function course(key) {
  const s = raw[key].m * 10.17, [L, R, way] = ['left', 'right', 'line'].map(k => smooth(P(raw[key][k]).map(p => [p[0] * s, p[1] * s]), 5));
  let mid = [], k = 0;
  for (let i = 0; i < L.length; i += 4) { // half way between each point of one edge and the nearest of the other
    const from = i ? k : 0;
    for (let j = Math.max(0, from - 90), d = Infinity; j < Math.min(R.length, from + 90); j++) if (far(L[i], R[j]) < d) { d = far(L[i], R[j]); if (j >= from) k = j; }
    mid.push([(L[i][0] + R[k][0]) / 2, (L[i][1] + R[k][1]) / 2]);
  }
  for (let q = 0; q < 60; q++) mid = mid.map((p, i) => (i && i < mid.length - 1 ? p.map((v, j) => (mid[i - 1][j] + 2 * v + mid[i + 1][j]) / 4) : p));
  const pts = even(mid, 9), n = pts.length, tan = pts.map((_, i) => { const a = pts[Math.max(0, i - 3)], b = pts[Math.min(n - 1, i + 3)], l = far(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), nrm = tan.map(t => [-t[1], t[0]]);
  const beside = list => { // how far beside each point of the middle a line runs
    let h = 20, last = NaN;
    const d = pts.map((p, i) => {
      let best;
      for (let j = Math.max(0, h - 40); j < Math.min(list.length - 1, h + 60); j++) {
        const along = q => (q[0] - p[0]) * tan[i][0] + (q[1] - p[1]) * tan[i][1], u = along(list[j]), v = along(list[j + 1]);
        if (u > 0 || v <= 0) continue;
        const f = u / (u - v), x = list[j][0] + (list[j + 1][0] - list[j][0]) * f - p[0], y = list[j][1] + (list[j + 1][1] - list[j][1]) * f - p[1], off = x * nrm[i][0] + y * nrm[i][1];
        if (!best || Math.abs(off) < Math.abs(best[0])) best = [off, j];
      }
      if (best && Math.abs(best[0]) < 160) [last, h] = best;
      return last;
    }), first = d.find(v => !Number.isNaN(v));
    return Float64Array.from(d, v => (Number.isNaN(v) ? first : v));
  };
  return { key, pts, tan, nrm, open: true, len: (n - 1) * 9, width: 142, edges: { lo: beside(L), hi: beside(R) }, line: beside(way) };
}

/** Its zones: { name, kind, a, b: first and last point, side: plus along nrm }. */
export function zonesOf(c) {
  const s = raw[c.key].m * 10.17;
  let from = 0;
  const find = (x, y) => { let d = Infinity, k = from; for (let i = Math.max(0, from - 5); i < c.pts.length; i++) { const e = far(c.pts[i], [x * s, y * s]); if (e < d) { d = e; k = i; } if (d < 90 && e > d + 300) break; } return (from = k); };
  return drawn[c.key].map(([name, kind, x, y, u, v]) => { const a = find(x, y), b = u ? find(u, v) : a; return { name, kind, a, b, side: Math.sign((x * s - c.pts[a][0]) * c.nrm[a][0] + (y * s - c.pts[a][1]) * c.nrm[a][1]) }; });
}
