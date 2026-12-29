"""The drawings behind the menu pages, from formulas: python3 tools/flair.py (needs numpy), 2 s. Writes app/data/flair/on.svg (the outlines of circuits) and off.svg (the height lines of a map).
They are only fetched when a menu page is seen, so they do not count in the start download. Colours: ui/theme.css has the pages', these are lines that show through at a few percent."""
import json
import pathlib
import numpy as np

ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / 'app/data/flair'
W, H = 760, 1000


def contours(z, level, cell):
    """Marching squares, joined into lines."""
    ends, h, w = {}, *z.shape
    def cut(a, b, za, zb):
        t = (level - za) / (zb - za)
        return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
    pieces = []
    for j in range(h - 1):
        for i in range(w - 1):
            c = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            v = [z[q[1], q[0]] for q in c]
            hit = [(c[k], c[(k + 1) % 4]) + (v[k], v[(k + 1) % 4]) for k in range(4) if (v[k] > level) != (v[(k + 1) % 4] > level)]
            at = [tuple(round(x * cell, 2) for x in cut(*q)) for q in hit]
            pieces += [(at[k], at[k + 1]) for k in range(0, len(at) - 1, 2)]
    for a, b in pieces:
        ends.setdefault(a, []).append(b)
        ends.setdefault(b, []).append(a)
    seen, lines = set(), []
    starts = [p for p, n in ends.items() if len(n) == 1] + list(ends)
    for s in starts:
        if s in seen:
            continue
        line, p = [s], s
        seen.add(s)
        while True:
            q = next((n for n in ends[p] if n not in seen), None)
            if q is None:
                break
            seen.add(q)
            line.append(q)
            p = q
        if len(line) > 8:
            if s in ends[p] and len(line) > 2:
                line.append(s)
            lines.append(line)
    return lines


def smooth(line):
    """Every second point as a curve through the middles: short to write, and round."""
    p = [line[0]] + line[1:-1:2] + [line[-1]]
    d = f'M{p[0][0]:.0f} {p[0][1]:.0f}'
    for a, b in zip(p[1:-1], p[2:]):
        d += f'Q{a[0]:.0f} {a[1]:.0f} {(a[0] + b[0]) / 2:.0f} {(a[1] + b[1]) / 2:.0f}'
    return d


def off():
    rng, cell = np.random.default_rng(7), 12
    y, x = np.mgrid[0:H // cell + 2, 0:W // cell + 2] * cell
    z = np.zeros(x.shape)
    for size, high, many in ((260, 1, 5), (130, .42, 12), (60, .1, 26)):  # hills: large, middling, small
        for _ in range(many):
            cx, cy, a, k = rng.uniform(-60, W + 60), rng.uniform(-60, H + 60), rng.uniform(0, 3.14), rng.uniform(1, 2)
            u, v = (x - cx) * np.cos(a) + (y - cy) * np.sin(a), (y - cy) * np.cos(a) - (x - cx) * np.sin(a)
            z += high * rng.choice([1, 1, -.6]) * np.exp(-(u * u * k + v * v / k) / (2 * size * size / 4))
    levels = np.linspace(z.min(), z.max(), 24)[1:-1]
    thin = ''.join(smooth(l) for k, e in enumerate(levels) if k % 5 for l in contours(z, e, cell))
    thick = ''.join(smooth(l) for e in levels[::5] for l in contours(z, e, cell))  # every fifth line is bold, as on a real map
    return f'<g fill="none" stroke="#f2bd7f"><path stroke-opacity=".11" d="{thin}"/><path stroke-opacity=".2" stroke-width="1.6" d="{thick}"/></g>'


def on():
    roads = json.loads((ROOT / 'app/data/track-drawings.json').read_text())
    out = '<path stroke="#8fbcff" stroke-opacity=".045" d="' + ''.join(f'M{x} 0l{-H * .5:.0f} {H}' for x in range(-20, W + 520, 14)) + '"/>'
    for name, (x, y), size, turn in (('suzuka', (-70, 90), 3.7, -8), ('spa', (120, 560), 3.6, 12)):
        way = roads[name]['road']
        place = f'transform="translate({x} {y}) rotate({turn} {120 * size:.0f} {80 * size:.0f}) scale({size})"'
        out += f'<g {place} fill="none" stroke-linejoin="round" stroke="#8fbcff"><path stroke-width="4.6" stroke-opacity=".1" d="{way}"/><path stroke-width=".35" stroke-opacity=".3" stroke-dasharray="3 3" d="{way}"/></g>'
    return out


OUT.mkdir(exist_ok=True)
for name, make in (('on', on), ('off', off)):
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">{make()}</svg>\n')
    print(name, (OUT / f'{name}.svg').stat().st_size)
