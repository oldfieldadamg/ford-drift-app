"""The fine surfaces of a race car's cabin (nylon, gathered seams, satin black paint, worn leather, brushed metal, ...), as one picture: app/data/cloth/race.webp.
    python3 tools/cloth-race.py      about 10 s; needs numpy and Pillow
All worked out here from formulas, nothing is a photo; what they should look like comes from photos of real GT40s (docs/gt40.md).
One square of 512 x 512 for each pattern in LAYERS of app/src/core/cloth-kinds.js, one below the other; from left to right how high the surface is, how bright and how rough. Every square repeats without an edge.
How large a square is on the car: TILE in tools/gt40/looks.mjs.
"""
import numpy as np
from PIL import Image
from pathlib import Path

N = 512
Y, X = np.mgrid[0:N, 0:N] / N
F = np.fft.fftfreq(N)


def blur(a, across, down=None):
    """Over the edges; px across and down."""
    down = across if down is None else down
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * np.pi ** 2 * ((across * F[None, :]) ** 2 + (down * F[:, None]) ** 2))))


def noise(seed, across, down=None):
    a = blur(np.random.default_rng(seed).standard_normal((N, N)), across, down)
    return (a - a.mean()) / a.std()


def unit(a, low=0.5, high=99.5):
    a0, a1 = np.percentile(a, [low, high])
    return np.clip((a - a0) / (a1 - a0), 0, 1)


def clip(a):
    return np.clip(a, 0, 1)


def at(a, y, x):
    """a looked up at shifted places, over the edges."""
    y, x = (y * N) % N, (x * N) % N
    y0, x0 = np.floor(y).astype(int), np.floor(x).astype(int)
    fy, fx = y - y0, x - x0
    g = lambda j, i: a[j % N, i % N]
    return (g(y0, x0) * (1 - fx) + g(y0, x0 + 1) * fx) * (1 - fy) + (g(y0 + 1, x0) * (1 - fx) + g(y0 + 1, x0 + 1) * fx) * fy


def scratches(seed, count, long, wide=0.6, bend=0.15, way=None):
    """Thin lines, 0 to 1. long: of the longest, as a share of the square. way: their direction and how far they stray from it."""
    r, out = np.random.default_rng(seed), np.zeros((N, N))
    for _ in range(count):
        a = r.random() * np.pi if way is None else way[0] + r.normal() * way[1]
        n = max(4, int(long * N * r.random() ** 2.2))
        turn = np.cumsum(r.normal(0, bend / 12, n)) + a
        px, py = r.random() * N + np.cumsum(np.cos(turn)), r.random() * N + np.cumsum(np.sin(turn))
        depth = (0.25 + 0.75 * r.random() ** 2) * np.sin(np.linspace(0.05, np.pi - 0.05, n)) ** 0.5
        np.maximum.at(out, (py.astype(int) % N, px.astype(int) % N), depth)
    return clip(blur(out, wide) * (2.2 * wide + 0.4))


def cells(count, jitter, seed):
    r = np.random.default_rng(seed)
    grid = np.stack(np.meshgrid(np.arange(count), np.arange(count), indexing='ij'), -1).reshape(-1, 2)
    p0 = (grid + 0.5 + (r.random((count * count, 2)) - 0.5) * jitter) / count
    near, second = np.full((N, N), 9.0), np.full((N, N), 9.0)
    cy, cx = (Y * count).astype(int), (X * count).astype(int)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            p = p0[((cy + dy) % count) * count + (cx + dx) % count]
            d = np.hypot((p[..., 0] - Y + 0.5) % 1 - 0.5, (p[..., 1] - X + 0.5) % 1 - 0.5) * count
            second = np.where(d < near, near, np.minimum(second, d))
            near = np.minimum(near, d)
    return near, second


