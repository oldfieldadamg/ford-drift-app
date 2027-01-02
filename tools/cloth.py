"""The fine surfaces of the most detailed cabins (leather, seams, carpet, ...), as one picture: app/data/cloth/cloth.webp.
    python3 tools/cloth.py      about 5 s; needs numpy and Pillow
All worked out here from formulas, nothing is a photo. One square of 512 x 512 for each number in app/src/core/cloth-kinds.js, one below the other:
on the left how high the surface is (render/cloth.js makes slopes of it), on the right how bright it is. Every square repeats without an edge.
How large a square is on the car comes from the car's file: about 11 cm for leather, 8 cm for carpet and 17 mm for carbon and speaker mesh, a seam is 7 cm long.
"""
import numpy as np
from PIL import Image
from pathlib import Path

N = 512
rng = np.random.default_rng(911)
Y, X = np.mgrid[0:N, 0:N] / N


def smooth(a, px):
    """Blurred, over the edges."""
    f = np.fft.fftfreq(N)
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * px) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2))))


def noise(px, seed=0):
    a = smooth(np.random.default_rng(seed).standard_normal((N, N)), px)
    return a / a.std()


def unit(a, low=0.5, high=99.5):
    a0, a1 = np.percentile(a, [low, high])
    return np.clip((a - a0) / (a1 - a0), 0, 1)


def cells(count, jitter=0.9, seed=0):
    """Distance to the nearest and to the second nearest of points spread evenly, in the size of a cell."""
    r = np.random.default_rng(seed)
    grid = np.stack(np.meshgrid(np.arange(count), np.arange(count), indexing='ij'), -1).reshape(-1, 2)
    at = (grid + 0.5 + (r.random((count * count, 2)) - 0.5) * jitter) / count
    near = np.full((N, N), 9.0)
    second = near.copy()
    cy, cx = (Y * count).astype(int), (X * count).astype(int)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            p = at[((cy + dy) % count) * count + (cx + dx) % count]
            ey, ex = (p[..., 0] - Y + 0.5) % 1 - 0.5, (p[..., 1] - X + 0.5) % 1 - 0.5
            d = np.hypot(ey, ex) * count
            second = np.where(d < near, near, np.minimum(second, d))
            near = np.minimum(near, d)
    return near, second


def leather(seed=1):
    """Grain: pebbles of 1 to 2 mm with fine creases between them, and pores."""
    a, b = cells(62, 1, seed)
    fine_a, fine_b = cells(118, 1, seed + 1)
    crease = np.clip((b - a) / 0.32, 0, 1) ** 0.6
    fine = np.clip((fine_b - fine_a) / 0.35, 0, 1) ** 0.7
    return smooth(0.72 * crease + 0.28 * fine + 0.10 * noise(18, seed + 2) + 0.05 * noise(5, seed + 3), 0.8)


def flat(v):
    return np.full((N, N), v, dtype=float)


def make_leather():
    h = leather()
    return unit(h), 0.80 + 0.12 * unit(h - smooth(h, 9)) + 0.003 * noise(40, 5)  # without large spots: on light leather they looked like dirt


def make_holes():
    """Smooth leather with rows of holes of 1 mm, 2.6 mm apart."""
    k = 40
    v = Y * k
    row = np.floor(v)
    ex, ey = (X * k + 0.5 * (row % 2)) % 1 - 0.5, v % 1 - 0.5
    d = np.hypot(ex, ey)
    hole = 1 / (1 + np.exp((d - 0.21) * 30))
    h = 0.12 * unit(leather(9)) + 1 - hole
    return unit(h, 0, 100), 0.88 - 0.80 * hole


def make_seam():
    """Two kinds: a row of slanted double stitches at 20% of the height and a plain row at 49%, as the places in the car's file expect. Between them leather with a fold along each seam."""
    h, b = 0.30 + 0.10 * unit(leather(21)), flat(0.86)
    def stitches(at, wide, count, slant, side):
        nonlocal h, b
        v = (Y - at) / wide
        u = (X * count + slant * v) % 1 - 0.5
        body = np.clip(1 - (np.abs(u) / 0.40) ** 2.6, 0, 1) * np.clip(1 - np.abs(v * side) ** 2.4, 0, 1)
        twist = 0.88 + 0.12 * np.sin((u * 3 + v * 2.2) * 2 * np.pi)
        on = body > 0.02
        h = np.where(on, 0.36 + 0.62 * np.sqrt(np.clip(body, 0, 1)) * twist, h)
        b = np.where(on, 1.0 * twist, b)
    def fold(at, wide):
        nonlocal h, b
        g = np.exp(-((Y - at) / wide) ** 2)
        h -= 0.28 * g
        b *= 1 - 0.45 * g
    fold(0.20, 0.007)
    stitches(0.186, 0.018, 20, 0.62, 1)
    stitches(0.216, 0.018, 20, -0.62, 1)
    fold(0.505, 0.006)
    stitches(0.4925, 0.013, 20, 0.35, 1)
    return np.clip(h, 0, 1), np.clip(b, 0, 1)


