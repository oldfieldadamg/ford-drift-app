"""Makes the ground of the off-road park: app/data/tracks/survey-park.json.

    python3 tools/park/make.py moab-fins-1m.npy [picture.png]     (numpy, scipy; Pillow for the picture; the heights for south.py lie in the same folder)

moab-fins-1m.npy: 620 x 470 m of 1 m laser heights around Hell's Revenge, Moab, metres, north up. U.S. Geological Survey, 3D Elevation Program, public domain:
UT_FEMA_FS_FlamingGorge_2020_B20 on prd-tnm.s3.amazonaws.com, top left corner at 627525 E, 4271784 N (UTM 12 N). A copy lies in the project's files, offroad-park/tools-data/.
Red Fins is that ground, turned by 90 degrees; everything around it is made here. The south, with the dunes and Hell's Gate, comes from south.py and is joined on below, the wooded mountain in the east from east.py. Units: metres, x to the right, z down the map, heights above the plain.
Where a trail runs its bed is levelled as far as it has to be (MOST, LEAN). Ledges, rocks and holes are not in here: they are formulas in app/src/physics/park.js.
"""
import base64, json, sys
from pathlib import Path
import numpy as np
import east
from south import FROM, extend
from scipy.interpolate import splev, splprep
from scipy.ndimage import distance_transform_edt, gaussian_filter, gaussian_filter1d, map_coordinates

W, H = 1300, 860                 # the park
OUT = 60                         # as far beyond it the fine map goes
rng = np.random.default_rng(7)
Z_, X = np.mgrid[-OUT:H + OUT + 1, -OUT:W + OUT + 1].astype(float)
Y = H - Z_                       # to the north, in which the park was drawn
SHAPE = X.shape
ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))


def noise(size, octaves=5):
    z, a = 0, 1
    for i in range(octaves):
        n = gaussian_filter(rng.standard_normal(SHAPE), size / 2 ** i, mode='wrap')
        z, a = z + a * n / n.std(), a * .5
    return z / 2


def bump(x, y, rx, ry, p=1., turn=0):
    c, s = np.cos(turn), np.sin(turn)
    u, v = ((X - x) * c + (Y - y) * s) / rx, (-(X - x) * s + (Y - y) * c) / ry
    return np.exp(-(u * u + v * v) ** p)


def even(P):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    s = np.linspace(0, d[-1], int(round(d[-1])) + 1)
    return np.c_[np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])]


def way(points, loop=False, loose=0):
    p = np.array(points + ([points[0]] if loop else []), float)
    t, _ = splprep(p.T, s=loose, per=loop)
    return even(np.array(splev(np.linspace(0, 1, 6000), t)).T)


at = lambda grid, P, dx=0: map_coordinates(grid, [P[:, 1] + OUT, P[:, 0] + OUT], order=1, mode='nearest')


def beside(P):
    """For every point of the map: how far it is from the way, to which side (right is plus), and the nearest point of it."""
    m, num = np.ones(SHAPE, bool), np.zeros(SHAPE, int)
    i, j = np.round(P[:, 1] + OUT).astype(int), np.round(P[:, 0] + OUT).astype(int)
    m[i, j], num[i, j] = False, np.arange(len(P))
    where = distance_transform_edt(m, return_distances=False, return_indices=True)
    k = num[where[0], where[1]]
    t = np.gradient(P, axis=0)
    t /= np.hypot(*t.T)[:, None]
    dx, dz = X - P[k, 0], Z_ - P[k, 1]
    return np.hypot(dx, dz), dz * t[k, 0] - dx * t[k, 1], k


# ---- the hills
ground = 9 + 3.2 * noise(120)
ground += 108 * bump(620, 560, 225, 172, .9, .25)
ground += 30 * bump(290, 640, 150, 110, 1, .3)
ground += 20 * bump(985, 520, 190, 230, 1.6)
ground -= 9 * bump(960, 105, 190, 62, 3)         # the hollow of the gravel pit
high = ease((ground - 25) / 60)
ground += (noise(9, 3) * 1.5 + 6 * (1 - 2 * abs(noise(42, 4))) + 2 * noise(20, 3)) * high + .25 * noise(9, 3)   # ribs and gullies, higher up

