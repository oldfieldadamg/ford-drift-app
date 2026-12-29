"""Makes the Rocky Mountain end of the off-road park, Black Bear Pass above Telluride, Colorado: the part `rockies` of app/data/tracks/survey-park.json.

    python3 tools/park/rockies.py <folder> [picture.png]     (numpy, scipy; Pillow for the picture), after make.py, whose ground it joins on to; 25 s

In the folder, and in the project's files under offroad-park/tools-data/:
black-bear-1m.npy     2,700 x 1,750 m of 1 m laser heights, metres above the sea, north up, top left corner at 255500 E, 4201900 N (UTM 13 N). U.S. Geological Survey, 3D Elevation Program, public domain:
                      CO_SanLuisJuanMiguel_2020_D20 on prd-tnm.s3.amazonaws.com
black-bear-far.npy    the mountains around it, every 20 m, from the same source: 252500 to 262500 E, 4198500 to 4203500 N
black-bear-ways.json  the roads, the path and the creeks from OpenStreetMap (ODbL), in the same metres

The ground is the real one, unturned and at its own size. Two things are changed: its west end, up to 900 m above the park, is let down to it (joined()), and the roads get a bed as wide as WIDE (shelf()).
Units: metres, x to the right (east), z down the map (south), heights above the plain of the park. What lies on the roads is in app/src/physics/rockies.js.
"""
import base64, json, sys
from pathlib import Path
import numpy as np
from scipy.ndimage import maximum_filter1d, distance_transform_edt, gaussian_filter, gaussian_filter1d, map_coordinates

FOLDER, HERE = Path(sys.argv[1]), Path(__file__).resolve().parents[2]
FROM, W, H, OUT = 2100, 4100, 1420, 60          # it begins where Timber Ridge ends
EAST, NORTH, SEA = 255720, 4201750, 2656.        # which point of the real place lies at x = FROM, z = 0, and which height above the sea is 0 here
X0 = FROM - 48
Z_, X = np.mgrid[-OUT:H + OUT + 1, X0:W + OUT + 1].astype(float)
SHAPE = X.shape
ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
rng = np.random.default_rng(31)


def noise(size, octaves=4):
    z, a = 0, 1
    for i in range(octaves):
        n = gaussian_filter(rng.standard_normal(SHAPE), size / 2 ** i, mode='wrap'); z, a = z + a * n / n.std(), a * .5
    return z / 2


def read(g):
    raw = base64.b64decode(g['d'])
    if g.get('steps'):
        e = np.frombuffer(raw, 'i1').reshape(g['nz'], g['nx']).astype(int); e[:, 0] = np.cumsum(e[:, 0]); return g['base'] + g['step'] * np.cumsum(e, 1)
    return g['base'] + g['step'] * np.frombuffer(raw, '<i2').reshape(g['nz'], g['nx'])


park = json.loads((HERE / 'app/data/tracks/survey-park.json').read_text())
wide = park['survey']['wide']; old_wide = read(wide)
sample = lambda g, h, x, z: map_coordinates(h, [(z - g['z0']) / g['G'], (x - g['x0']) / g['G']], order=1, mode='nearest')
real = np.load(FOLDER / 'black-bear-1m.npy').astype(float) - SEA
real = map_coordinates(real, [4201900 - .5 - (NORTH - Z_), X - FROM + EAST - 255500 - .5], order=1, mode='nearest')

# ---- joined to Timber Ridge
old = sample(wide, old_wide, np.minimum(X, FROM + OUT - 2), Z_)
j = FROM + 24 - X0
side = real[:, j - 12:j + 24].mean(1) - old[:, j]; q = ease((np.arange(len(side)) - OUT - 380) / 300)     # so much higher than the ridge's edge is the real place
side = gaussian_filter1d(side, 30) * (1 - q) + gaussian_filter1d(side, 90) * q
ground = real - side[:, None] * (1 - ease((X - FROM - 14) / 520))            # it comes up to its own height over 520 m
ground = 76 + 9 * np.logaddexp(0, (ground - 76) / 9)                         # nowhere lower than the park's edge
k = ease((X - FROM - 6 - 5 * noise(20, 2)) / 60); ground = old * (1 - k) + ground * k
share = k

# ---- the roads
ways = json.loads((FOLDER / 'black-bear-ways.json').read_text())['ways']
here = lambda name: [(e - EAST + FROM, NORTH - n) for e, n in ways[name]['points']]
at = lambda grid, P: map_coordinates(grid, [P[:, 1] + OUT, P[:, 0] - X0], order=1, mode='nearest')