def make_rug():
    """Cut pile: short tufts, each standing a little to one side."""
    a, b = cells(104, 1, 31)
    tuft = np.clip(1.05 - a / 0.72, 0, 1)
    hair = noise(0.9, 33)
    h = tuft + 0.16 * hair + 0.18 * noise(9, 34)
    return unit(h), np.clip(0.50 + 0.42 * unit(h) + 0.05 * noise(14, 35), 0, 1)


def make_suede():
    """Fine nap (Race-Tex, roof lining): fuzz with a direction and lighter and darker places where it has been stroked."""
    fine = noise(0.8, 41)
    f = np.fft.fftfreq(N)
    streak = np.real(np.fft.ifft2(np.fft.fft2(np.random.default_rng(42).standard_normal((N, N))) * np.exp(-2 * (np.pi) ** 2 * ((f[:, None] * 3.2) ** 2 + (f[None, :] * 0.9) ** 2))))
    h = 0.6 * fine + 0.8 * streak / streak.std()
    return unit(h, 0.1, 99.9), np.clip(0.80 + 0.045 * streak / streak.std() + 0.01 * noise(30, 43), 0, 1)


def make_mesh():
    """Speaker cover: sheet metal with six-sided holes, 10 across."""
    k = 10
    s = np.array([1, 1 * 1.0])
    best = flat(9.0)
    for oy, ox in ((0, 0), (0.5, 0.5)):  # two grids make a honeycomb; its cells are stretched by 15% to repeat evenly
        ey, ex = (Y * k + oy) % 1 - 0.5, ((X * k / 1.0) + ox) % 1 - 0.5
        hexagon = np.maximum(np.abs(ey) * 1.0, np.abs(ey) * 0.5 + np.abs(ex) * 0.90)
        best = np.minimum(best, hexagon)
    hole = 1 / (1 + np.exp((best - 0.285) * 60))
    return 1 - hole, 0.92 - 0.90 * hole


def make_carbon():
    """Twill, two over and two under: 8 tows across, each round over its width and with fine fibres along it."""
    k = 8
    i, j = np.floor(X * k), np.floor(Y * k)
    u, v = X * k % 1 - 0.5, Y * k % 1 - 0.5
    warp = ((i + j) % 4) < 2
    # how far along the float a place is, for the bend at its ends
    along_v, along_u = ((Y * k + i) % 4) / 2 - 0.5, ((X * k + j + 2) % 4) / 2 - 0.5
    bend = np.where(warp, 1 - (2 * along_v) ** 4 * 0.5, 1 - (2 * along_u) ** 4 * 0.5)
    across = np.where(warp, u, v)
    fibre = np.where(warp, smooth(np.tile(rng.standard_normal((1, N)), (N, 1)), 0.7), smooth(np.tile(rng.standard_normal((N, 1)), (1, N)), 0.7))
    h = np.sqrt(np.clip(1 - (across * 1.9) ** 2, 0, 1)) * bend + 0.05 * fibre / fibre.std()
    b = np.where(warp, 0.95, 0.55) * (0.80 + 0.20 * unit(h)) + 0.03 * fibre / fibre.std()
    return unit(h, 0, 100), np.clip(b, 0, 1)


def make_belt():
    """Woven webbing: ribs along the belt, crossed by the weft, thicker at both edges."""
    ribs, rows = 36, 72
    u, v = X * ribs % 1 - 0.5, (Y * rows + 0.5 * (np.floor(X * ribs) % 2)) % 1 - 0.5
    h = np.sqrt(np.clip(1 - (u * 1.9) ** 2, 0, 1)) * (0.55 + 0.45 * np.sqrt(np.clip(1 - (v * 1.9) ** 2, 0, 1))) + 0.02 * noise(0.8, 71)
    return unit(h, 0, 100), 0.70 + 0.28 * unit(h)