# ---- Red Fins: real ground
FINS = np.load(sys.argv[1])[165:470, 60:560]      # what is used of it
turned = np.rot90(FINS, -1)                       # the lower right corner comes to the lower left
FX, FZ, FLAT = 868, 118, 1422.5                   # where its upper left corner lies in the park, and the height of its sandy flats
fh, fw = turned.shape
to_park = lambda p: [FX + fw - 1 - (p[1] - 165), FZ + p[0] - 60]
real = np.full(SHAPE, np.nan)
real[FZ + OUT:FZ + OUT + fh, FX + OUT:FX + OUT + fw] = turned - FLAT
rim = np.minimum.reduce([X - FX, FX + fw - 1 - X, Z_ - FZ, FZ + fh - 1 - Z_])
base = 17.0
u, v = abs(X - FX - fw / 2) / (fw / 2), abs(Z_ - FZ - fh / 2) / (fh / 2)
round_ = (1 - (u ** 5 + v ** 5) ** .2) * fw / 2 + 11 * noise(26, 3) - 4   # no square corners
k = ease(np.minimum(rim, round_) / 44)
ground = np.where(k > 0, ground * (1 - k) + (np.nan_to_num(real) + base) * k, ground)

# ---- base camp and the lake
camp = ease(1.7 - np.hypot((X - 560) / 100, (Y - 150) / 62))
ground = ground * (1 - camp) + 9 * camp
LEVEL = 5.0
lake = ease(1.5 * bump(262, 112, 135, 56, 1.6) + 1.2 * bump(318, 178, 26, 46, 1.6))   # with an arm to the north, which the road fords
ground = ground * (1 - lake) + (LEVEL - 3.2 * ease((lake - .35) / .65)) * lake

# ---- the trails
north = lambda *points: [(x, H - y) for x, y in points]
MEADOW = way(north((560, 205), (490, 216), (430, 238), (372, 214), (318, 196), (262, 214), (214, 262), (150, 272), (112, 330), (138, 398), (120, 470), (74, 530), (96, 610), (150, 650), (178, 716), (252, 742), (318, 712), (392, 730), (452, 786), (540, 778), (604, 734), (690, 744), (752, 796),
                   (836, 800), (900, 762), (984, 766), (1050, 812), (1140, 806), (1196, 748), (1186, 672), (1224, 600), (1234, 520), (1196, 452), (1206, 380), (1236, 316), (1206, 240), (1130, 214), (1050, 226), (980, 206), (890, 212), (810, 244), (730, 238), (660, 206)), loop=True)[::-1]   # from the camp it goes east, past Red Fins first; the ford comes last
fins = [[525, 398], [498, 388], [480, 370], [472, 345], [474, 318], [455, 297], [420, 284], [380, 272], [345, 262], [310, 262], [284, 254], [250, 236], [215, 214], [180, 208], [145, 206], [112, 214], [88, 234], [83, 256], [100, 270], [130, 286], [156, 302], [190, 318], [230, 337], [270, 360], [310, 381], [345, 402], [375, 424], [402, 436], [430, 430], [465, 410], [495, 402]]
p = [to_park(q) for q in fins]
p = [(956, H - 208), (952, 628)] + p[:-3] + [(907, 490), (908, 540), (904, 600), (892, H - 214)]   # in on the right, out on the left
FIN = way(p)

MOST, LEAN = .42, .2                              # steepest along a trail and across it, rise over run


def leans(P):
    t = np.gradient(P, axis=0)
    t /= np.hypot(*t.T)[:, None]
    n = np.c_[-t[:, 1], t[:, 0]]
    return (at(gauss, P + 1.5 * n) - at(gauss, P - 1.5 * n)) / 3, n


gauss = gaussian_filter(ground, 1.2)


def slide(P):
    """The line slides to where the ground leans less."""
    for _ in range(60):
        c, n = leans(P)
        s = np.arange(len(P))
        P = P + n * np.clip(c * .6, -.6, .6)[:, None] * ease(np.minimum(s, s[-1] - s) / 60)[:, None]
        P = np.c_[gaussian_filter1d(P[:, 0], 3, mode='nearest'), gaussian_filter1d(P[:, 1], 3, mode='nearest')]
    return even(P)