def nylon():
    """Plain weave: threads of 0.45 mm, over and under in turn, each a little uneven, with pulls where one is tighter. The square is 3 cm."""
    k = 64
    wobble = 0.12 * noise(1, 30) / k
    u, v = (X + wobble) * k, (Y + 0.12 * noise(2, 30) / k) * k
    i, j = np.floor(u), np.floor(v)
    du, dv = u - i - 0.5, v - j - 0.5
    over = (i + j) % 2 < 1
    warp = np.sqrt(clip(1 - (du * 1.75) ** 2)) * (0.62 + 0.38 * np.cos(dv * np.pi))
    weft = np.sqrt(clip(1 - (dv * 1.75) ** 2)) * (0.62 + 0.38 * np.cos(du * np.pi))
    h = np.where(over, warp, weft)
    thread = blur(np.tile(np.random.default_rng(3).standard_normal((1, N)), (N, 1)), 2.5, 30) * 4 + blur(np.tile(np.random.default_rng(4).standard_normal((N, 1)), (1, N)), 30, 2.5) * 4
    b = 0.66 + 0.24 * h + 0.05 * thread / thread.std() * 0.6 + np.where(over, 0.04, 0)
    return unit(h, 0, 100), clip(b), clip(0.55 + 0.2 * (1 - h) + 0.06 * noise(5, 12))


def pucker():
    """Cloth gathered by a seam. Down: 0 is the seam, 1 as far from it as from the next (the square repeats, so both edges have one). Across: along the seam. Folds start at each stitch, run out and join each other."""
    far = np.minimum(Y, 1 - Y) * 2  # 0 at the seam, 1 in the middle
    r, h = np.random.default_rng(11), np.zeros((N, N))
    for side in (0, 1):
        y = Y if side == 0 else 1 - Y
        for _ in range(46):
            x0, long, lean, wide, deep = r.random(), 0.16 + 0.62 * r.random() ** 1.6, r.normal() * 0.16, 0.007 + 0.012 * r.random(), 0.35 + 0.65 * r.random()
            t = clip(y / long)
            mid = x0 + lean * t * t * long * 2
            d = (X - mid + 0.5) % 1 - 0.5
            w = wide * (0.8 + 1.9 * t)
            h += deep * np.exp(-(d / w) ** 2) * (1 - t) ** 0.8 * (t < 1) * np.minimum(1, y / 0.012)
            h -= 0.45 * deep * np.exp(-((d - 1.7 * w) / w) ** 2) * (1 - t) ** 0.8 * (t < 1)
    h = blur(h, 1.2)
    h = h / np.abs(h).max() * 0.55 + 0.42 + 0.05 * noise(12, 16, 40) * far
    # the seam: a groove, and a row of stitches 5 mm beside it on both sides
    groove = np.exp(-(np.minimum(Y, 1 - Y) / 0.010) ** 2)
    h -= 0.42 * groove
    b = 0.86 - 0.5 * groove + 0.10 * (unit(h) - 0.5)
    rough = 0.6 + 0.0 * X
    for y in (0.062, 1 - 0.062):
        u = (X * 26) % 1 - 0.5
        body = np.sqrt(clip(1 - (np.abs(u) / 0.36) ** 3)) * np.sqrt(clip(1 - ((Y - y) / 0.0085) ** 2))
        dip = np.exp(-((Y - y) / 0.016) ** 2)
        h -= 0.10 * dip
        h = np.where(body > 0.05, h + 0.24 * body, h)
        b = np.where(body > 0.05, 0.80 + 0.2 * body, b - 0.10 * dip)
    return clip(h), clip(b), clip(rough + 0.08 * noise(13, 8))


