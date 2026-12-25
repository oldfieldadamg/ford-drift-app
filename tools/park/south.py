"""The south of the off-road park: Silver Sands (dunes), the narrow fin and Hell's Gate. Used by make.py. All three are real ground, 1 m laser heights of the U.S. Geological Survey (3D Elevation Program, public domain, prd-tnm.s3.amazonaws.com):

silver-lake-1m.npy  710 x 530 m of the riding area of the Silver Lake Sand Dunes, Michigan: MI_31Co_Oceana_2016, top left corner at 539470 E, 4837170 N (UTM 16 N)
hells-gate-1m.npy   290 x 270 m around Hell's Gate on Hell's Revenge, Moab: UT_FEMA_FS_FlamingGorge_2020_B20, top left corner at 627360 E, 4274260 N (UTM 12 N)
entry-fin-1m.npy    220 x 210 m with the first fin of Hell's Revenge: the same survey, top left corner at 628508 E, 4270909 N
Copies lie in the project's files, offroad-park/tools-data/. Metres; x to the right, z down the map.
"""
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates

FROM = 860                       # here the older part of the park ends
REPOSE = .6                      # dry sand stands no steeper, rise over run: 31 degrees. Steepest hundredth of the real dunes: 33 degrees
DUNES = (22, 912, 656, 1392)     # left, top, right and bottom of the sand hills
FLOOR = 8.                       # height of the sand flat around them
ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))


def extend(old, OUT, H, folder):
    """Returns the ground down to z = H, and how much of it is dune sand, sand of the flat, red ground, and rock's surroundings: { ground, sand, red }."""
    rng = np.random.default_rng(11)
    shape = (H + 2 * OUT + 1, old.shape[1])
    Z, X = np.mgrid[-OUT:H + OUT + 1, -OUT:shape[1] - OUT].astype(float)

    def noise(size, octaves=3):
        z, a = 0, 1
        for i in range(octaves):
            n = gaussian_filter(rng.standard_normal(shape), size / 2 ** i, mode='wrap')
            z, a = z + a * n / n.std(), a * .5
        return z / 2

    # ---- the plain goes on
    last = old.shape[0] - 1
    k = ease((Z - FROM + 30) / 70)
    before = np.vstack([old, np.repeat(old[-1:], shape[0] - old.shape[0], 0)])
    ground = np.where(k > 0, before * (1 - k) + (9 + 1.6 * noise(90, 4)) * k, before)
    assert last > FROM

    # ---- the dunes. Where the piece ends its sand lies as steep as sand does
    src = np.load(folder / 'silver-lake-1m.npy').astype(float) - 175.5
    x0, z0, x1, z1 = DUNES
    real = map_coordinates(src, [Z - 885, X + 10], order=1, mode='nearest')
    d = np.minimum.reduce([X - x0 + 30, x1 + 8 - X, Z - z0, z1 - Z]) + 5 * noise(30)
    d = np.where(d > 0, np.sqrt(d * d + 16) - 4, d)          # a soft foot
    way_up = ease((X - 150) / 130 + np.maximum(0, (Z - 1000) / 60))     # in the northwest it is a ramp: there the trail comes in
    pile = FLOOR + (.24 + (REPOSE - .24) * way_up) * np.maximum(d, 0)
    soft = 1.2                                               # and a crest that is not a knife's edge
    sand_h = -soft * np.log(np.exp(-np.clip(real, 0, 60) / soft) + np.exp(-pile / soft))
    w, h = (676 - 6) / 2, (1410 - 846) / 2
    u, v = abs(X - 6 - w) / w, abs(Z - 846 - h) / h
    flat = ease(((1 - (u ** 14 + v ** 14) ** (1 / 14)) * h + 9 * noise(16) - 2) / 9)      # a ragged edge without square corners
    level = FLOOR + .25 * noise(14) - .3
    sand = np.where(d > 0, np.maximum(sand_h, level), level)
    ground = ground * (1 - flat) + sand * flat

    # ---- Hell's Gate, turned by 90 degrees: its rim lies in the north
    gate = np.rot90(np.load(folder / 'hells-gate-1m.npy').astype(float), 1) - 1366 + 15
    GX, GZ = 850, 868
    gh, gw = gate.shape
    inside = map_coordinates(gate, [Z - GZ, X - GX], order=1, mode='nearest')
    u, v = abs(X - GX - gw / 2) / (gw / 2), abs(Z - GZ - gh / 2) / (gh / 2)
    rim = (1 - (u ** 5 + v ** 5) ** .2) * gw / 2 + 6 * noise(26) - 3
    k = ease(rim / 38)
    ground = ground * (1 - k) + inside * k
    red = ease((rim + 4) / 10)

    # ---- the first fin of Hell's Revenge, turned so that one drives it from left to right
    fin = np.load(folder / 'entry-fin-1m.npy').astype(float)
    a, b = np.array([3742, 3387.]) - [3560, 3230], np.array([3604, 3295.]) - [3560, 3230]
    long = np.hypot(*(b - a)); t = (b - a) / long; n = np.array([-t[1], t[0]])
    EX, EZ = 712, 900                                        # its lower end
    along, over = X - EX, Z - EZ                             # t runs up the map there, n to its left
    real = map_coordinates(gaussian_filter(fin, .5), [a[1] + t[1] * along + n[1] * over, a[0] + t[0] * along + n[0] * over], order=1, mode='nearest')
    foot = float(fin[int(a[1]), int(a[0])])
    k = ease((16 + 3 * noise(20) - abs(over)) / 9) * ease((along + 10) / 16) * ease((long + 14 - along) / 16)
    real = np.maximum(real - foot + 9, 6)
    ground = np.where(k > 0, ground * (1 - k) + real * k, ground)
    red = np.maximum(red, ease((34 + 8 * noise(24) - abs(over)) / 16) * ease((along + 40) / 25) * ease((long + 60 - along) / 25))
    return {'ground': ground, 'sand': flat, 'red': red, 'rock': np.maximum(k, ease(rim / 20)), 'long': long}