FIN = slide(FIN)


def bed(P, wide, over, soft, loop=False, keep=False, dip=None, steep=MOST, leave=0, most=.12, tilt=.05):
    """Levels the ground along a way. keep: only where it is steeper or leans more than it may, the rest stays as it is. leave: 1 where nothing may be touched."""
    global ground, gauss
    gauss = gaussian_filter(ground, 1.2)
    h = at(ground, P)
    b = gaussian_filter1d(h, soft, mode='wrap' if loop else 'nearest')
    if dip is not None: b = dip(b)
    if keep: most = steep
    if tilt < .05:                                # a long climb: first in steps of 16 m, or it takes for ever
        q = np.arange(0, len(b), 16); a = b[q].copy()
        for _ in range(20000):
            e = np.clip(np.diff(a), -most * 15, most * 15) - np.diff(a)
            a[1:] += e * .49; a[:-1] -= e * .49
        b = b + np.interp(np.arange(len(b)), q, a - b[q])
    for _ in range(6000):
        g = np.diff(np.r_[b, b[0]] if loop else b)
        e = np.clip(g, -most, most) - g
        if abs(e).max() < 1e-3: break
        if loop: b = b + (np.roll(e, 1) - e) * .49
        else: b[1:] += e * .49; b[:-1] -= e * .49
    b = gaussian_filter1d(b, 1.5, mode='wrap' if loop else 'nearest')
    if dip is not None: b = dip(b)
    d, y, k = beside(P)
    c, _ = leans(P)
    if keep:
        lean = np.clip(c, -LEAN, LEAN)
        need = np.maximum(ease(abs(b - h) / .25), ease((abs(c) - LEAN) / .08))
        need = np.clip(gaussian_filter1d(gaussian_filter1d(need, 1) * 1.6, 3), 0, 1) * (1 - leave)
        lean = gaussian_filter1d(lean, 3)
        w = need[k] * (1 - ease((d - wide) / over))
        b = h * (1 - need) + b * need
    else:
        lean = np.clip(gaussian_filter1d(c, 12, mode='wrap' if loop else 'nearest') * .3, -tilt, tilt)
        w = 1 - ease((d - wide) / over)
    ground = ground * (1 - w) + (b[k] + lean[k] * np.clip(y, -wide - over, wide + over)) * w
    b = at(ground, P)
    g = gaussian_filter1d(np.gradient(b), 1)
    t = np.unwrap(np.arctan2(*np.gradient(P, axis=0).T[::-1]))
    c = leans(P)[0] if (gauss := gaussian_filter(ground, .6)) is not None else 0
    print(f'{len(P)} m, {b.min():.0f} to {b.max():.0f} m, {np.clip(np.diff(b), 0, None).sum():.0f} up, steepest {g.max():.2f} {g.min():.2f}, leans {abs(c).max():.2f}, tightest {1 / abs(np.gradient(gaussian_filter1d(t, 2))).max():.0f} m')
    return b


# the ford: where the way crosses the arm of the lake it goes down to a bed 14 inches under the water
ford = np.argmin(np.hypot(MEADOW[:, 0] - 318, MEADOW[:, 1] - (H - 196)))
s = abs((np.arange(len(MEADOW)) - ford + len(MEADOW) / 2) % len(MEADOW) - len(MEADOW) / 2)
DEEP = .36
bottom = LEVEL - DEEP + .1 * np.maximum(0, np.sqrt((np.maximum(s - 11, 0)) ** 2 + 4) - 2)
dip = lambda b: np.minimum(b, bottom) * (s < 90) + b * (s >= 90)
dry = lambda b: np.where(s > 17, np.maximum(dip(b), LEVEL + .35 * ease((s - 14) / 8)), dip(b))
bed(MEADOW, 4.6, 9, 24, loop=True, dip=dry)
bed(FIN, 2.7, 4.5, 1.5, keep=True)

