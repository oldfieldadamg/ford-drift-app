"""Paint for the driver's helmet: ten designs of our own and the fine relief, as pictures that lie on the shell of helmet.py.

    python3 tools/driver/helmet_paint.py [design ...]     # writes app/data/driver/helmet-<design>.webp and helmet-surface.webp, 1024 x 1024, about 45 s; names: only these

A design knows no colors. Red in the picture is the share of the second color, green that of the third, blue that of bare carbon; the rest is the first color.
Each is a rule about places on the helmet (metres, looking along +X, left +Y, up +Z), worked out for every dot of the picture. So stripes are straight on
the helmet, not in the picture, and run across its cuts without a step. In helmet-surface.webp red and green are the relief's normal along u and v (0.5 is
flat), blue is how much of the sky a place sees.
"""
import os
import sys

import helmet as H
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'data', 'driver')
SIZE, FINE, PAD = 1024, 3, 12  # dots of the picture, how much finer it is worked out, and how far the paint runs on past the edges of its pieces


def laid_out(size, *values):
    """The shell's values at every dot of its picture: which dots are covered (with a dot's width around them), and each value there."""
    part = laid_out.part
    uv, t = part['uv'] * [size, -size] + [0, size] - .5, part['tris']
    found, weight = np.full((size, size), -1, np.int32), np.zeros((size, size, 3), np.float32)
    best = np.full((size, size), -1e9, np.float32)
    for i, (a, b, c) in enumerate(uv[t]):
        x0, y0 = np.maximum(np.floor(np.minimum(np.minimum(a, b), c) - 1), 0).astype(int)
        x1, y1 = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c) + 2), size).astype(int)
        whole = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(whole) < 1e-9: continue
        x, y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
        u = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / whole
        v = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / whole
        w = np.stack([u, v, 1 - u - v], -1)
        fit = w.min(-1) * min(1, abs(whole) ** .5 / 8)
        better = (fit > best[y0:y1, x0:x1]) & (w.min(-1) > -1.2 / max(abs(whole) ** .5, 1.2))
        best[y0:y1, x0:x1][better], found[y0:y1, x0:x1][better], weight[y0:y1, x0:x1][better] = fit[better], i, w[better]
    on = found >= 0
    return on, [np.einsum('nk,nkj->nj', weight[on], v[t[found[on]]]) for v in values]


class Place:
    """Where the dots are: x, y, z, and s, the way around the helmet from the middle of its front (left positive); side: the same without left and right."""
    def __init__(self, p):
        self.x, self.y, self.z = p.T
        self.across = np.abs(self.y)
        self.s = H.arc(np.arctan2(self.y, self.x - H.C[0]))
        self.side = np.abs(self.s)
        self.sz = np.stack([self.s, self.z], 1)


def smooth(p):
    """Points of the shell moved back to where it would be without creases, scoops, spoiler and the visor's recess: lines run straight across all of them."""
    d = p - H.C
    return H.egg(H.flat(np.arccos(d[:, 2] / np.linalg.norm(d, axis=1)), np.arctan2(d[:, 1], d[:, 0])))


def between(v, low, high):
    return (v > low) & (v < high)


def facet(o, corners):
    """Inside a triangle whose sides are flat cuts through the middle of the helmet, and so look straight from everywhere."""
    d = np.stack([o.x, o.across, o.z], 1) - H.C
    c = H.A(corners) - H.C
    sides = [d @ np.cross(c[i], c[(i + 1) % 3]) for i in range(3)]
    way = np.sign(np.linalg.det(c))
    return np.all([s * way > 0 for s in sides], 0)


# ---------- designs: each returns which places have the second color, the third, and bare carbon ----------
NONE = False


def plain(o):
    return NONE, NONE, NONE


def stripes(o):
    return between(o.across, .0065, .031), between(o.across, .0355, .0395), NONE


def halo(o):
    h = o.z - (1.7165 + .13 * (o.x - .2))  # lower at the back, like the edge below it
    return np.abs(h) < .0155, between(np.abs(h), .0195, .0235), NONE


def ring(o):
    d, near = np.ones(len(o.x)), (o.side < .25) & (np.abs(o.z - H.EYES) < .1)
    d[near] = H.beside(o.sz[near], H.SHIELD)
    return d < .021, between(d, .0265, .0315) | (o.z > 1.7785 + .06 * (o.x - .06)), NONE