def satin():
    """Satin black paint on glass fibre and sheet metal: the skin of a spray gun, dust in the paint, scratches down to a paler layer. The square is 30 cm."""
    skin = 0.55 * noise(21, 3.2) + 0.45 * noise(22, 7)
    long, short = scratches(23, 80, 0.8), scratches(24, 900, 0.10, 0.5)
    r = np.random.default_rng(25)
    specks = np.zeros((N, N))
    specks[r.integers(0, N, 420), r.integers(0, N, 420)] = r.random(420) ** 2
    specks = clip(blur(specks, 0.8) * 5)
    scuff = clip(noise(26, 26) - 1.1) * clip(scratches(27, 5200, 0.05, 0.5, way=(0.5, 0.5)) * 1.2)
    h = 0.5 + 0.055 * skin - 0.28 * long - 0.10 * short + 0.35 * specks - 0.10 * scuff
    b = 0.60 + 0.02 * noise(28, 40) + 0.34 * long + 0.16 * short + 0.25 * specks + 0.35 * scuff
    return clip(h), clip(b), clip(0.42 + 0.05 * noise(29, 30) + 0.05 * skin + 0.35 * long + 0.22 * short + 0.5 * scuff)


def worn():
    """Leather of a steering wheel after many races: grain, creases, and the black rubbed off its tops down to pale skin. The square is 9 cm."""
    a, b = cells(58, 1, 31)
    c, d = cells(25, 1, 32)
    grain, crease = clip((b - a) / 0.34) ** 0.6, clip((d - c) / 0.16) ** 0.7
    h = 0.62 * grain + 0.38 * crease + 0.06 * noise(33, 3)
    rubbed = clip(noise(34, 20) * 0.55 + noise(35, 5) * 0.4 - 0.25) * clip(grain * 1.5 - 0.55)
    flakes = clip(noise(36, 1.6) * 0.6 + noise(37, 14) * 0.7 - 1.35) * 1.6
    bright = 0.52 + 0.10 * (grain - 0.5) - 0.12 * (1 - crease) + 0.30 * clip(rubbed) + 0.42 * clip(flakes)
    return unit(h), clip(bright), clip(0.42 + 0.22 * (1 - grain) + 0.25 * clip(rubbed) + 0.3 * clip(flakes))


def brushed():
    """Aluminium rubbed in one direction (across), with a few later scratches and dull spots."""
    fine = blur(np.random.default_rng(41).standard_normal((N, N)), 60, 0.55)
    coarse = blur(np.random.default_rng(42).standard_normal((N, N)), 90, 2.2)
    lines = 0.75 * fine / fine.std() + 0.15 * coarse / coarse.std()
    marks = scratches(43, 70, 0.5)
    r = np.random.default_rng(44)
    pits = np.zeros((N, N))
    pits[r.integers(0, N, 160), r.integers(0, N, 160)] = 1
    pits = clip(blur(pits, 1.1) * 6)
    return clip(0.5 + 0.10 * lines - 0.25 * marks - 0.3 * pits), clip(0.86 + 0.010 * lines - 0.22 * marks - 0.3 * pits + 0.02 * noise(45, 40)), clip(0.42 + 0.035 * lines + 0.05 * noise(46, 34) + 0.25 * marks + 0.3 * pits)


def wood():
    """Walnut, its grain running down, under old lacquer."""
    bend = 0.05 * noise(51, 40, 110) + 0.02 * noise(52, 14, 60)
    rings = 0.5 + 0.5 * np.sin(2 * np.pi * (X * 7 + bend * 7) + 1.2 * np.sin(2 * np.pi * (X * 2 + bend * 2)))
    r = np.random.default_rng(53)
    pores = np.zeros((N, N))
    pores[r.integers(0, N, 2600), r.integers(0, N, 2600)] = 1
    pores = clip(blur(pores, 0.6, 7) * 26)
    fibre = noise(54, 0.8, 26)
    b = 0.52 + 0.17 * rings ** 1.6 + 0.05 * fibre - 0.24 * pores + 0.06 * noise(55, 60)
    return clip(0.6 - 0.15 * pores + 0.02 * fibre), clip(b), clip(0.24 + 0.10 * pores + 0.05 * noise(56, 30))