# what grows and lies on the older part is worked out before the south is joined on
smooth = gaussian_filter(ground, 1.5)
slope = np.hypot(*np.gradient(smooth))
hump = smooth - gaussian_filter(ground, 14)       # fins stand above their surroundings
fins = np.where(rim > 0, k, 0)
rng.standard_normal((131, 149))                   # these numbers once went into the hills beyond the park; without them the forest would grow elsewhere
bare = ease((slope - .13 + .05 * np.clip(hump, -2, 3)) / .1) * ease(fins * 2.5) + ease((slope - .42 + ease((ground - 62) / 40) * .3 + .06 * noise(18, 3)) / .12) * (1 - ease(fins * 2))
wood = .16 + .75 * ease((560 - X) / 260 + .25 * noise(70, 3)) + .7 * ease((Y - 640) / 90 + .3 * noise(60, 3)) + .25 * noise(40, 3)
wood *= (1 - ease(fins * 3)) * (1 - ease((ground - 58) / 30)) * (1 - ease((slope - .5) / .2)) * (1 - ease((camp - .05) * 3)) * (1 - ease(lake * 6)) * ease((np.hypot((X - 960) / 210, (Y - 105) / 80) - .8) * 3)
red = ease(fins * 6)

# ---- the south: dunes, the narrow fin and Hell's Gate
H = 1420
south = extend(ground, OUT, H, Path(sys.argv[1]).parent)
ground, sand = south['ground'], south['sand']
SHAPE = ground.shape
Z_, X = np.mgrid[-OUT:H + OUT + 1, -OUT:W + OUT + 1].astype(float)
gauss = gaussian_filter(ground, 1.2)
ROAD = way([(640, 656), (650, 690), (662, 740), (668, 800), (676, 842), (690, 858)])
DUNES = way([(664, 866), (600, 866), (400, 866), (200, 866), (130, 870), (82, 892), (64, 930), (62, 968), (64, 1006), (72, 1050), (108, 1104), (158, 1146), (186, 1196), (192, 1250), (194, 1290), (214, 1322), (260, 1334), (320, 1324), (386, 1306), (470, 1294), (560, 1290), (620, 1294), (660, 1280), (676, 1230), (676, 1150), (674, 1050), (676, 950), (680, 890)], loop=True)
# Hell's Gate: where the real trail runs (openstreetmap.org, way "Hell's Gate 4x4 Trail"), moved to the lowest line of its two gullies; in metres of hells-gate-1m.npy plus 60, 70
gate = [(244, 178), (239, 177), (233, 174), (228, 171), (223, 169), (214, 166), (205, 165), (197, 163), (191, 163), (184, 165), (176, 168), (166, 168), (156, 167), (147, 165), (141, 168), (139, 174), (140, 181), (143, 190), (149, 199), (159, 210), (166, 218), (174, 224), (181, 230), (190, 235), (199, 240), (207, 246), (216, 250), (225, 252), (235, 252), (246, 253)]
GATE = way([(690, 862), (698, 890), (714, 899), (736, 901), (760, 902), (800, 900), (840, 899), (872, 903), (902, 914), (924, 928), (942, 946), (956, 962)] + [(780 + r, 1217 - c) for c, r in gate] + [(1030, 952), (1012, 936), (990, 920), (972, 898), (950, 876), (910, 862), (860, 854), (780, 852), (715, 852)], loop=True, loose=12)
JUMPS = even(np.array([(80., 888.), (636., 888.)]))
sand = np.maximum(sand, ease((13 + noise(9, 2) * 5 - beside(DUNES)[0]) / 6))  # the way back to the start is sand, too, blown out of the dunes
bed(ROAD, 4, 9, 20)
# The two gullies of the gate stay as they were measured, and the way runs over their deepest line. Between points 1 m apart a scan sees gentler walls than there are, so they are filled up
# to GULLIES; the crack in the middle and the steep steps are formulas in south.js, and so is the V itself near its middle (VEES).
GULLIES = ((390, 426, .45, .6), (520, 571, 1.05, .95))   # from, to, and the least that the left and the right wall rise for every metre away from the middle
inside = lambda s, a, b, over: ease((s - a) / over + 1) * ease((b - s) / over + 1)
for _ in range(40):
    s, t = np.arange(len(GATE)), np.gradient(GATE, axis=0)
    t /= np.hypot(*t.T)[:, None]
    n = np.c_[-t[:, 1], t[:, 0]]
    w = sum(inside(s, a, b, 10) for a, b, *_ in GULLIES)
    GATE = GATE + n * (np.clip((at(ground, GATE - 1.2 * n) - at(ground, GATE + 1.2 * n)) * .3, -.3, .3) * w)[:, None]
    GATE = np.where(w[:, None] > 0, np.c_[gaussian_filter1d(GATE[:, 0], 3, mode='wrap'), gaussian_filter1d(GATE[:, 1], 3, mode='wrap')], GATE)