def even(P, step=1.):
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; ok = np.r_[True, np.diff(d) > 1e-6]; P, d = P[ok], d[ok]
    s = np.linspace(0, d[-1], int(round(d[-1] / step)) + 1); return np.c_[np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])]


def normals(P):
    t = np.gradient(P, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; return np.c_[-t[:, 1], t[:, 0]]     # to the right of the way


soften = lambda P, by: np.c_[gaussian_filter1d(P[:, 0], by, mode='nearest'), gaussian_filter1d(P[:, 1], by, mode='nearest')]


def snap(P, reach=9.):
    """Moves a line of the map onto the bench of the road in the laser heights: where the ground is flat and even across, without jumping from side to side."""
    P = even(P, 2)
    for turn in range(3):
        q = soften(P, 1.5); n = normals(q); o = np.arange(-reach, reach + .1, .5) / (1 + turn); e = np.arange(-1.5, 1.6, .5)
        z = np.stack([at(ground, (q[:, None] + n[:, None] * (o + d)[None, :, None]).reshape(-1, 2)).reshape(len(q), -1) for d in e], -1)
        c = (z * e).sum(-1) / (e * e).sum(); rough = abs(z - z.mean(-1, keepdims=True) - c[..., None] * e).max(-1)
        cost = abs(c) * 3 + rough * 2 + (o / reach) ** 2 * .35; D = (o[:, None] - o[None]) ** 2 * 1.2; total, back = cost[0], []
        for i in range(1, len(q)): m = total[None] + D; b = m.argmin(1); back.append(b); total = m[np.arange(len(o)), b] + cost[i]
        i = int(total.argmin()); track = [i]
        for b in back[::-1]: i = int(b[i]); track.append(i)
        P = even(q + n * o[track[::-1]][:, None], 2)
    return P


def open_bends(P, least):
    """No bend tighter than this radius: points in one move outwards until it fits."""
    P = even(P, 1)
    for _ in range(400):
        a = 3; u, v = P[a:-a] - P[:-2 * a], P[2 * a:] - P[a:-a]
        turn = np.arctan2(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0], (u * v).sum(1)); r = a / np.maximum(1e-6, abs(turn))
        bad = np.clip(least / r - 1, 0, 1)
        if bad.max() < .04: break
        w = gaussian_filter1d(np.r_[np.zeros(a), bad, np.zeros(a)], 3); w = np.clip(w * 2, 0, 1)[:, None]
        P = even(P * (1 - w) + soften(P, 2.5) * w, 1)
    return P


def beside(P):
    m, num = np.ones(SHAPE, bool), np.zeros(SHAPE, int)
    a, b = np.round(P[:, 1] + OUT).astype(int), np.round(P[:, 0] - X0).astype(int)
    m[a, b], num[a, b] = False, np.arange(len(P))
    where = distance_transform_edt(m, return_distances=False, return_indices=True); k = num[where[0], where[1]]
    t = np.gradient(P, axis=0); t /= np.hypot(*t.T)[:, None]; dx, dz = X - P[k, 0], Z_ - P[k, 1]
    return np.hypot(dx, dz), dz * t[k, 0] - dx * t[k, 1], k, dx * t[k, 0] + dz * t[k, 1]