def grit():
    """Rubber, wrinkle paint and rough castings: small round grains of different size. The square is 4 cm."""
    a, _ = cells(70, 1, 61)
    c, _ = cells(33, 1, 62)
    h = 0.6 * clip(1 - a / 0.8) + 0.4 * clip(1 - c / 0.75) + 0.10 * noise(63, 1.2)
    dust = clip(noise(64, 22) * 0.6 + noise(65, 3) * 0.3)
    return unit(h), clip(0.62 + 0.16 * unit(h) + 0.16 * dust), clip(0.72 + 0.12 * dust)


def belt():
    """Webbing of a harness, its full width across: ribs, crossed by the weft, thick woven edges. The square is 5 cm."""
    ribs, rows = 30, 60
    u = X * ribs % 1 - 0.5
    v = (Y * rows + 0.5 * (np.floor(X * ribs) % 2)) % 1 - 0.5
    h = np.sqrt(clip(1 - (u * 1.85) ** 2)) * (0.5 + 0.5 * np.sqrt(clip(1 - (v * 1.85) ** 2)))
    edge = np.minimum(X, 1 - X)
    h = h * (0.75 + 0.25 * (edge < 0.055)) + 0.03 * noise(71, 0.8)
    b = 0.62 + 0.30 * unit(h) - 0.25 * np.exp(-((edge - 0.06) / 0.008) ** 2) + 0.03 * noise(72, 25)
    return unit(h, 0, 100), clip(b), clip(0.66 + 0.12 * (1 - unit(h)))


def smudge():
    """For large areas (a square of about a metre): hands, cloths, dust, rubbed places; and the metal under it is not quite flat."""
    hands = noise(81, 34) * 0.5 + noise(82, 13) * 0.35 + noise(83, 5) * 0.15
    wipe = blur(np.random.default_rng(84).standard_normal((N, N)), 1.2, 1.2)
    wipe = at(wipe / wipe.std(), Y + 0.06 * noise(85, 60), X * 0.0 + 0.10 * noise(86, 70) + Y * 3)
    dust = clip(noise(87, 1.0) * 0.5 + noise(88, 40) * 0.55 - 0.75)
    h = 0.5 + 0.13 * noise(89, 46) + 0.05 * noise(90, 18)
    return clip(h), clip(0.60 + 0.055 * hands + 0.30 * dust + 0.018 * wipe), clip(0.5 + 0.13 * hands + 0.045 * wipe + 0.25 * dust)


def crumple():
    """Cloth that hangs and has been sat on: long soft folds, sharp creases where they meet. The square is about 40 cm."""
    out = np.zeros((N, N))
    warp = lambda s: (0.045 * noise(s, 36), 0.045 * noise(s + 1, 36))
    for k, (seed, across, down, size) in enumerate(((91, 9, 46, 1.0), (94, 34, 10, 0.8), (97, 6, 22, 0.45), (100, 15, 7, 0.35))):
        dy, dx = warp(seed + 1)
        n = at(noise(seed, across, down), Y + dy, X + dx)
        out += size * (1 - np.abs(np.tanh(n * 1.1))) ** 1.5 + size * 0.35 * n * 0.4
    fine = noise(104, 2.4) * 0.03
    h = unit(out + fine)
    return h, clip(0.70 + 0.22 * (h - 0.4)), clip(0.5 + 0.1 * noise(105, 20))


LAYERS = (nylon, pucker, satin, worn, brushed, wood, grit, belt, smudge, crumple)
if __name__ == '__main__':
    sheet = np.zeros((N * len(LAYERS), N * 3), np.uint8)
    for i, make in enumerate(LAYERS):
        for j, a in enumerate(make()):
            sheet[i * N:(i + 1) * N, j * N:(j + 1) * N] = np.round(clip(a) * 255)
    out = Path(__file__).resolve().parent.parent / 'app/data/cloth/race.webp'
    Image.fromarray(sheet).convert('RGB').save(out, quality=74, method=6)
    print(f'{out.name}: {out.stat().st_size / 1e3:.0f} KB')