GATE = even(GATE)
bed(GATE, 2.4, 3.5, 1.5, keep=True, steep=.6, leave=sum(inside(np.arange(len(GATE)), a, b, 6) for a, b, *_ in GULLIES))
d, y, k = beside(GATE)
floor = gaussian_filter1d(at(ground, GATE), 2)
# The climb is as high as measured, but its rise lies in three quarters of the length: the scan has 38% (21 degrees) on average there, a driver's report 20 to 30 degrees and nearly 45 in one or two places
CLIMB, SHORT = (518, 560), (523.5, 555.5)         # from, to: as measured, and here
k_ = np.arange(len(GATE))
steeper = gaussian_filter1d(np.interp(np.interp(k_, [0, 506, *SHORT, 576, len(GATE)], [0, 506, *CLIMB, 576, len(GATE)]), k_, floor), 1)
steeper = np.where((k_ > 500) & (k_ < 582), steeper, floor)
ground = ground + (steeper - floor)[k] * ease((12 - d) / 9)   # the walls move with it
floor = steeper
t = np.gradient(GATE, axis=0); t /= np.hypot(*t.T)[:, None]; n = np.c_[-t[:, 1], t[:, 0]]
rises = lambda side: gaussian_filter1d(sum((at(ground, GATE + side * q * n) - floor) / q for q in (1.5, 2, 2.5)) / 3, 3)
VEES = []                                         # for south.js, one number a metre: the floor, and how much the left and the right wall rise. A V is too sharp for squares of 1 m
for a, b, left, right in GULLIES:
    q = slice(a - 12, b + 13)
    VEES.append({'from': a - 12, **{name: np.round(v[q] * 100).astype(int).tolist() for name, v in (('floor', floor), ('left', np.maximum(rises(-1), left)), ('right', np.maximum(rises(1), right)))}})
    lift = np.maximum(0, floor[k] + np.where(y < 0, left, right) * np.minimum(d, 3.4) - ground)
    ground = ground + lift * ease((10 - d) / 6.6) * inside(k, a, b, 5)
# Silver Sands crosses the end of a steep face at a slant there, where trucks in soft sand slid off the line: driven flatter
q = np.arange(len(DUNES))
bed(DUNES, 4.5, 9, 3, loop=True, keep=True, steep=.6, leave=1 - ease((q - 1150) / 12) * ease((1222 - q) / 12))
# A way back up the far dune: a ramp of sand along its steep face, and its sides lie as steep as sand does
BACK = way([(236, 1400), (262, 1399), (300, 1390), (345, 1375), (390, 1358), (428, 1342), (452, 1326), (478, 1303)])
s = np.arange(len(BACK))
top = at(gaussian_filter(ground, 3), BACK)
up = np.interp(s, [0, 16, len(BACK) - 48, len(BACK) - 1], [8.2, 8.2, top[-40], top[-1]])
up = gaussian_filter1d(up, 6, mode='nearest')
d, y, k = beside(BACK)
over = np.maximum(0, np.sqrt(np.maximum(0, d - 4.5) ** 2 + 1) - 1) * .6
ends = ease((len(BACK) - 1 - k) / 20) * ease((k + 1) / 10)
ground = ground * (1 - ends) + np.clip(ground, up[k] - over, up[k] + over) * ends
sand = np.maximum(sand, ease((d < 40) * (12 - d) / 5))
g = np.gradient(at(ground, BACK)); print('back up the far dune', len(BACK), 'm, steepest', g.max().round(2), 'leans', abs(leans(BACK)[0]).max().round(2))
smooth = gaussian_filter(ground, 1.5)
slope = np.hypot(*np.gradient(smooth))
more = SHAPE[0] - bare.shape[0]
new_red = south['red']
low = lambda a: np.vstack([a, np.repeat(a[-1:], more, 0)])
k = ease((Z_ - FROM + 60) / 40)
red = np.maximum(low(red) * (1 - k), new_red)
bare = low(bare) * (1 - k) + ease((slope - .13) / .1) * ease(south['rock'] * 2.5) * new_red * k
d, _, at_ = beside(GATE)                          # the top of the fin and the gullies of the gate are bare rock, also where they are level
rock = ((at_ > 50) & (at_ < 205)) | ((at_ > 336) & (at_ < 426)) | ((at_ > 516) & (at_ < 592))
bare = np.maximum(bare, gaussian_filter((rock & (d < 6)).astype(float), 1.5))
rng = np.random.default_rng(12)
wood = low(wood) * (1 - k) + k * (.1 + .8 * ease((Z_ - 1150) / 120 + .3 * noise(60, 3)) + .5 * ease((X - 1130) / 90 + .3 * noise(50, 3)) + .25 * noise(40, 3))
wood *= (1 - ease(new_red * 3)) * (1 - ease(sand * 3))