def shelf(name, P, half, soft=4, most=.3, lean=.08, cut=1.5, fill=1.1, keep=1., wider=2.4):
    """A bed as wide as twice half, at the height of the measured road, never steeper than most and leaning as the real one does, up to lean. Uphill of it the ground may rise by cut for every metre away, downhill fall by fill."""
    global ground
    b = at(gaussian_filter(ground, .8), P); b = gaussian_filter1d(b, soft, mode='nearest'); raw = b.copy()
    lo, hi = b.copy(), b.copy()                                     # halfway between the lowest and the highest line that is nowhere steeper than this
    for i in range(1, len(b)): lo[i] = min(lo[i], lo[i - 1] + most); hi[i] = max(hi[i], hi[i - 1] - most)
    for i in range(len(b) - 2, -1, -1): lo[i] = min(lo[i], lo[i + 1] + most); hi[i] = max(hi[i], hi[i + 1] - most)
    b = (lo + hi) / 2
    b = gaussian_filter1d(b, 1.5, mode='nearest'); n = normals(P)
    c = sum((at(ground, P + q * n) - at(ground, P - q * n)) / (2 * q) for q in (1., 1.5, 2.)) / 3; c = np.clip(gaussian_filter1d(c, 3) * keep, -lean, lean)
    a = 4; u, v = P[a:-a] - P[:-2 * a], P[2 * a:] - P[a:-a]; bend = np.r_[np.zeros(a), a / np.maximum(1e-6, abs(np.arctan2(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0], (u * v).sum(1)))), np.zeros(a)]; bend[:a], bend[-a:] = 99, 99
    more = gaussian_filter1d(maximum_filter1d(ease((13 - bend) / 7) * wider, 11), 3)       # hairpins are wider
    d, y, k, along = beside(P); hw = half + more[k]; out = np.maximum(0, d - hw)
    bed = b[k] + np.gradient(b)[k] * np.clip(along, -1, 1) + c[k] * np.clip(y, -hw, hw)
    ends = ease((np.minimum(k, len(P) - 1 - k) + 1) / 8) * (d < 60)
    new = np.clip(ground, bed - .02 - fill * out, bed + .02 + cut * out); new = np.where(d < 60, new, ground)
    ground = ground * (1 - ends) + new * ends
    b = at(ground, P); g = gaussian_filter1d(np.gradient(b), 1); s30 = abs(b[30:] - b[:-30]).max() / 30
    print(f'{name}: {len(P)} m, {b[0]:.0f} to {b[-1]:.0f} m, steepest {g.max():.2f} {g.min():.2f}, over 100 ft {s30:.2f}, tightest {np.sort(bend)[3]:.0f} m, moved up or down by {abs(b - raw).max():.1f} at {abs(b - raw).argmax()}, steep at {[int(i) for i in np.flatnonzero(abs(g) > most + .05)[::4]]}, from x {P[0].round()} to {P[-1].round()}')
    return P


canyon_real = snap([p for p in here('canyon')[::-1] if p[1] > 40])
if canyon_real[0, 1] > canyon_real[-1, 1]: canyon_real = canyon_real[::-1]
CANYON = open_bends(soften(even(np.vstack([[(2071, 478), (2078, 436), (2092, 390), (2104, 330), (2110, 260), (2118, 190), (2134, 120), (2158, 74)], canyon_real]), 1), 6), 14)
VEIL = open_bends(soften(even(snap(here('veil')[::-1])), 1.5), 7.5)
STEPS = snap([p for p in here('steps') if p[0] < W - 14])
STEPS = open_bends(soften(even(STEPS), 1.5), 7.5)
CANYON[-1] = VEIL[0]; CANYON = even(np.vstack([CANYON[:-12], VEIL[:1]]))
FALLS = open_bends(soften(even(snap(here('falls'), 5)), 3), 9)
if at(ground, FALLS)[0] > at(ground, FALLS)[-1]: FALLS = FALLS[::-1]
near = np.argmin(np.hypot(*(VEIL - FALLS[0]).T)); FALLS = even(np.vstack([VEIL[near:near + 1], FALLS[12:]]))     # it starts from the road
FALLS = open_bends(soften(even(np.vstack([FALLS, [(2856, 1196)]])), 2), 9)                                       # and goes on to where the water comes down
raw = ground.copy()
profile = lambda P: print([round(float(v)) for v in at(ground, P)[::25]])
shelf('falls', FALLS, 3.2, soft=5, most=.32, lean=.07, cut=1.2, fill=.9)
STEPS = even(np.vstack([STEPS[:-10], VEIL[-1:]]))
shelf('canyon', np.vstack([CANYON, VEIL[1:41]]), 4.2, soft=16, most=.13, lean=.03)
shelf('veil', VEIL, 3.1, soft=7, most=.2, lean=.05)
shelf('steps', np.vstack([STEPS, VEIL[-2:-42:-1]]), 2.0, soft=3, most=.34, lean=.12, cut=2.2, fill=1.3, wider=2.8)
def pad(P, r):
    """Level ground to turn around on."""
    global ground
    h, out = at(ground, np.array([P]))[0], np.maximum(0, np.hypot(X - P[0], Z_ - P[1]) - r); ground = np.clip(ground, h - .7 * out, h + 1.1 * out)


pad(FALLS[-1], 8); pad(STEPS[0], 9); pad(STEPS[-1], 7)
print('changed by more than half a metre:', (abs(ground - raw) > .5).mean().round(4))