def split(o):
    return o.y > .0045, np.abs(o.y) < .0045, NONE


def wings(o):
    second = third = np.zeros(len(o.x), bool)
    # feathers from above and behind the visor to the back: where each begins and ends, how high it starts and how far it rises
    for start, end, low, rise, thick, third_ in ((.03, .392, 1.7015, .058, .0125, 0), (.075, .372, 1.678, .047, .0118, 1), (.1, .345, 1.6535, .037, .011, 0), (.1, .312, 1.63, .027, .0098, 1), (.1, .275, 1.6085, .018, .0082, 0)):
        u = np.clip((o.side - start) / (end - start), 0, 1)
        shape = np.minimum(1, (u / .34) ** .8) * (1 - np.clip((u - .3) / .7, 0, 1) ** 1.6)
        band = np.abs(o.z - low - rise * u ** 1.8 + .003 * u) < thick * shape
        if third_: third = third | band
        else: second = second | band
    return second, third & ~second, NONE


def checker(o):
    h = o.z - 1.672 - .17 * (o.x - .07)  # rows run parallel to the lower edge
    cell, whole = .0212, H.arc(np.pi)
    a, b = (whole - o.side) / cell, h / cell + .5
    i, j = np.floor(a), np.floor(b)
    far = np.clip(1.02 - (i + .5) * cell / .245, 0, 1)
    size = np.minimum(1, 1.55 * far) / 2
    dot = (np.abs(a - i - .5) < size) & (np.abs(b - j - .5) < size) & ((i + j) % 2 == 0) & (np.abs(j) <= 3)
    top = 3.5 * cell
    return dot, between(h, top + .005, top + .009) | (h > top + .013), NONE


def shards(o):
    # long splinters with straight sides, points to the front; the right half mirrors the left
    second = [[(.2, .062, 1.697), (-.03, 0, 1.79), (.0, .085, 1.752)], [(.092, .117, 1.672), (-.09, -.03, 1.712), (-.09, -.03, 1.622)], [(.212, .062, 1.548), (-.03, .11, 1.612), (.02, .11, 1.548)]]
    third = [[(.15, .1, 1.703), (-.065, .0, 1.752), (-.08, .05, 1.71)], [(.235, .012, 1.574), (.19, .078, 1.52), (.19, .02, 1.5)], [(.035, .118, 1.612), (-.09, -.03, 1.607), (-.08, -.03, 1.57)],
             [(.219, -.004, 1.708), (.105, .04, 1.785), (.07, -.004, 1.8)]]
    second, third = (np.any([facet(o, c) for c in v], 0) for v in (second, third))
    return second & ~third, third, NONE


def carbon(o):
    edge = 1.728 + .1 * (o.x - .07) - .03 * np.clip(1 - o.across / .05, 0, 1) * (o.x > .07) + .016 * np.clip((o.across - .05) / .06, 0, 1)
    h = o.z - edge
    return h > .0055, between(h, 0, .0055), h <= 0


def arrow(o):
    a = o.x + 1.15 * o.across  # flat cuts through the helmet that meet in a point at the front
    second = between(a, .15, .196) | between(a, .062, .092)
    lines = [.2035, .2125, .1425, .1335, .1245]
    third = np.any([between(a, v - .0014, v + .0014) for v in lines], 0) | ((o.across < .0016) & between(a, .092, .1245))
    return second, third, NONE


DESIGNS = {'plain': ('Plain', plain), 'stripes': ('Center stripes', stripes), 'halo': ('Halo', halo), 'ring': ('Retro ring', ring), 'split': ('Half and half', split), 'wings': ('Swept wings', wings),
           'arrow': ('Pinstripe arrow', arrow), 'checker': ('Checker fade', checker), 'shards': ('Shards', shards), 'carbon': ('Carbon crown', carbon)}


# ---------- pictures ----------
def smaller(v, on):
    """Averages FINE x FINE dots and a little of those around them into one, so that a line shows no steps close by, and lets the paint run on past the edges."""
    n = SIZE
    cut = lambda a: a.reshape(n, FINE, n, FINE, -1).sum((1, 3))
    soft = lambda a: gaussian_filter(a, (FINE * .5, FINE * .5, 0), truncate=2.5)
    share = cut(on)
    v = cut(soft(v)) / np.maximum(cut(soft(on[..., None].astype(np.float32))), .01)
    far, (i, j) = distance_transform_edt(share[..., 0] == 0, return_indices=True)
    return np.where((far <= PAD)[..., None], v[i, j], 0)