# ---- the east: Timber Ridge
timber = east.extend(ground, OUT, Path(sys.argv[1]).parent)
ground, W = timber['ground'], W + east.WIDER
SHAPE = ground.shape
Z_, X = np.mgrid[-OUT:H + OUT + 1, -OUT:W + OUT + 1].astype(float)
wide_ = lambda a: np.hstack([a, np.repeat(a[:, -1:], east.WIDER, 1)])
red, bare, wood, sand, lake = [wide_(a) for a in (red, bare, wood, sand, lake)]
rng = np.random.default_rng(22)
x0, z0, x1, z1 = east.LAB
pad = ease(1 - (np.hypot(np.maximum(np.maximum(x0 - X, X - x1), 0), np.maximum(np.maximum(z0 - Z_, Z_ - z1), 0)) - 2) / 16)
ground = ground * (1 - pad) + east.LEDGE * pad
bed(TIMBER := way(east.ROAD), 4, 10, 20)
bed(WAGON := way(east.WAGON, loop=True), 2.6, 5, 5, loop=True, keep=True, steep=.24)
CREEK = way(east.CREEK)
for _ in range(120):                              # down in the ravine it looks for the lowest line, which is where the water runs
    s, t = np.arange(len(CREEK)), np.gradient(CREEK, axis=0)
    t /= np.hypot(*t.T)[:, None]
    n = np.c_[-t[:, 1], t[:, 0]]
    w = inside(s, 150, 830, 20)
    soft = gauss
    CREEK = CREEK + n * (np.clip((at(soft, CREEK - 3 * n) - at(soft, CREEK + 3 * n)) * .5, -.6, .6) * w)[:, None]
    CREEK = np.c_[gaussian_filter1d(CREEK[:, 0], 3, mode='nearest'), gaussian_filter1d(CREEK[:, 1], 3, mode='nearest')]
CREEK = even(CREEK)
bed(CREEK, 2.4, 4, 2.5, keep=True, steep=.3)
# Pools, where the creek falls least: the ground is let down to a level bed there, and what flows out of it stands as high as its lower end
floor = gaussian_filter1d(at(ground, CREEK), 1.5)
POOLS, falls = [], floor[:-8] - floor[8:]
for a in np.argsort(np.where(falls < 0, 9, falls)):
    if 230 < a < 800 and all(abs(a - q[0]) > 110 for q in POOLS) and len(POOLS) < 4: POOLS.append((int(a), int(a) + 8, round(float(floor[a + 8]) - .03, 2)))
POOLS.sort()
d, y, k = beside(CREEK)
for (a, b, level), deep in zip(POOLS, (.3, .4, .5, .35)):
    q = np.arange(len(CREEK))
    share = ease((q - a + 6) / 7) * ease((b + 1 - q) / 3)
    ground = np.minimum(ground, ground + ((level - deep) - ground) * share[k] * ease((4.6 - d) / 2.4))
    print('pool', a, b, level, deep, 'drop in', (floor[a - 6] - level + deep).round(2))