i, j_ = np.unravel_index(ground.argmin(), SHAPE); print('lowest', ground.min().round(1), 'at', X[i, j_], Z_[i, j_])
# ---- the creeks run in the lowest line of their beds
def creek(points, reach=14):
    P = even(points, 2)
    for _ in range(3):
        q = soften(P, 2); n = normals(q); o = np.arange(-reach, reach + .1, 1.); z = at(gaussian_filter(ground, 1), (q[:, None] + n[:, None] * o[None, :, None]).reshape(-1, 2)).reshape(len(q), -1)
        cost = z - z.min(1, keepdims=True) + (o / reach) ** 2 * .5; D = (o[:, None] - o[None]) ** 2 * .12; total, back = cost[0], []
        for i in range(1, len(q)): m = total[None] + D; b = m.argmin(1); back.append(b); total = m[np.arange(len(o)), b] + cost[i]
        i = int(total.argmin()); track = [i]
        for b in back[::-1]: i = int(b[i]); track.append(i)
        P = even(q + n * o[track[::-1]][:, None], 2)
    return P
within = lambda P: [p for p in P if FROM + 30 < p[0] < W + 40 and -OUT + 20 < p[1] < H + OUT - 20]
BRIDAL = creek(within(here('bridal creek')), 10)
INGRAM = creek(within(here('ingram creek a') + here('ingram creek b') + here('ingram creek c')), 10)
drops = lambda P: [(int(i), P[i].round().tolist(), round(float(h[i] - h[i + 12]))) for h in [at(ground, P)] for i in range(0, len(P) - 12, 12) if h[i] - h[i + 12] > 18]
print('bridal veil creek', len(BRIDAL), 'falls', drops(BRIDAL)); print('ingram creek', len(INGRAM), 'falls', drops(INGRAM))

# ---- what lies and grows on it
smooth = gaussian_filter(ground, 1.5); slope = np.hypot(*np.gradient(smooth)); broad = np.hypot(*np.gradient(gaussian_filter(ground, 7)))
rough = np.sqrt(gaussian_filter((ground - gaussian_filter(ground, 2.5)) ** 2, 5))
crag = ease((slope - .95 + .08 * noise(9, 3)) / .28)
talus = ease((broad - .5 + .1 * noise(30, 3)) / .12) * (1 - ease((broad - .92) / .15)) * (1 - crag)          # loose rock lies as steep as it can, 30 to 40 degrees
sea = ground + SEA
line = 1 - ease((sea - 3440 + 45 * noise(60, 3)) / 110)                                                   # no trees above 11,500 ft
wood = (.62 + .5 * noise(55, 4)) * line * (1 - ease((slope - .75) / .25)) * (1 - .8 * talus * ease(.5 + 1.2 * noise(40, 3)))
wood = np.clip(wood, 0, 1) * share
snow = ease((sea - 3420) / 120) * ease((noise(26, 3) + 1.4 * (gaussian_filter(ground, 12) - gaussian_filter(ground, 4)) / 1.2 - 1.15) / .35) * (1 - crag) * .8     # what is left of it in July: in hollows
scree = talus * ease((noise(26, 4) + 2.2 * gaussian_filter(crag, 11) + 1.1 * ease((sea - 3420) / 260) - .55) / .5)       # most slopes of that steepness are green in the photos: bare rubble lies below the cliffs, in chutes and up high

# ---- the mountains around it, every 25 m, and the hills beyond the older part as they were
peaks = np.load(FOLDER / 'black-bear-far.npy').astype(float); peaks = np.where(peaks < 0, np.nan, peaks)
for i in range(1, len(peaks)): peaks[i] = np.where(np.isnan(peaks[i]), peaks[i - 1], peaks[i])
FX, FZ = np.meshgrid(np.arange(-1200, W + 2101, 25.), np.arange(-1700, H + 1701, 25.))
before = sample(park['survey']['far'], read(park['survey']['far']), FX, FZ)
around = map_coordinates(peaks, [(4203500 - 8 - (NORTH - FZ)) / 20, (FX - FROM + EAST - 252500 - 8) / 20], order=1, mode='nearest') - SEA
q = ease((FX - FROM + 40) / 560); far = before * (1 - q) + (before + (around - before) * q) * q
inner = (FX > X0 + 5) & (FX < W + OUT) & (FZ > -OUT) & (FZ < H + OUT); g14 = gaussian_filter(ground, 10)
far[inner] = map_coordinates(g14, [FZ[inner] + OUT, FX[inner] - X0], order=1, mode='nearest')


