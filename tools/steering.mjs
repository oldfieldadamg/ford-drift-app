// How hard each car turns for the same tilt of the phone, from 5 to 120 mph, in Drift, on the road and on dirt, beside what was agreed (app/test/steering-curves.json). 40 s.
//   node tools/steering.mjs [part of a car's id]    --write: this is the new agreement    --chart=<file>.png: draws what is agreed, 10% steering, all cars (the F1 car is left out of the bands)
import fs from 'node:fs';
import { PLACES, SPEEDS, TILTS, cars, createHolder } from '../app/test/steer-sweep.js';

const args = process.argv.slice(2), only = args.find(a => !a.startsWith('--')) || '', FILE = new URL('../app/test/steering-curves.json', import.meta.url);
const agreed = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}, now = {};
let changed = 0;
for (const place of Object.keys(PLACES)) {
  now[place] = {};
  console.log(`\n${place}: g at 10% steering${''.padEnd(9)}${SPEEDS.map(s => String(s).padStart(6)).join('')} mph`);
  for (const car of cars(place).filter(c => c.includes(only))) {
    const hold = createHolder(car, place), rows = now[place][car] = SPEEDS.map(mph => TILTS.map(tilt => +hold(mph, tilt).g.toFixed(3))), was = agreed[place]?.[car];
    console.log(car.slice(0, 32).padEnd(34) + rows.map(r => r[0].toFixed(2).padStart(6)).join(''));
    if (was) rows.forEach((r, i) => r.forEach((g, j) => { if (Math.abs(g - was[i][j]) > Math.max(0.01, was[i][j] * 0.08)) { changed++; if (TILTS[j] <= 0.35) console.log(`    ${SPEEDS[i]} mph, ${TILTS[j] * 100}%: ${was[i][j]} g, now ${g}`); } }));
  }
}
console.log(`\n${changed} of the values differ by more than 8% from what was agreed`);
if (args.includes('--write')) {
  for (const [place, all] of Object.entries(now)) agreed[place] = { ...(only ? agreed[place] : {}), ...all };
  fs.writeFileSync(FILE, `{\n${Object.entries(agreed).map(([p, all]) => `"${p}": {\n${Object.entries(all).map(([c, r]) => `"${c}": ${JSON.stringify(r)}`).join(',\n')}\n}`).join(',\n')}\n}\n`);
}

const chart = args.find(a => a.startsWith('--chart='))?.slice(8);
if (chart) {
  const { chromium } = await import('playwright'), W = 900, H = 640, L = 64, R = 150, T = 118, B = 74, MOST = 0.9;
  const x = v => L + (W - L - R) * v / 120, y = g => H - B - (H - T - B) * g / MOST, path = p => p.map(([a, b], i) => `${i ? 'L' : 'M'}${x(a).toFixed(1)} ${y(b).toFixed(1)}`).join('');
  const names = { drift: ['Drift', '#257de0'], dirt: ['Trucks on dirt', '#f47230'], road: ['Road', '#00b894'] }, middle = a => { const s = [...a].sort((p, q) => p - q), n = s.length; return (s[(n - 1) >> 1] + s[n >> 1]) / 2; };
  let svg = '';
  for (const g of [0, 0.2, 0.4, 0.6, 0.8]) svg += `<line x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}" stroke="#e4e4e4"/><text x="${L - 10}" y="${y(g) + 5}" text-anchor="end">${g} g</text>`;
  for (const v of [0, 20, 40, 60, 80, 100, 120]) svg += `<text x="${x(v)}" y="${H - B + 24}" text-anchor="middle">${v}</text>`;
  svg += `<text x="${(L + W - R) / 2}" y="${H - 22}" text-anchor="middle">Speed, mph</text>`;
  for (const [place, [name, ink]] of Object.entries(names)) {
    const all = Object.entries(agreed[place]).filter(([c]) => !c.includes('redbull')).map(([, r]) => r.map(v => v[0])), at = f => SPEEDS.map((v, i) => [v, f(all.map(r => r[i]))]), line = at(middle);
    svg += `<path d="${path(at(a => Math.max(...a)))}${path(at(a => Math.min(...a)).reverse()).replace('M', 'L')}Z" fill="${ink}" opacity=".12"/><path d="${path(line)}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    const [v, g] = line.at(-1);
    svg += `<circle cx="${x(v)}" cy="${y(g)}" r="5" fill="${ink}" stroke="#fff" stroke-width="2"/><text class="n" x="${x(v) + 12}" y="${y(g) + 6}">${name}</text>`;
  }
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(`<body style="margin:0;background:#fff"><svg width="${W}" height="${H}" font-family="system-ui,sans-serif" font-size="16" fill="#666"><style>.n,.t{fill:#191919;font-weight:600}</style><text class="t" x="24" y="38" font-size="23">How hard the car turns for the same small tilt (2.3°)</text><text x="24" y="66">Line: the middle car. Band: all cars but the F1 car. Higher is more sensitive.</text><text x="24" y="100" font-size="14">Sideways pull</text>${svg}</svg>`);
  await page.screenshot({ path: chart });
  await browser.close();
}