bed(SNOW := way(east.SNOW), 4.4, 9, 22, most=.135, tilt=.02)    # with a third of the grip of a road, a road over snow has to be flatter
bed(DOWN := way(east.DOWN), 4.4, 9, 18, most=.165, tilt=.02)
smooth = gaussian_filter(ground, 1.5)
slope = np.hypot(*np.gradient(smooth))
k = timber['share']
crag = ease((slope - .66) / .2)
glade = np.exp(-((X - 1555) / 105) ** 4 - ((Z_ - 390) / 190) ** 4)     # the open slope above the woods
crown = ease((ground - 128 + 7 * noise(30, 3)) / 26)                   # and near the top the trees end
new = (.94 + .12 * noise(28, 3)) * (1 - .95 * glade) * (1 - .96 * crown) * (1 - ease(pad * 2.5)) * (1 - .8 * crag)
wood = wood * (1 - k) + np.clip(new, 0, 1) * k
bare = np.maximum(bare * (1 - k), crag * k)
snow = np.clip(ease((ground - 58 + 5 * noise(45, 3)) / 74) * (1.02 + .1 * noise(16, 3)), 0, 1) * (1 - .85 * crag) * ease(k * 3)     # how deep it lies: 1 is a metre

# ---- beyond the park: hills that fade into the plain
far_X, far_Z = np.meshgrid(np.arange(-1200, W + 1201, 25.), np.arange(-1200, H + 1201, 25.))
i = np.clip(far_Z + OUT, 0, SHAPE[0] - 1).astype(int); j = np.clip(far_X + OUT, 0, SHAPE[1] - 1).astype(int)
away = np.hypot(np.maximum(np.maximum(-far_X, far_X - W), 0), np.maximum(np.maximum(-far_Z, far_Z - H), 0))
edge = gaussian_filter(ground, 14)
n = gaussian_filter(rng.standard_normal(far_X.shape), 5); n /= n.std()
far = edge[i, j] * (1 - ease(away / 700)) + 14 * n * ease(away / 300) * (1 - ease((away - 600) / 500))
# keep what lies beside the park low enough to look over
def grid(h, x0, z0, G, step=.01, steps=False):
    d = np.round(h / step).astype('<i2')
    if steps:                                     # smaller: from one point to the next, a byte each; the first of a row from the one above
        d = d.astype(int)
        e, base = np.zeros_like(d), int(d[0, 0])
        for i in range(1, len(d)): e[i, 0] = np.clip(d[i, 0] - base - e[:i, 0].sum(), -127, 127)
        at_ = base + np.cumsum(e[:, 0])
        for j in range(1, d.shape[1]): e[:, j] = np.clip(d[:, j] - at_, -127, 127); at_ = at_ + e[:, j]     # what is too steep for a byte goes on in the next point
        return {'x0': x0, 'z0': z0, 'G': G, 'nx': h.shape[1], 'nz': h.shape[0], 'base': base * step, 'step': step, 'steps': 1, 'd': base64.b64encode(e.astype('i1').tobytes()).decode()}
    return {'x0': x0, 'z0': z0, 'G': G, 'nx': h.shape[1], 'nz': h.shape[0], 'base': 0, 'step': step, 'd': base64.b64encode(d.tobytes()).decode()}


def part(x0, z0, x1, z1, G, step=.01, near=None):
    """near: beyond 26 m from these ways the ground is kept a little softer and in steps of 8 cm, which halves the file."""
    soft = gaussian_filter(ground, .45 * G) if G > 1 else ground
    if near is not None:
        m = np.ones(SHAPE, bool)
        for P in near: m[np.round(P[:, 1] + OUT).astype(int), np.round(P[:, 0] + OUT).astype(int)] = False
        k = ease((distance_transform_edt(m) - 26) / 20)
        soft = soft * (1 - k) + gaussian_filter(ground, 3.5) * k
        soft = np.where(k == 1, np.round(soft / .08) * .08, soft)
    return grid(soft[int(z0) + OUT:int(z1) + OUT + 1:G, int(x0) + OUT:int(x1) + OUT + 1:G], int(x0), int(z0), G, step, near is not None)