def make_tweed():
    """Seat cloth of the Nissan Silvia S13: a coarse weave of light and dark threads in small checks, 26 across, in rows that are a little uneven."""
    k = 26
    r = np.random.default_rng(81)
    x, y = X * k + 0.10 * noise(26, 82), Y * k + 0.08 * noise(26, 83)
    i, j = np.floor(x).astype(int) % k, np.floor(y).astype(int) % k
    u, v = x % 1 - 0.5, y % 1 - 0.5
    lump = np.sqrt(np.clip(1 - (np.abs(u) * 2.05) ** 2, 0, 1)) * np.sqrt(np.clip(1 - (np.abs(v) * 2.3) ** 2, 0, 1))
    own = r.random((k, k))
    light = np.where((i + j) % 2 == 0, 1.0, 0.45) * (0.72 + 0.28 * own[j, i]) * np.where(own[(j * 7) % k, i] > 0.86, 0.5, 1)  # some threads are dark
    twist = 0.5 + 0.5 * np.sin((u + np.where((i + j) % 2 == 0, 1, -1) * v) * 5 * np.pi)
    hair = noise(0.8, 84)
    h = lump * (0.8 + 0.12 * twist) + 0.05 * hair
    return unit(h), np.clip(0.30 + 0.66 * light * lump ** 1.6 + 0.05 * twist * lump + 0.03 * hair, 0, 1)


def make_rib():
    """Seat cloth of the Ford GT: eight round ribs of knitted cloth, each a flat bow with a narrow deep gap, with the small loops of the knitting on top."""
    k, rows, loops = 8, 72, 88
    u = Y * k % 1 - 0.5
    bow = np.clip(1 - np.abs(u * 2.12) ** 3.4, 0, 1) ** 0.5
    line = np.floor(Y * rows)
    a, b = (X * loops + 0.5 * (line % 2)) % 1 - 0.5, Y * rows % 1 - 0.5
    loop = np.sqrt(np.clip(1 - (a * 1.9) ** 2, 0, 1)) * np.sqrt(np.clip(1 - (b * 1.9) ** 2, 0, 1))
    uneven = noise(16, 91)
    h = bow * (0.84 + 0.13 * loop) + 0.012 * uneven * bow
    return unit(h, 0, 100), np.clip(0.14 + 0.66 * bow ** 1.3 + 0.14 * loop * bow + 0.02 * uneven + 0.02 * noise(0.8, 92), 0, 1)


def make_nap():
    """Suede that hands have brushed: the fine surface of make_suede(), and lighter and darker strokes with soft ends, which cloth.js draws half a metre wide."""
    fine, _ = make_suede()
    strokes = flat(0)
    r = np.random.default_rng(101)
    for _ in range(70):
        cy, cx, a, long, wide = r.random(), r.random(), r.uniform(-0.9, 0.9), r.uniform(0.08, 0.24), r.uniform(0.025, 0.07)
        ey, ex = (Y - cy + 0.5) % 1 - 0.5, (X - cx + 0.5) % 1 - 0.5
        u, v = ex * np.cos(a) + ey * np.sin(a), ey * np.cos(a) - ex * np.sin(a)
        strokes += r.choice((-1, 1)) * np.exp(-(u / long) ** 4 - np.abs(v / wide) ** 3)
    strokes = smooth(strokes + 0.5 * noise(22, 102), 3)
    return fine, np.clip(0.77 + 0.085 * strokes / strokes.std(), 0, 1)


KINDS = (make_leather, make_holes, make_seam, make_rug, make_suede, make_mesh, make_carbon, make_belt, make_tweed, make_rib, make_nap)
sheet = np.zeros((N * len(KINDS), N * 2), np.uint8)
for i, make in enumerate(KINDS):
    height, bright = make()
    sheet[i * N:(i + 1) * N, :N] = np.round(np.clip(height, 0, 1) * 255)
    sheet[i * N:(i + 1) * N, N:] = np.round(np.clip(bright, 0, 1) * 255)
out = Path(__file__).resolve().parent.parent / 'app/data/cloth/cloth.webp'
out.parent.mkdir(parents=True, exist_ok=True)
Image.fromarray(sheet).convert('RGB').save(out, quality=82, method=6)
print(f'{out.name}: {out.stat().st_size / 1e3:.0f} KB')