def relief(p):
    """The height of fine lines in the shell: the spoiler is a plate of its own, held by four screws."""
    back = np.arctan2(H.C[0] - p[:, 0], p[:, 2] - H.C[2])
    y = p[:, 1] / H.SPAN
    front = np.radians(58 - 20) - np.radians(26) * np.sqrt(np.clip(1 - y ** 2, 0, 1)) ** 1.3
    d = (back - front) * .155
    line = np.exp(-(d / .0007) ** 2) * (np.abs(y) < .985) * (back < np.radians(58 - 20 * y ** 2) + .02)
    h = -.0004 * line
    for a, b in ((22, .4), (34, .8)):
        for k in (1, -1):
            r = np.hypot((back - np.radians(a)) * .155, p[:, 1] - k * b * H.SPAN)
            h += .0004 * (1 - H.step((r - .0022) / .0008)) - .0005 * (1 - H.step((r - .001) / .0005)) - .0002 * np.exp(-((r - .0032) / .0005) ** 2)
    return h


def surface(parts):
    on, (p,) = laid_out(SIZE, laid_out.part['points'])
    full = np.zeros((SIZE, SIZE, 3))
    full[on] = p
    high = np.zeros((SIZE, SIZE))
    high[on] = relief(p)
    normal = np.zeros((SIZE, SIZE, 2))
    for k, axis, sign in ((0, 1, 1), (1, 0, -1)):  # v runs up, the picture's rows run down
        way = np.linalg.norm(np.roll(full, -1, axis) - np.roll(full, 1, axis), axis=2)
        slope = (np.roll(high, -1, axis) - np.roll(high, 1, axis)) / np.maximum(way, 4e-4) * sign
        normal[..., k] = np.where(on & np.roll(on, -1, axis) & np.roll(on, 1, axis) & (way < .006), -slope, 0)
    normal /= np.sqrt(1 + (normal ** 2).sum(2))[..., None]
    # light: rays from every second dot past everything but the visor
    half = SIZE // 2
    on2, (p2, n2) = laid_out(half, laid_out.part['points'], laid_out.part['normals'])
    dots = [dict(name='dots', points=p2, normals=H.unit(n2), tris=np.zeros((0, 3), int))]
    H.openness(dots, 40, [q for q in parts if q['name'] != 'visor'])
    sky = np.zeros((half, half))
    sky[on2] = dots[0]['shade']
    blur = lambda a: gaussian_filter(a, 1.1)
    sky = blur(sky) / np.maximum(blur(on2.astype(float)), 1e-3)
    far, (i, j) = distance_transform_edt(~on2, return_indices=True)
    sky = np.asarray(Image.fromarray(sky[i, j].astype(np.float32)).resize((SIZE, SIZE), Image.BICUBIC))
    far = distance_transform_edt(~on)
    near = (far <= PAD)[..., None]
    return np.where(near, np.concatenate([normal * .5 + .5, sky[..., None]], 2), [.5, .5, 1])


def write(name, picture):
    file = os.path.join(OUT, f'helmet-{name}.webp')
    Image.fromarray((np.clip(picture, 0, 1) * 255 + .5).astype(np.uint8)).save(file, lossless=True, quality=100, method=6)
    print(name, os.path.getsize(file) // 1024, 'KB')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    wanted = sys.argv[1:] or ['surface', *DESIGNS]
    parts = [f('near') for f in (H.shell, H.trims, H.visor, H.strip, H.head)]
    laid_out.part = parts[0]
    if 'surface' in wanted: write('surface', surface(parts))
    on, (p,) = laid_out(SIZE * FINE, smooth(parts[0]['points']))
    place = Place(p)
    for name in wanted:
        if name == 'surface': continue
        v = np.zeros((*on.shape, 3), np.float32)
        v[on] = np.stack([np.broadcast_to(c, len(p)) for c in DESIGNS[name][1](place)], 1)
        write(name, smaller(v, on))