# what lies on it, every 4 m, 0 to 15 each: red (the rock and sand of Red Fins and Hell's Gate), stone (bare rock, red or grey), trees, sand (of the dunes)
cover = lambda h: base64.b64encode((np.clip(gaussian_filter(h, 1.5)[::4, ::4], 0, 1) * 15).round().astype('u1').tobytes()).decode()


flat = lambda P: np.round(P[::2] * 100).astype(int).ravel().tolist()
lo, hi = FIN.min(0) - 14, FIN.max(0) + 14
data = {
    'level': LEVEL, 'ford': int(ford),
    'survey': {'fine': part(lo[0], lo[1], hi[0], hi[1], 1), 'wide': part(-OUT, -OUT, W + OUT, H + OUT, 3), 'far': grid(far, -1200, -1200, 25, .02),
               'also': [part(-10, 836, 700, 1420, 2, .02), part(690, 846, 1126, 1166, 1), part(1262, 0, W, H, 2, .042, (TIMBER, WAGON, CREEK, SNOW, DOWN)), part(1290, 1070, 1950, 1390, 1, .02, (CREEK,))]},
    'cover': {'x0': -OUT, 'z0': -OUT, 'G': 4, 'nx': len(range(0, SHAPE[1], 4)), 'nz': len(range(0, SHAPE[0], 4)), 'red': cover(red), 'stone': cover(bare), 'trees': cover(wood), 'sand': cover(sand), 'snow': cover(snow)},
    'meadow': np.round(MEADOW[:-1:2] * 100).astype(int).ravel().tolist(), 'fins': flat(FIN), 'south': flat(ROAD), 'dunes': flat(DUNES[:-1]), 'jumps': flat(JUMPS), 'back': flat(BACK), 'gate': flat(GATE[:-1]), 'vees': VEES,
    'timber': flat(TIMBER), 'wagon': flat(WAGON[:-1]), 'creek': flat(CREEK), 'pools': POOLS, 'snowline': flat(SNOW), 'down': flat(DOWN),
}
to = Path(__file__).resolve().parents[2] / 'app/data/tracks/survey-park.json'
if to.exists(): data |= {k: v for k, v in json.loads(to.read_text()).items() if k == 'rockies'}      # made by rockies.py, which has to run again if the east edge has changed
to.write_text(json.dumps(data, separators=(',', ':')) + '\n')
print(to.name, round(to.stat().st_size / 1e3), 'KB, highest', ground.max().round(), 'lowest', ground.min().round(1))
if len(sys.argv) > 2:
    from PIL import Image, ImageDraw
    gz, gx = np.gradient(ground)
    l = np.clip(.55 + (gx - gz * -1) * .5 * .7, 0, 1)
    rgb = np.stack([l * (.5 + .5 * np.clip(ground / 100, 0, 1)), l * .85, l * .6], -1)
    rgb = rgb * (1 - .45 * np.clip(wood, 0, 1))[..., None]
    rgb = np.where((bare * red > .5)[..., None], rgb * [1.5, .8, .6], np.where((red > .5)[..., None], rgb * [1.6, 1.2, .9], np.where((bare > .5)[..., None], l[..., None] * .7, rgb)))
    rgb = np.where((sand > .5)[..., None], l[..., None] * [1.2, 1.1, .8], rgb)
    rgb[:len(lake)][(ground[:len(lake)] < LEVEL) & (lake > .02)] = [.2, .4, .6]
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype('u1')); D = ImageDraw.Draw(im)
    for P, c in ((MEADOW, 'white'), (FIN, 'red'), (ROAD, 'white'), (DUNES, 'blue'), (JUMPS, 'black'), (BACK, 'black'), (GATE, 'cyan'), (TIMBER, 'white'), (WAGON, 'blue'), (CREEK, 'cyan'), (SNOW, 'magenta'), (DOWN, 'red')):
        D.line([(x + OUT, z + OUT) for x, z in P], fill=c, width=2)
        for q in range(0, len(P), 200): D.text((P[q][0] + OUT + 4, P[q][1] + OUT), str(q), fill='yellow')
    im.save(sys.argv[2])
    np.savez(sys.argv[2] + '.npz', ground=ground, gate=GATE, dunes=DUNES)