def steps(h, x0, z0, G, step):
    """A grid as in make.py: from one point to the next, one byte each, or two (steps: 2) where a cliff is too steep for one; the first of a row from the one above."""
    d = np.round(h / step).astype(int)
    first = np.diff(d[:, 0], prepend=d[0, 0]); e = np.c_[first, np.diff(d, axis=1)]; small = abs(e).max() < 128
    return {'x0': int(x0), 'z0': int(z0), 'G': G, 'nx': h.shape[1], 'nz': h.shape[0], 'base': int(d[0, 0]) * step, 'step': step, 'steps': 1 if small else 2, 'd': base64.b64encode(e.astype('i1' if small else '<i2').tobytes()).decode()}


def part(x0, z0, x1, z1, G, step, near=None):
    soft = gaussian_filter(ground, .4 * G) if G > 1 else ground
    if near is not None:                        # away from the roads softer and in steps of 10 cm, which halves the file
        m = np.ones(SHAPE, bool)
        for P in near: m[np.round(P[:, 1] + OUT).astype(int), np.round(P[:, 0] - X0).astype(int)] = False
        w = ease((distance_transform_edt(m) - 20) / 16); soft = soft * (1 - w) + gaussian_filter(ground, 2) * w; soft = np.where(w == 1, np.round(soft / (2 * step)) * 2 * step, soft)
    return steps(soft[z0 + OUT:z1 + OUT + 1:G, x0 - X0:x1 - X0 + 1:G], x0, z0, G, step)


low2 = np.round(far / .05).astype('<i2')
cover = lambda h: base64.b64encode((np.clip(gaussian_filter(h, 1.5)[::4, ::4], 0, 1) * 15).round().astype('u1').tobytes()).decode()
flat = lambda P: np.round(P[::2] * 100).astype(int).ravel().tolist()
data = {
    'far': {'x0': -1200, 'z0': -1700, 'G': 25, 'nx': far.shape[1], 'nz': far.shape[0], 'base': 0, 'step': .05, 'd': base64.b64encode(low2.tobytes()).decode()},
    'also': [part(X0, -OUT, W + OUT, H + OUT, 3, .1), part(2300, 30, 3150, 1300, 2, .05, (CANYON, VEIL, STEPS, FALLS)), part(3060, 870, 4090, 1300, 1, .04, (VEIL, STEPS))],
    'cover': {'x0': X0, 'z0': -OUT, 'G': 4, 'nx': len(range(0, SHAPE[1], 4)), 'nz': len(range(0, SHAPE[0], 4)), 'stone': cover(crag), 'talus': cover(scree), 'trees': cover(wood), 'snow': cover(snow), 'share': cover(share)},
    'canyon': flat(CANYON), 'veil': flat(VEIL), 'steps': flat(STEPS), 'falls': flat(FALLS), 'creeks': [flat(even(P)) for P in (BRIDAL, INGRAM)],
}
park['rockies'] = data; to = HERE / 'app/data/tracks/survey-park.json'; to.write_text(json.dumps(park, separators=(',', ':')) + '\n')
print(to.name, round(to.stat().st_size / 1e3), 'KB, highest', ground.max().round(), far.max().round(), 'lowest', ground.min().round(1))
if len(sys.argv) > 2:
    from PIL import Image, ImageDraw
    gz, gx = np.gradient(ground); l = np.clip(.5 + (gx + gz) * .35 / np.sqrt(1 + gx ** 2 + gz ** 2), 0, 1.2)
    c = np.stack([.45 + 0 * l, .55 + 0 * l, .3 + 0 * l], -1)
    for m, col in ((scree, (.62, .57, .54)), (wood, (.13, .3, .13)), (snow, (1, 1, 1)), (crag, (.6, .42, .38))): c = c * (1 - m[..., None]) + np.array(col) * m[..., None]
    im = Image.fromarray((np.clip(c * (l + .45)[..., None], 0, 1) * 255).astype('u1')); D = ImageDraw.Draw(im)
    for P, col in ((CANYON, 'yellow'), (VEIL, 'orange'), (STEPS, 'red'), (FALLS, 'magenta'), (BRIDAL, 'blue'), (INGRAM, 'blue')):
        D.line([(x - X0, z + OUT) for x, z in P], fill=col, width=2)
        for q in range(0, len(P), 200): D.text((P[q][0] - X0 + 4, P[q][1] + OUT), str(q), fill='white')
    im.save(sys.argv[2])
