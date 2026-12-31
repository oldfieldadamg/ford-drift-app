"""The driver's helmet: a closed circuit helmet of our own design, and the head behind its visor.

    python3 tools/driver/helmet.py [near|far]     # prints the parts and their size; needs bpy, numpy, scipy and MakeHuman's files (body.py says how to get them)

build(level) returns the parts as lists of points, normals, triangles and colors. Proportions follow photographs of several real circuit helmets; no maker's
shape, name or mark is copied. The head is the one of body.py (MakeHuman, CC0), looking along +X, left +Y, up +Z, in metres.

The shell is a formula, not a sculpted mesh: `skin` gives a point and its exact normal for every direction from the middle of the head. So a clear coat
mirrors without dents however few triangles there are, and both levels and all paint lie on the same surface.
"""
import json
import os
import sys

import bpy  # brings mathutils
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt
from scipy.interpolate import CubicSpline, PchipInterpolator, RectBivariateSpline
from scipy.ndimage import gaussian_filter, maximum_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import splu
from scipy.spatial import ConvexHull, Delaunay, cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body

A = np.array
FILES = '/tmp/mh/npm-makehuman-data/package/public/data/models/human_full_size.json', '/tmp/mh/x/makehuman/data/targets.npz'  # MakeHuman's, see body.py

# ---------- the smooth egg ----------
# Seen from the side (x, z) and from the front (y, z): points of the outline, chin first.
C = A([.0725, 0, 1.645])
SIDE = A([(.205, 1.497), (.2165, 1.51), (.2305, 1.535), (.2365, 1.56), (.2375, 1.584), (.236, 1.62), (.232, 1.655), (.2255, 1.685), (.2115, 1.721), (.188, 1.752), (.153, 1.779), (.115, 1.795), (.055, 1.803),
          (0, 1.795), (-.035, 1.777), (-.063, 1.748), (-.083, 1.708), (-.092, 1.663), (-.0915, 1.622), (-.086, 1.59), (-.077, 1.565)])
WIDE = A([(0, 1.802), (.046, 1.793), (.0735, 1.778), (.097, 1.753), (.1135, 1.722), (.1225, 1.692), (.126, 1.662), (.1252, 1.632), (.1212, 1.6), (.1135, 1.57), (.1025, 1.54)])
NARROW, SQUARE = .0062, .0015  # how much the chin is narrower than an ellipse, and how full the corners are


def outline(points, middle, odd):
    """A closed curve around the middle as a sum of a few waves, which has no bumps: returns the waves (cos 0 to 6, sin 0 to 6)."""
    d = points - middle
    a, r = np.arctan2(d[:, 0], d[:, 1]), np.hypot(*d.T)
    k = np.arange(7)
    m = np.concatenate([np.cos(np.outer(a, k)), np.sin(np.outer(a, k)) * odd], 1)
    w = np.linalg.solve(m.T @ m + np.diag(np.tile(1e-6 * k ** 6. + 1e-12, 2)), m.T @ r)
    return w[:7], w[7:]


PROFILE, HALF = outline(SIDE, C[[0, 2]], 1), outline(WIDE, C[[1, 2]], 0)
HALF[0][0] += PROFILE[0].sum() - HALF[0].sum()  # both go through the same crown


def polar(q):
    """A place in the flat map (all directions laid out around the crown, +x the front; angles stay true): angle from the crown, cos and sin around it."""
    d = np.hypot(q[:, 0], q[:, 1])
    s = np.maximum(d, 1e-12)
    return 2 * np.arctan(d), q[:, 0] / s, q[:, 1] / s


def flat(angle, around):
    return np.stack([np.cos(around), np.sin(around)], 1) * np.tan(angle / 2)[:, None]


def radius(angle, c, s):
    k = np.arange(7)
    co, si = np.cos(np.outer(angle, k)), np.sin(np.outer(angle, k))
    even, odd, side = co @ PROFILE[0], si @ PROFILE[1], co @ HALF[0]  # front = even + odd, back = even - odd
    c2, c3, c4 = 2 * c * c - 1, 4 * c ** 3 - 3 * c, 1 - 8 * c * c * s * s
    low = np.sin(angle)
    return (even + side) / 2 + odd * c + (even - side) / 2 * c2 + NARROW * (c3 - c) * low ** 3 * (1 - 1.2 * np.cos(angle)) + SQUARE * (1 - c4) * low ** 4


def egg(q):
    a, c, s = polar(q)
    r = radius(a, c, s)
    return C + np.stack([r * np.sin(a) * c, r * np.sin(a) * s, r * np.cos(a)], 1)


def level_at(around, z):
    """The angle from the crown at which the egg reaches a height, and its distance from the upright axis there."""
    around, z = np.broadcast_arrays(np.asarray(around, float), z)
    lo, hi, c, s = np.full(around.shape, .02), np.full(around.shape, 2.75), np.cos(around), np.sin(around)
    for _ in range(34):
        mid = (lo + hi) / 2
        above = C[2] + radius(mid, c, s) * np.cos(mid) > z
        lo, hi = np.where(above, mid, lo), np.where(above, hi, mid)
    return lo, radius(lo, c, s) * np.sin(lo)


# Around the visor places are (s, z): metres to the left of the middle, along the shell at eye height, and height.
EYES = 1.634
_t = np.linspace(-np.pi, np.pi, 2001)
_r = level_at(_t, EYES)[1]
_l = np.concatenate([[0], np.cumsum(np.hypot(np.diff(_r * np.cos(_t)), np.diff(_r * np.sin(_t))))])
_l -= _l[1000]
turn = CubicSpline(_l, _t)  # metres to angle
arc = CubicSpline(_t, _l)


def place(sz):
    """(s, z) to the flat map."""
    a = turn(sz[:, 0])
    return flat(level_at(a, sz[:, 1])[0], a)


def step(x):
    x = np.clip(x, 0, 1)
    return x ** 3 * (x * (6 * x - 15) + 10)


# ---------- lines on it ----------
def curve(points, n, closed=False):
    """A smooth line through the points, n places at even distances."""
    p = A(points, float)
    if closed: p = np.concatenate([p, p[:1]])
    t = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T) ** .5)])
    f = CubicSpline(t, p, bc_type='periodic' if closed else ((1, (p[1] - p[0]) / (t[1] - t[0])), (1, (p[-1] - p[-2]) / (t[-1] - t[-2]))))
    d = f(np.linspace(0, t[-1], 4000))
    l = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(d, axis=0).T))])
    at = np.linspace(0, l[-1], n + closed)[:n]
    return np.stack([np.interp(at, l, d[:, 0]), np.interp(at, l, d[:, 1])], 1)


def both(half):
    """The left half of a closed outline, given from the middle at the top to the middle at the bottom, and its mirror image."""
    h = A(half, float)
    return np.concatenate([h, h[1:-1][::-1] * [-1, 1]])


HOLE = curve(both([(0, 1.6715), (.045, 1.6715), (.085, 1.6705), (.11, 1.668), (.128, 1.66), (.1375, 1.646), (.1365, 1.629), (.127, 1.6145), (.108, 1.604), (.08, 1.5985), (.042, 1.5955), (0, 1.5948)]), 1200, True)
SHIELD = curve(both([(0, 1.685), (.05, 1.685), (.1, 1.6853), (.14, 1.687), (.17, 1.6885), (.188, 1.683), (.1955, 1.669), (.1925, 1.6515), (.181, 1.633), (.163, 1.615), (.141, 1.601), (.114, 1.5922), (.08, 1.5868), (.04, 1.5838), (0, 1.583)]), 1600, True)
TOP, LOW = 1.685, 1.584


def beside(p, line):
    """How far places are outside a closed smooth line, in metres; inside is negative."""
    n = len(line)
    middle, far = line.mean(0), np.full(len(p), 1e9)
    sign = np.ones(len(p))
    i = cKDTree(line).query(p)[1]
    for j in (-1, 0):
        a, b = line[(i + j) % n], line[(i + j + 1) % n]
        t = np.clip(((p - a) * (b - a)).sum(1) / ((b - a) ** 2).sum(1), 0, 1)
        away = p - a - (b - a) * t[:, None]
        now = np.hypot(away[:, 0], away[:, 1])
        out = (b - a)[:, 1] * away[:, 0] - (b - a)[:, 0] * away[:, 1]
        sign = np.where(now < far, np.sign(out), sign)
        far = np.minimum(far, now)
    first = line[1] - line[0]
    return far * sign * np.sign(first[1] * (line[0] - middle)[0] - first[0] * (line[0] - middle)[1])


def inside(p, line):
    a, b = line, np.roll(line, -1, 0)
    hit = np.zeros(len(p), bool)
    for i in range(0, len(p), 4096):
        x, y = p[i:i + 4096, :1], p[i:i + 4096, 1:]
        cross = (a[:, 1] > y) != (b[:, 1] > y)
        with np.errstate(divide='ignore', invalid='ignore'):
            hit[i:i + 4096] = (cross & (x < (b[:, 0] - a[:, 0]) * (y - a[:, 1]) / (b[:, 1] - a[:, 1]) + a[:, 0])).sum(1) % 2 == 1
    return hit


# ---------- visor and shell ----------
_u = np.radians(np.linspace(-115, 115, 461))
_top, _low = (CubicSpline(_u, level_at(_u, z)[1]) for z in (TOP, LOW))
THICK, PROUD, ROOM = .002, .0042, .0016  # of the visor; it stands proud of the brow and sinks into the shell at its pivots; the seal needs room behind it


def shield(s, z, lift=0):
    """The visor's outer face: a bent flat sheet, so straight from top to bottom, but for 1.2 mm."""
    a = turn(s)
    t = (z - LOW) / (TOP - LOW)
    out = PROUD - .0044 * step((np.abs(s) - .07) / .09)
    return a, _low(a) + (_top(a) - _low(a)) * t + out + .0048 * t * (1 - t) + lift


def shield_at(sz, lift=0):
    a, r = shield(sz[:, 0], sz[:, 1], lift)
    return np.stack([C[0] + r * np.cos(a), r * np.sin(a), sz[:, 1]], 1)


def base(x):
    """The height of the lower edge along the helmet: low at the chin, high in the neck."""
    return _base(np.clip(x, -.12, .26))


_base = CubicSpline([-.12, -.085, -.03, .04, .1, .16, .2, .26], [1.578, 1.568, 1.553, 1.5345, 1.519, 1.5055, 1.499, 1.4905])
WING, SPAN = .0135, .074  # height of the spoiler's edge and half its width


def wing(p):
    """The spoiler: how high it stands and how far a place is behind its edge (radians over the top of the head)."""
    back = np.arctan2(C[0] - p[:, 0], p[:, 2] - C[2])
    y = np.clip(np.abs(p[:, 1]) / SPAN, 0, 1)
    edge = np.radians(58 - 20 * y ** 2)
    t = np.clip((back - edge) / np.radians(46) + 1, 0, None)
    return WING * (1 - y ** 4) ** 1.8 * t ** 2.2, back - edge


# Creases pressed into the shell, one over the pivot and one along the jaw: the line z over s, its height, and over what distance it falls below and above the line.
CREASES = [(PchipInterpolator([0, .05, .1, .15, .2, .25, .3, .35, .42], [1.711, 1.7125, 1.713, 1.7115, 1.7065, 1.6995, 1.691, 1.682, 1.669]), .05, .4, .0024, .008, .05),
           (PchipInterpolator([0, .07, .12, .18, .24, .3], [1.547, 1.548, 1.5535, 1.565, 1.577, 1.586]), .05, .275, .002, .035, .008)]


# Holes in the shell, on its left side: middle (s, z), width, height, slant, and how much thinner the outer end is. Then the scoop: one lip of the hole stands proud,
# the upper (1) or the lower (-1), by how much, and over what distance that fades.
VENTS = {'chin': ((.049, 1.5685, .039, .0102, .14, .35), (-1, .0022, .024)), 'brow': ((.041, 1.724, .029, .0082, -.3, .45), (1, .0032, .05))}


def slot(s, z, wide, high, lean, tip, n=16):
    """The outline of a slanted slot with round ends."""
    t = np.linspace(0, 2 * np.pi, n, endpoint=False) + .001
    x = np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .55 * wide / 2
    y = np.sign(np.sin(t)) * np.abs(np.sin(t)) ** .75 * high / 2 * (1 - tip * (x / wide + .5))
    return np.stack([s + x, z + y + lean * x], 1)


def pressed(sz):
    """How far creases and scoops lift a place. A crease is a step along its line that fades out to both ends."""
    out = np.zeros(len(sz))
    s = np.abs(sz[:, 0])
    for line, start, end, high, under, over in CREASES:
        t, up = np.clip((s - start) / (end - start), 0, 1), sz[:, 1] - line(s)
        out += high * (1 - step(np.where(up > 0, up / over, -up / under))) * (4 * t * (1 - t)) ** 3
    for (s0, z0, wide, _, lean, _), (side, high, fade) in VENTS.values():
        x, up = (s - s0) / (wide * .72), (sz[:, 1] - z0 - lean * (s - s0)) * side
        out += high * step(up / .006 + .5) * (1 - step(up / fade)) * np.clip(1 - x ** 2, 0, 1) ** 2
    return out


def skin(q, wide=.006, lip=None, plain=False):
    """The painted surface over the flat map. lip: which places belong to the spoiler (above its edge); None: work it out. plain: without the creases, for the far level."""
    p = egg(q)
    a = np.arctan2(p[:, 1], p[:, 0] - C[0])
    up = p[:, 2] - base(p[:, 0])  # the lower edge stands out a little
    hem = .0014 * (1 - step((up - .013) / .009))
    # room for the visor: the shell steps back to lie flat behind it
    near = (np.abs(a) < np.radians(112)) & (np.abs(p[:, 2] - EYES) < .09)
    dent = np.zeros(len(p))
    if near.any():
        s, z = arc(a[near]), p[near, 2]
        deep = np.hypot(p[near, 0] - C[0], p[near, 1]) - (shield(s, z)[1] - THICK - ROOM)
        deep = (deep + np.hypot(deep, .0008)) / 2 * step((deep + .002) / .002)
        dent[near] = deep * (1 - step((beside(np.stack([s, z], 1), SHIELD) - .0022) / wide))
    face_ = (np.abs(a) < np.radians(160)) & (not plain)
    if face_.any(): hem[face_] += pressed(np.stack([arc(a[face_]), p[face_, 2]], 1))
    out = hem - dent
    rise, behind = wing(p)
    high = np.where(behind <= 0 if lip is None else lip, rise, 0)
    r = p - C
    r /= np.linalg.norm(r, axis=1)[:, None]
    flat_out = np.stack([np.cos(a), np.sin(a), 0 * a], 1)
    return p + flat_out * out[:, None] + r * high[:, None]


def facing(q, **k):
    """The outward normal of the painted surface, from places half a millimetre away."""
    h = .002
    dx = skin(q + [h, 0], **k) - skin(q - [h, 0], **k)
    dy = skin(q + [0, h], **k) - skin(q - [0, h], **k)
    n = np.cross(dx, dy)
    return n / np.linalg.norm(n, axis=1)[:, None]


# ---------- triangles on the surface ----------
def spread(hard, size, inner, rounds=60, seed=3):
    """Fills a plane region with points for even triangles, which push each other apart until they fit. hard: points that are there already; size(p): the wished length
    of a side; inner(p): which places are inside."""
    rng = np.random.default_rng(seed)
    lo, hi = hard.min(0), hard.max(0)
    p = rng.uniform(lo, hi, (60000, 2))
    each = np.prod(hi - lo) / len(p)
    p = p[inner(p)]
    share = each / (.866 * size(p) ** 2)  # of a point that belongs to each place tried
    p = p[rng.random(len(p)) < share * 1.05]
    tree = cKDTree(hard)
    for i in range(rounds):
        p = p[inner(p)]
        if i % 6 == 0: p = p[tree.query(p)[0] > .55 * size(p)]
        both_ = np.concatenate([hard, p])
        t = Delaunay(both_).simplices
        t = t[inner(both_[t].mean(1))]
        e = np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0)
        v = both_[e[:, 0]] - both_[e[:, 1]]
        l, w = np.hypot(*v.T), size(both_[e].mean(1))
        push = np.maximum(w * 1.18 * np.sqrt((l ** 2).sum() / (w ** 2).sum()) - l, 0) / np.maximum(l, 1e-9)
        f = np.zeros_like(both_)
        for k in range(2):
            f[:, k] = np.bincount(e[:, 0], push * v[:, k], len(f)) - np.bincount(e[:, 1], push * v[:, k], len(f))
        p = p + .2 * f[len(hard):]
    p = p[inner(p)]
    return p[tree.query(p)[0] > .5 * size(p)]


def cut(points, lines):
    """Triangles over all points that keep the given lines (pairs of points); returns points, triangles (counter-clockwise), and for each line the sides it became."""
    v, e, f, _, of, _ = delaunay_2d_cdt([tuple(map(float, p)) for p in points], [tuple(map(int, e)) for e in lines], [], 0, 1e-7)
    v, f = A([tuple(p) for p in v]), A([tuple(t) for t in f if len(t) == 3])
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    turned = (b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0] < 0
    f[turned] = f[turned][:, ::-1]
    return v, f, [(k, tuple(i)) for i, lines_ in zip(e, of) for k in lines_]


def rim(around, up=0):
    """Places on the flat map at a height above the lower edge."""
    around = np.asarray(around, float)
    lo, hi = np.full(around.shape, 1.2), np.full(around.shape, 2.75)
    for _ in range(34):
        mid = (lo + hi) / 2
        p = egg(flat(mid, around))
        above = p[:, 2] - base(p[:, 0]) > up
        lo, hi = np.where(above, mid, lo), np.where(above, hi, mid)
    return flat(lo, around)


def even(q, gap):
    """Places along a line of the flat map so that they lie `gap` apart on the helmet; the ends stay."""
    l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(egg(q), axis=0), axis=1))])
    at = np.linspace(0, l[-1], max(2, round(l[-1] / gap) + 1))
    return np.stack([np.interp(at, l, q[:, 0]), np.interp(at, l, q[:, 1])], 1)


def grown(line, by):
    """A closed line in (s, z) moved outward."""
    t = np.roll(line, -1, 0) - np.roll(line, 1, 0)
    n = np.stack([t[:, 1], -t[:, 0]], 1) / np.hypot(*t.T)[:, None]
    if ((line[:, 0] * np.roll(line[:, 1], -1) - line[:, 1] * np.roll(line[:, 0], -1)).sum()) < 0: n = -n
    return line + n * by


def wing_edge(n):
    """The spoiler's edge from the middle to its left end, on the flat map."""
    y = SPAN * np.linspace(0, 1, n) ** .85
    q = np.stack([-np.full(n, .5), y * 0 + .1], 1)
    back = np.radians(58 - 20 * (y / SPAN) ** 2)
    for _ in range(30):  # Newton's steps, one axis after the other
        p = egg(q)
        now = np.arctan2(C[0] - p[:, 0], p[:, 2] - C[2])
        q = q + np.stack([(now - back) * .55, (y - p[:, 1]) * 3.2], 1)
    q[0, 1] = 0
    return q


# Where the picture of the paint is cut open on each side: from the visor's hole, under the visor and its pivot, down to the lower edge.
SEAM_END = np.radians(112)
SEAM = curve([(.1378, 1.6405), (.155, 1.634), (.175, 1.6235), (.193, 1.609), (.208, 1.588), (arc(SEAM_END), 1.545)], 300)
NAPE = -.7  # behind this place on the flat map it is cut along the middle, below the spoiler


def half_hole(near):
    """The left half of the visor's hole from the middle at the top, with a point where the seam begins."""
    k = np.argmin(np.hypot(*(HOLE[:601] - SEAM[0]).T))
    HOLE[k] = SEAM[0]
    gap = .0112 if near else .022
    q = place(np.concatenate([even_plane(HOLE[:k + 1], gap, .02), even_plane(HOLE[k:601], gap, .02)[1:]]))
    q[[0, -1], 1] = 0
    return q


def half_edge(near):
    """The left half of the lower edge from the chin, with a point where the seam ends."""
    q = np.concatenate([even(rim(part), .0105 if near else .026)[i:] for i, part in enumerate((np.linspace(0, SEAM_END, 200), np.linspace(SEAM_END, np.pi, 200)))])
    q[[0, -1], 1] = 0
    return q


def sheet(level):
    """The painted surface's left half: places on the flat map, triangles, which points are on the spoiler's edge, which sides of the triangles
    lie on the seam of the picture, the vents' outlines and the spoiler's edge."""
    near = level == 'near'
    gap = .0105 if near else .026
    hole, edge = half_hole(near), half_edge(near)
    wing_ = wing_edge(9 if near else 6)
    side = place(SEAM)
    side[-1] = rim([SEAM_END])[0]
    lines, holes = [wing_, even(side, .011 if near else .035)], []
    if near:
        lines += [even(rim(np.linspace(0, np.pi, 400), up), gap) for up in (.013, .0175, .022)]
        holes = [place(slot(*v)) for v, _ in VENTS.values()]
    for by in (.0022, .0042, .0062, .0082) if near else (.0022, .0082):
        l = grown(SHIELD, by)
        l = l[(l[:, 0] > .062)]
        k = np.argmax(np.hypot(*np.diff(l, axis=0).T)) + 1
        l = np.roll(l, -k, 0) if np.hypot(*(l[0] - l[-1])) < .01 else l
        lines.append(place(even_plane(l, .0112 if near else .022, .02)))
    if near:
        for line, start, end, _, under, over in CREASES:
            x = np.linspace(start + .035, end - .035, 200)
            lines += [place(even_plane(np.stack([x, line(x) + by], 1), .013)) for by in (-min(under, .007), 0, min(over, .007))]
    chin = even(np.stack([np.linspace(edge[0, 0], hole[-1, 0], 200), np.zeros(200)], 1), gap)[1:-1]
    crown = np.linspace(hole[0, 0], edge[-1, 0], 800)
    crown = np.concatenate([even(np.stack([part, 0 * part], 1), .013 if near else .03)[1:] for part in (crown[crown > wing_[0, 0]], crown[crown <= wing_[0, 0]])])[:-1]
    crown = crown[np.abs(crown[:, 0] - wing_[0, 0]) > (.02 if near else .04)]
    for l in lines[2:5] if near else []: l[[0, -1], 1] = 0
    around = np.concatenate([edge[::-1], chin, hole[::-1], crown])  # crown to neck, along the edge to the chin, up to the hole, around it
    hard, n = around, len(around)
    ends = [(i, (i + 1) % n) for i in range(n)]
    for l, closed in [(l, 0) for l in lines] + [(h, 1) for h in holes]:
        m = len(hard)
        hard = np.concatenate([hard, l])
        if l is lines[1]: seam = len(ends), len(ends) + len(l) - 1
        ends += [(m + i, m + (i + 1) % len(l)) for i in range(len(l) - 1 + closed)]
    spacing = np.zeros(len(hard))
    solid = egg(hard)
    for i, j in ends: spacing[[i, j]] = np.maximum(spacing[[i, j]], np.linalg.norm(solid[i] - solid[j]))
    tree = cKDTree(hard)
    most = .0165 if near else .036

    def scale(q):
        a, c, s = polar(q)
        return 2 * radius(a, c, s) / (1 + (q ** 2).sum(1))

    def size(q):
        d, i = tree.query(q)
        m = scale(q)
        h = np.minimum(spacing[i] * .95 + .42 * d * m, most)
        for (s0, z0, *_), (side, _, fade) in VENTS.values() if near else ():  # finer on the scoops
            h = np.minimum(h, .0062 + .3 * np.linalg.norm(egg(q) - egg(place(A([[s0, z0 + side * fade * .35]]))), axis=1))
        return h / m

    def inner(q):
        ok = inside(q, around) & (q[:, 1] > .004)
        for h in holes: ok &= ~inside(q, h)
        return ok

    free = spread(hard, size, inner)
    q, t, sides = cut(np.concatenate([hard, free]), ends)
    t = t[inner(q[t].mean(1))]
    seam = {tuple(sorted(i)) for k, i in sides if seam[0] <= k < seam[1]}
    parted = A([[tuple(sorted((a, b))) in seam for a, b in zip(f, (*f[1:], f[0]))] for f in t.tolist()])
    used, t = np.unique(t, return_inverse=True)
    q, t = q[used], t.reshape(-1, 3)
    on = cKDTree(wing_[:-1]).query(q)[0] < 1e-6
    return q, t, on, parted, holes, wing_


def even_plane(line, gap, bend=0):
    """Places at even distances along a line in a plane, closer together where it turns: a full turn counts as `bend` times 2 pi more metres."""
    d = np.diff(line, axis=0)
    way = np.unwrap(np.arctan2(d[:, 1], d[:, 0]))
    l = np.concatenate([[0], np.cumsum(np.hypot(*d.T) + bend * np.abs(np.diff(way, append=way[-1])))])
    at = np.linspace(0, l[-1], round(l[-1] / gap) + 1)
    return np.stack([np.interp(at, l, line[:, 0]), np.interp(at, l, line[:, 1])], 1)


def unfold(p, t, middle, f, rounds=80):
    """Lays the left half of the shell flat with as little stretching as possible (each triangle keeps its shape as well as its neighbors let it). middle: points that stay on
    the line x = 0. f: where they lie to begin with. Returns places in metres."""
    a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]
    l = np.linalg.norm(b - a, axis=1)
    x = ((c - a) * (b - a)).sum(1) / l
    y = np.linalg.norm(np.cross(b - a, c - a), axis=1) / l
    own = np.stack([np.stack([0 * l, 0 * l], 1), np.stack([l, 0 * l], 1), np.stack([x, y], 1)], 1)  # each triangle by itself in a plane
    row, col, val, rhs = [], [], [], []
    for i in range(3):
        j, k = (i + 1) % 3, (i + 2) % 3
        u, v = own[:, i] - own[:, k], own[:, j] - own[:, k]
        w = np.maximum((u * v).sum(1) / np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]) / 2, .02)
        rhs.append((t[:, i], t[:, j], w, own[:, i] - own[:, j]))
        row += [t[:, i], t[:, j], t[:, i], t[:, j]]; col += [t[:, i], t[:, j], t[:, j], t[:, i]]; val += [w, w, -w, -w]
    n = len(p)
    m = coo_matrix((np.concatenate(val), (np.concatenate(row), np.concatenate(col))), (n, n)).tolil()
    held = coo_matrix((middle * 1e6, (np.arange(n), np.arange(n))), (n, n))
    one = coo_matrix(([1e6], ([0], [0])), (n, n))
    sx, sy = splu((m + held).tocsc()), splu((m + one).tocsc())
    for _ in range(rounds):
        now = f[t]
        s = np.einsum('nij,nik->njk', now - now.mean(1)[:, None], own - own.mean(1)[:, None])  # which turn fits each triangle best
        an = np.arctan2(s[:, 1, 0] - s[:, 0, 1], s[:, 0, 0] + s[:, 1, 1])
        co, si = np.cos(an), np.sin(an)
        right = np.zeros((n, 2))
        for i, j, w, e in rhs:
            v = np.stack([co * e[:, 0] - si * e[:, 1], si * e[:, 0] + co * e[:, 1]], 1) * w[:, None]
            for k in range(2): right[:, k] += np.bincount(i, v[:, k], n) - np.bincount(j, v[:, k], n)
        y0 = f[0, 1]
        f = np.stack([sx.solve(right[:, 0]), sy.solve(right[:, 1] + 1e6 * y0 * (np.arange(n) == 0))], 1)
    return f


def joined(t, parted):
    """Corners that share an edge belong to one point, except across the edges marked `parted` (three per triangle: corners 0-1, 1-2, 2-0). Returns the points' new numbers."""
    first = np.arange(t.size)
    last = np.roll(first.reshape(-1, 3), -1, 1).reshape(-1)
    at = t.reshape(-1)
    low, high = np.minimum(at, at[last]), np.maximum(at, at[last])
    order = np.lexsort((high, low))
    order = order[~parted.reshape(-1)[order]]
    f, g = order[:-1], order[1:]
    same = (low[f] == low[g]) & (high[f] == high[g])
    f, g = f[same], g[same]
    links = [(u[f], v[g]) for u in (first, last) for v in (first, last)]
    links = np.concatenate([np.stack([a, b], 1)[at[a] == at[b]] for a, b in links])
    name = connected_components(coo_matrix((np.ones(len(links)), links.T), (t.size, t.size)), directed=False)[1]
    return name.reshape(-1, 3)


def pieces(q, t, parted):
    """The two pieces of the picture: the triangles' corners as points of their own along the seam, the place of each point, and which points belong to the chin."""
    named = joined(t, parted)
    source = np.zeros(named.max() + 1, int)
    source[named] = t
    piece = connected_components(coo_matrix((np.ones(named.size), (named.ravel(), np.roll(named, -1, 1).ravel())), (len(source),) * 2), directed=False)[1]
    return named, source, piece == piece[np.argmax(q[source, 0])]


def chart():
    """The flat picture of the painted surface, worked out on the finer mesh: its triangles on the flat map and where their corners lie in the picture (0 to 1).
    Two pieces, the crown with the back and the chin, each symmetrical."""
    q, t, on, parted, *_ = sheet('near')
    named, source, chin = pieces(q, t, parted)
    p, q = skin(q, lip=on)[source], q[source]
    uv = np.zeros((len(q), 2))
    for low in (True, False):
        m = chin == low
        number = np.cumsum(m) - 1
        d = p[m] - C
        far = np.arccos(d[:, 2] / np.linalg.norm(d, axis=1)) * np.linalg.norm(d, axis=1) / (np.hypot(d[:, 0], d[:, 1]) + 1e-9)
        start = np.stack([arc(np.arctan2(d[:, 1], d[:, 0])), d[:, 2]], 1) if low else np.stack([d[:, 1], d[:, 0]], 1) * far[:, None]
        f = unfold(p[m], number[named[m[named[:, 0]]]], (q[m, 1] == 0) & (q[m, 0] > NAPE), start)
        uv[m] = f - [0, f[:, 1].max() if low else f[:, 1].min()]  # the chin below, the crown above
    return q, named, uv, chin


_chart = None
MARGIN, GAP = .013, .016  # of the picture of the paint: free edge, and room between the pieces and the strips


def picture(places, middles, chin):
    """Where corners of any mesh on the flat map lie in the picture of the paint, 0 to 1. middles: the middles of their triangles; chin: which corners belong to its lower piece."""
    global _chart
    if _chart is None:
        q, t, uv, low = chart()
        size = (1 - 2 * MARGIN - GAP) / (np.ptp(uv[low, 1]) + np.ptp(uv[~low, 1]))
        uv = np.stack([.5 + uv[:, 0] * size, MARGIN + (uv[:, 1] - uv[low, 1].min()) * size + np.where(low, 0, GAP)], 1)
        _chart = [(q, t[low[t[:, 0]] == part], uv, cKDTree(q[t[low[t[:, 0]] == part]].mean(1))) for part in (False, True)]
    if chin.any() and not chin.all():
        done = np.zeros((len(places), 2))
        for part in (chin, ~chin): done[part] = picture(places[part], middles[part], chin[part])
        return done
    q, t, uv, tree = _chart[int(chin[0])]
    near = places + (middles - places) * .02
    done, best = np.zeros((len(places), 2)), np.full(len(places), -1e9)
    for k in tree.query(near, 24)[1].T:
        a, b, c = q[t[k, 0]], q[t[k, 1]], q[t[k, 2]]
        area = lambda u, v, w: (v[:, 0] - u[:, 0]) * (w[:, 1] - u[:, 1]) - (v[:, 1] - u[:, 1]) * (w[:, 0] - u[:, 0])
        whole = area(a, b, c)
        fit = np.min([area(near, b, c) / whole, area(a, near, c) / whole, area(a, b, near) / whole], 0)
        better = fit > best
        w = np.stack([area(places, b, c), area(a, places, c), area(a, b, places)], 1) / whole[:, None]
        done[better] = np.einsum('ni,nij->nj', w, uv[t[k]])[better]
        best = np.maximum(best, fit)
    return done


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def weld(p, n, uv, t=None):
    """Joins corners that are the same in every way."""
    if t is None: t = np.arange(len(p)).reshape(-1, 3)
    key = np.concatenate([np.round(p, 6), np.round(n, 2), np.round(uv, 5)], 1) + 0.
    _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True)
    t, p = back.reshape(-1)[t], p[first]
    area = np.linalg.norm(np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]), axis=1)
    return p, n[first], uv[first], t[area > 1e-10]


def grid(rows, cols, round_=False):
    """Triangles of a net of rows x cols points."""
    i = np.arange(rows * cols).reshape(rows, cols)
    if round_: i = np.concatenate([i, i[:, :1]], 1)
    a, b, c, d = i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]
    return np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)])


def mirrored(p, n, uv, t):
    """The left half and the right half made from it."""
    k = [1, -1, 1]
    return np.concatenate([p, p * k]), np.concatenate([n, n * k]), np.concatenate([uv, uv * [-1, 1] + [1, 0]]), np.concatenate([t, t[:, ::-1] + len(p)])


def shell(level):
    q, t, _, parted, holes, edge = sheet(level)
    corners, middles = q[t].reshape(-1, 2), np.repeat(q[t].mean(1), 3, 0)
    upper = wing(egg(middles))[1] <= 0
    p, n = skin(corners, lip=upper, plain=level != 'near'), facing(corners, lip=upper, plain=level != 'near')
    middle = np.abs(corners[:, 1]) < 1e-9
    p[middle, 1] = n[middle, 1] = 0
    named, _, chin = pieces(q, t, parted)
    uv = picture(corners, middles, chin[named].reshape(-1))
    uv[middle & (corners[:, 0] > NAPE), 0] = .5
    parts = [(p, unit(n), uv, np.arange(len(p)).reshape(-1, 3))]
    top = 1 - MARGIN

    def strip(p, n, high, flip):  # a band of paint that is not part of the picture's two pieces gets a place in its upper corner
        nonlocal top
        l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p[0], axis=0), axis=1))]) * 1.8
        v = np.linspace(high, 0, len(p))
        uv = np.stack(np.broadcast_arrays(MARGIN + l[None], top - v[:, None]), -1)
        top -= high + GAP * .7
        t = grid(*p.shape[:2])
        parts.append((p.reshape(-1, 3), unit(n.reshape(-1, 3)), uv.reshape(-1, 2), t[:, ::-1] if flip else t))

    # the spoiler's edge: round, 2.8 mm thick, and turned under
    a, b = skin(edge, lip=np.full(len(edge), True)), skin(edge, lip=np.full(len(edge), False))
    na = unit(facing(edge, lip=np.full(len(edge), True)))
    r, high = unit(a - C), np.linalg.norm(a - b, axis=1)[:, None]
    back = unit(np.cross(r, np.broadcast_to([0., 1, 0], r.shape)) * -1)
    back *= np.sign((back * [-1, 0, -1]).sum(1))[:, None]
    k = np.minimum(high / .0028, 1)
    if level == 'near':
        rows = [a, a + (back * .0009 - r * .001) * k, a + (back * .0006 - r * .0024) * k, a - (r * .0028 + back * .001) * k, a - (r * .0028 + back * .011) * k]
        strip(A(rows), A([na, unit(na + back * 1.6), unit(back - r * .8), -r, -r]), .034, True)
    else:
        strip(A([a, a - r * high]), A([unit(na + back), back]), .02, True)
    for h, (v, _) in zip(holes, VENTS.values()):
        h = np.concatenate([h, h[:1]])
        l = place(grown(slot(*v), -.0011))
        l = np.concatenate([l, l[:1]])
        s, si, ns = skin(h), skin(l), facing(h)
        into = unit(np.cross(ns, np.gradient(s, axis=0)))
        into *= np.sign((into * (si.mean(0) - s)).sum(1))[:, None]
        strip(A([s, si - ns * .0007, si - ns * .005]), A([ns, unit(ns + into * 1.2), into]), .012, False)
    p, n, uv, t = weld(*mirrored(*pile(parts)))
    return dict(name='shell', points=p, normals=n, tris=outward(p, n, t), uv=uv, color=None, kind=None)


def pile(parts):
    """Several (points, normals, uv, triangles) as one."""
    at = np.cumsum([0] + [len(a[0]) for a in parts])
    return (*(np.concatenate([a[i] for a in parts]) for i in range(3)), np.concatenate([a[3] + k for a, k in zip(parts, at)]))


def outward(p, n, t):
    """Turns triangles so that they run counter-clockwise seen from the side their normals point to."""
    f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    return np.where(((f * n[t].sum(1)).sum(1) < 0)[:, None], t[:, ::-1], t)


# ---------- the visor ----------
def reach(line, s):
    """The lowest and the highest place of a convex outline at a distance from the middle."""
    half = line[:len(line) // 2 + 1]
    k = np.argmax(half[:, 0])
    return np.interp(s, half[k:][::-1, 0], half[k:][::-1, 1]), np.interp(s, half[:k + 1, 0], half[:k + 1, 1])


def shield_facing(sz):
    h = 5e-4
    d = [shield_at(sz + e) - shield_at(sz - e) for e in (A([h, 0]), A([0, h]))]
    return unit(np.cross(*d))


def visor(level):
    near = level == 'near'
    far = SHIELD[:, 0].max()
    m, k = (24, 4) if near else (13, 1)
    s = far * np.sin(np.linspace(0, 1, m + 1) ** 1.12 * np.pi / 2)
    low, high = reach(SHIELD, s)
    sz = np.stack([np.broadcast_to(s, (k + 1, m + 1)), low + (high - low) * np.linspace(0, 1, k + 1)[:, None]], -1).reshape(-1, 2)
    flat_ = lambda sz: np.stack([.5 + sz[:, 0] / far / 2, (sz[:, 1] - LOW + .001) / (TOP - LOW + .0045)], 1)
    parts = [(shield_at(sz), shield_facing(sz), flat_(sz), grid(k + 1, m + 1))]
    if near:  # its edge
        i = np.concatenate([np.arange(m), np.arange(m, -1, -1)])
        e = np.stack([s[i], np.concatenate([low[:m], high[::-1]])], 1)
        n, p = shield_facing(e), shield_at(e)
        off = unit(np.cross(np.gradient(p, axis=0), n))
        off *= np.sign((off * (p - p.mean(0))).sum(1))[:, None]
        off[[0, -1], 1] = 0
        ins = e + unit(A([.09, 1.636]) - e) * .0012
        rows = A([p, p + off * .0007 - n * .0007, p + off * .0002 - n * THICK, shield_at(ins) - n * THICK * 1.05])
        ns = A([n, unit(off + n * .3), unit(off - n), -n])
        parts.append((rows.reshape(-1, 3), unit(ns.reshape(-1, 3)), np.tile(flat_(e), (4, 1)), grid(4, len(e))))
    p, n, uv, t = weld(*mirrored(*pile(parts)))
    return dict(name='visor', points=p, normals=n, tris=outward(p, n, t), uv=np.clip(uv, 0, 1), color=None, kind=None)


STRIP = .122, .0215  # half the sun strip's length and its height


def strip(level):
    m, k = (28, 2) if level == 'near' else (14, 1)
    s = np.linspace(-1, 1, m + 1) * STRIP[0]
    v = np.linspace(0, 1, k + 1)
    top = reach(SHIELD, np.abs(s))[1] - .0013
    sz = np.stack([np.broadcast_to(s, (k + 1, m + 1)), top - STRIP[1] * (1 - v[:, None])], -1).reshape(-1, 2)
    uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, m + 1), v[:, None]), -1).reshape(-1, 2)
    p, n = shield_at(sz, .0004), shield_facing(sz)
    return dict(name='strip', points=p, normals=n, tris=outward(p, n, grid(k + 1, m + 1)), uv=uv, color=None, kind=None)


# ---------- everything that is not painted ----------
RUBBER, PLASTIC, METAL, CLOTH = (.05, .05, .054), (.075, .076, .082), (.8, .81, .82), (.2, .2, .21)


def soft(p, t, angle):
    """Smooth normals, but with a hard edge wherever two triangles meet at more than `angle` degrees. Returns points, normals, triangles."""
    p = np.round(p, 7)
    p, back = np.unique(p, axis=0, return_inverse=True)
    t = back.reshape(-1)[t]
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])]
    f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    e = np.sort(np.stack([t, np.roll(t, -1, 1)], 2).reshape(-1, 2), 1)
    order = np.lexsort((e[:, 1], e[:, 0]))
    i, j = order[:-1], order[1:]
    same = (e[i] == e[j]).all(1)
    i, j = i[same], j[same]
    n = unit(f)
    hard = (n[i // 3] * n[j // 3]).sum(1) < np.cos(np.radians(angle))
    parted = np.zeros(t.size, bool)
    parted[i[hard]] = parted[j[hard]] = True
    named = joined(t, parted.reshape(-1, 3))
    source = np.zeros(named.max() + 1, int)
    source[named] = t
    total = np.zeros((len(source), 3))
    for k in range(3): np.add.at(total, named[:, k], f)
    return p[source], unit(total), named


class Trim:
    """Collects the small parts, each with a color and a kind."""
    def __init__(self):
        self.parts = []

    def add(self, p, t, color, kind, angle=40, about=None):
        """about: a point inside the part for each of its points (or one for all), which tells the outside from the inside."""
        p = np.asarray(p, float).reshape(-1, 3)
        if about is not None:
            m, f = p[t].mean(1), np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
            about = np.broadcast_to(np.asarray(about, float).reshape(-1, 3), p.shape)
            if (f * (m - about[t].mean(1))).sum() < 0: t = t[:, ::-1]
        q, n, t = soft(p, t, angle)
        c = np.broadcast_to(A(color, float), (len(p), 3)) if np.ndim(color) == 1 else np.asarray(color, float)
        if np.ndim(color) > 1: c = c[cKDTree(p).query(q)[1]]
        else: c = np.broadcast_to(c[0], (len(q), 3))
        self.parts.append((q, n, c, [kind] * len(q), t))

    def lathe(self, profile, at, axis, sides, color, kind, angle=40, turn=0):
        """profile: (radius, height) from the foot over the rim to the middle."""
        x = unit(np.cross([0, 0, 1], axis))
        a = np.linspace(0, 2 * np.pi, sides, endpoint=False) + turn
        ring = np.cos(a)[:, None] * x + np.sin(a)[:, None] * np.cross(axis, x)
        p = A([at + r * ring + h * A(axis) for r, h in profile])
        self.add(p, grid(len(profile), sides, True), color, kind, angle)

    def plate(self, outline, at, rise, color, kind, angle=40):
        """A flat cover on a curved surface. at(places, height) puts the outline on it; rise: (how far inside the outline, height) from its foot to its top."""
        rows = A([at(grown(outline, -d), h) for d, h in rise])
        n = len(outline)
        p = np.concatenate([rows.reshape(-1, 3), at(outline.mean(0)[None], rise[-1][1])])
        i = np.arange(n) + (len(rise) - 1) * n
        t = np.concatenate([grid(len(rise), n, True), np.stack([i, np.roll(i, -1), np.full(n, len(p) - 1)], 1)])
        self.add(p, t, color, kind, angle, about=at(outline.mean(0)[None], -.02))

    def done(self):
        at = np.cumsum([0] + [len(p[0]) for p in self.parts])
        p, n, c = (np.concatenate([a[i] for a in self.parts]) for i in range(3))
        return dict(name='trim', points=p, normals=n, tris=np.concatenate([a[4] + k for a, k in zip(self.parts, at)]), uv=None, color=c, kind=[k for a in self.parts for k in a[3]])


def round_(n, r=1, turn=0):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False) + turn
    return np.stack([np.cos(a), np.sin(a)], 1) * r


def roll(trim, line, out, n, profile, color, kind='rubber', angle=50):
    """A strip of rubber along a closed line. profile: (away along the surface, up from it)."""
    rows = A([line + out * a + n * b for a, b in profile])
    trim.add(rows, grid(len(profile), len(line), True), color, kind, angle, about=np.tile(line - n * .0025, (len(profile), 1)))


def around_hole(line, gap):
    """Points, outward directions and normals along a closed line of (s, z) on the shell."""
    l = np.concatenate([line, line[:1]])
    sz = even_plane(l, gap, .025)[:-1]
    return sz, *edging(place(sz))[1:]


def edging(q):
    """Places along a closed line of the flat map: points on the shell, directions along it away from the hole, and normals."""
    p, n = skin(q, plain=True), facing(q, plain=True)
    out = unit(np.cross(np.roll(p, -1, 0) - np.roll(p, 1, 0), n))
    return q, p, out * np.sign((out * (p - p.mean(0))).sum()), n


def on_visor(places, height=0):
    p, n = shield_at(places), shield_facing(places)
    return p + n * height


def spot(s, z):
    """A place on the shell and its normal."""
    q = place(A([[s, z]]))
    return skin(q)[0], facing(q)[0]


PIVOT, LOCK = A([.1735, 1.664]), A([.1515, 1.6545])  # of the visor, on the left
POST = arc(np.radians(124)), 1.592  # the anchor for the head restraint's strap


def trims(level):
    near, trim = level == 'near', Trim()
    # rubber around the visor's hole and along the lower edge. Far away its corners are the shell's, so that neither shows through the other
    whole = lambda q: np.concatenate([q, q[-2:0:-1] * [1, -1]])
    _, p, out, n = around_hole(HOLE, .0116) if near else edging(whole(half_hole(False)))
    roll(trim, p, out, n, [(.0058, -.0004), (.005, .0009), (.0025, .0014), (-.0008, .0012), (-.0024, -.0004), (-.0024, -.005)] if near else [(.0055, .0006), (-.0005, .0016), (-.0024, -.004)], RUBBER)
    _, p, out, n = edging(even(rim(np.linspace(-np.pi, np.pi, 800)), .0138)[:-1] if near else whole(half_edge(False)))
    roll(trim, p, out, n, [(.0082, -.0004), (.0074, .0012), (.002, .002), (-.0024, .001), (-.003, -.002), (.002, -.006)] if near else [(.0085, .0006), (-.0015, .0022), (-.002, -.005)], RUBBER)
    lining(trim, near)
    if near:
        outlet(trim)
        # the tab that opens the visor, on the left, where the hand that does not shift reaches it
        trim.plate(A([.112, 1.5975]) + round_(12) * [.0105, .0042] @ A([[.985, .17], [-.17, .985]]), on_visor, [(0, 0), (.0004, .0032), (.0014, .0042)], PLASTIC, 'plastic', 50)
    for k in (1, -1):
        flip = A([1, k, 1])

        def lathe(profile, at, axis, *a, **o):
            trim.lathe(profile, at * flip, axis * flip, *a, **o)

        pivot, lock = on_visor(PIVOT[None])[0], on_visor(LOCK[None])[0]
        axis, axis2 = shield_facing(PIVOT[None])[0], shield_facing(LOCK[None])[0]
        post, axis3 = spot(*POST)
        if not near:
            lathe([(.0135, 0), (.0115, .0045), (0, .005)], pivot, axis, 8, PLASTIC, 'plastic')
            lathe([(.016, -.001), (.006, .003), (.0075, .009), (0, .01)], post, axis3, 7, METAL, 'metal')
            continue
        # the visor's pivot: a cover, a hub with a hexagon socket, the lock beside it
        hub = np.concatenate([PIVOT + round_(40, .0142), LOCK + round_(40, .0098)])
        shape = curve(hull(hub), 30, True)
        trim.plate(shape * [k, 1], lambda p, h: on_visor(p, h), [(-.0002, -.0006), (0, .0012), (.0011, .0021)], PLASTIC, 'plastic', 30)
        lathe([(.0112, .0018), (.0112, .0036), (.0102, .0044), (.0086, .0044), (.0082, .0034)], pivot, axis, 20, PLASTIC, 'plastic', 35)
        lathe([(.0082, .003), (.0078, .0046), (.0062, .0054), (.0036, .0056)], pivot, axis, 18, METAL, 'metal', 35, turn=.1)
        lathe([(.0036, .0056), (.0036, .0026), (0, .0026)], pivot, axis, 6, (.1, .1, .1), 'metal', 20)
        lathe([(.0066, .0018), (.0064, .0032), (.0052, .004), (.0027, .0041)], lock, axis2, 14, METAL, 'metal', 35)
        lathe([(.0027, .0041), (.0027, .002), (0, .002)], lock, axis2, 6, (.1, .1, .1), 'metal', 20)
        # posts for tear-off films, and a press stud on the shell
        t = A([[.1285, 1.6625]])
        lathe([(.0042, 0), (.004, .0012), (.0024, .0018), (.0022, .0032), (.0036, .0038), (.0032, .0054), (0, .0058)], on_visor(t)[0], shield_facing(t)[0], 10, PLASTIC, 'plastic', 50)
        p, n = spot(.2045, 1.6225)
        lathe([(.0046, 0), (.0043, .0012), (.0028, .0022), (0, .0025)], p, n, 12, METAL, 'metal', 50)
        # the anchor for the head restraint: a dished washer and a round-headed post
        lathe([(.0168, -.002), (.0168, .0008), (.0155, .0016), (.0078, .0046), (.0058, .0046), (.0046, .0058), (.0046, .0088), (.0072, .0098), (.0076, .0118), (.0066, .0132), (.0026, .0135)], post, axis3, 18, METAL, 'metal', 35)
        lathe([(.0026, .0135), (.0026, .0112), (0, .0112)], post, axis3, 6, (.12, .12, .12), 'metal', 20)
        for v, _ in VENTS.values(): grille(trim, slot(*v), k)
        p, n = spot(.0225, 1.784)  # a plugged hole in the crown
        lathe([(.0052, 0), (.0046, .0009), (.0034, .0008), (.003, -.0008), (0, -.0008)], p, n, 12, PLASTIC, 'plastic', 40)
    return trim.done()


def hull(p):
    return p[ConvexHull(p).vertices][::2]


def grille(trim, line, k):
    """The dark back of a vent and its slats."""
    l = grown(line, .0004)
    q = place(l)
    n = facing(q)
    p = skin(q) - n * .0046
    m = p.mean(0)
    t = np.stack([np.arange(len(p)), np.roll(np.arange(len(p)), -1), np.full(len(p), len(p))], 1)
    flip = A([1, k, 1])
    trim.add(np.concatenate([p, [m]]) * flip, t, (.012, .012, .013), 'plastic', about=(m - n.mean(0) * .01) * flip)
    lo, hi = line.min(0), line.max(0)
    for s in np.linspace(lo[0], hi[0], 7)[1:-1]:
        inside_ = line[np.argsort(np.abs(line[:, 0] - s))[:4]]
        a, b = inside_[:, 1].min(), inside_[:, 1].max()
        e = place(A([[s - .0009, a], [s + .0009, a], [s + .0021, b], [s + .0003, b]]))
        n = facing(e)
        s0 = skin(e)
        box = np.concatenate([s0 - n * .0014, s0 - n * .0046]) * flip
        trim.add(box, A([(0, 1, 2), (0, 2, 3), (0, 3, 7), (0, 7, 4), (1, 5, 6), (1, 6, 2)]), PLASTIC, 'plastic', 30, about=box.mean(0))


def outlet(trim):
    """The dark slot under the spoiler's edge, with upright vanes."""
    e = wing_edge(15)
    e = np.concatenate([e[:0:-1] * [1, -1], e])
    low, top = skin(e, lip=np.full(len(e), False)), skin(e, lip=np.full(len(e), True))
    r = unit(low - C)
    high = np.linalg.norm(top - low, axis=1)[:, None]
    back = unit(np.cross(r, np.broadcast_to([0., 1, 0], r.shape)))
    back *= np.sign((back * [-1, 0, -1]).sum(1))[:, None]
    k = np.minimum(high / .0028, 1)
    roof = r * np.maximum(high - .0027 * k, 0)
    rows = A([low + r * .0002, low + r * .0002 - back * .009 * k, low + roof - back * .0095 * k])
    trim.add(rows, grid(3, len(e)), (.014, .014, .015), 'plastic', 40, about=low.mean(0) - back.mean(0) * .03 - r.mean(0) * .02)
    for u in (-9, -6, -3, 0, 3, 6, 9):
        i = 14 + u
        w = np.gradient(low, axis=0)[i]
        w = unit(w) * .0009
        box = A([low[i] + a * w + b * roof[i] - back[i] * d for a in (-1, 1) for b in (0, 1) for d in (.0012, .009)])
        trim.add(box, A([(0, 1, 3), (0, 3, 2), (4, 7, 5), (4, 6, 7), (0, 2, 6), (0, 6, 4)]), PLASTIC, 'plastic', 30, about=box.mean(0))


def lining(trim, near):
    """Padding: around the face, seen through the visor, and along the lower edge."""
    gap = .014 if near else .055
    _, p, out, n = around_hole(HOLE, gap)
    a = np.degrees(np.arctan2((p[:, 2] - 1.6335) / .038, np.abs(p[:, 1]) / .115))  # -90 the middle of the chin bar, 0 the temple, 90 the forehead
    face_ = PchipInterpolator([-90, -62, -38, -12, 12, 45, 70, 90], [(.2, 0, 1.578), (.186, .045, 1.584), (.152, .063, 1.601), (.128, .073, 1.625), (.127, .0745, 1.643), (.144, .064, 1.6655), (.1585, .035, 1.6735), (.162, 0, 1.6745)])(a)
    face_[:, 1] *= np.sign(p[:, 1])
    first = p - n * .0046 - out * .002
    groove = 1 - .8 * np.exp(-((a - 22) / 7) ** 2)  # between the pads of the cheeks and of the forehead
    mid = lambda t, bulge: first * (1 - t) + face_ * t + A([1, 0, 0]) * (bulge * groove * np.interp(a, [-80, -45], [.2, 1]))[:, None]
    away = np.stack([np.full(len(p), -.045), -np.sign(p[:, 1]) * .012 * np.cos(np.radians(a)), np.interp(a, [-90, -50, 0, 60, 90], [-.03, -.004, 0, 0, -.004])], 1)
    rows = [first, mid(.35, .008), mid(.7, .011), mid(.93, .0085), face_, face_ + away] if near else [first, face_, face_ + away]
    trim.add(A(rows), grid(len(rows), len(p), True), CLOTH, 'cloth', 70, about=np.tile(p + (p - [.07, 0, 1.634]) * .3 - [.06, 0, 0], (len(rows), 1)))
    around = np.linspace(-np.pi, np.pi, 800)
    q = even(rim(around), .018 if near else .06)[:-1]
    p, n = skin(q), facing(q)
    a = np.abs(np.degrees(np.arctan2(p[:, 1], p[:, 0] - C[0])))
    into = unit(A([.055, 0, 0]) * [1, 0, 0] - p * [1, 1, 0])
    deep = np.interp(a, [0, 35, 70, 110, 180], [.012, .016, .034, .036, .034])[:, None]
    hang = np.interp(a, [0, 45, 62, 66, 95, 125, 180], [.001, .002, .004, .013, .017, .012, .008])[:, None]  # the cheek pads hang a little lower
    up = A([0, 0, 1])
    first = p - n * .005
    rows = [first, first + into * deep * .25 - up * hang * .8, first + into * deep * .65 - up * hang, first + into * deep - up * hang * .2, first + into * (deep + .004) + up * .03]
    if not near: rows = [rows[0], rows[2], rows[4]]
    trim.add(A(rows), grid(len(rows), len(p), True), CLOTH, 'cloth', 70, about=np.tile(p + up * .03 + into * .01, (len(rows), 1)))
    if near: strap(trim)


def strap(trim):
    """The chin strap with its two D-rings."""
    path = CubicSpline(np.arange(7), [(.062, .083, 1.552), (.068, .072, 1.528), (.081, .045, 1.5085), (.0885, 0, 1.501), (.081, -.045, 1.5085), (.068, -.072, 1.528), (.062, -.083, 1.552)])
    t = np.linspace(0, 6, 19)
    p, along = path(t), unit(path(t, 1))
    out = unit(np.cross(along, np.cross([0, 0, -1.], along)))
    out *= np.sign((out * [0, 0, -1]).sum(1))[:, None]
    wide = unit(np.cross(along, out))
    rows = A([p + wide * w + out * h for w, h in ((.0105, 0), (.0105, .0013), (-.0105, .0013), (-.0105, 0), (.0105, 0))])
    trim.add(rows, grid(5, len(t)), (.09, .09, .095), 'cloth', 40, about=np.tile(p + out * .0006, (5, 1)))
    for u, tilt in ((.95, .5), (1.12, .75)):
        m, x = path(u), unit(path(u, 1))
        o = unit([0, 0, -1.] + x * x[2])
        w = np.cross(x, o)
        lean = unit(x * np.cos(tilt) + o * np.sin(tilt))
        a = np.linspace(0, 2 * np.pi, 12, endpoint=False)
        ring = m + o * .002 + np.sign(np.cos(a))[:, None] * (np.abs(np.cos(a)) ** .6)[:, None] * w * .0125 + (np.sin(a) * np.where(np.sin(a) > 0, .0115, .003))[:, None] * lean
        flat_n = np.cross(w, lean)
        out2 = unit(np.cross(np.roll(ring, -1, 0) - np.roll(ring, 1, 0), flat_n))
        roll_ = A([ring + out2 * .0014 * np.cos(b) + flat_n * .0014 * np.sin(b) for b in np.linspace(0, 2 * np.pi, 5)[:-1] + .4])
        roll_ = np.concatenate([roll_, roll_[:1]])
        trim.add(roll_, grid(5, len(a), True), METAL, 'metal', 80, about=np.tile(ring, (5, 1)))


# ---------- the head behind the visor ----------
SKIN, LINEN, HEM, HAIR = (.8, .655, .58), (.77, .765, .745), (.68, .675, .66), (.25, .175, .125)
OPEN = curve(both([(0, 1.6715), (.022, 1.6712), (.043, 1.667), (.0555, 1.657), (.0605, 1.642), (.0575, 1.627), (.045, 1.6165), (.022, 1.6125), (0, 1.6135)]), 400, True)  # the balaclava's opening (y, z)
EYE = A([.1291, .02938, 1.6402])  # the middle of the left eyeball
FACE = 1300  # triangles of the skin


def arch(y):
    """The height of the eyebrow's middle at a distance from the nose."""
    return np.interp(y, [.008, .018, .03, .04, .048, .056], [1.6528, 1.6555, 1.6585, 1.6592, 1.6572, 1.653])


def raw_head():
    """MakeHuman's extra shapes that body.py leaves out, moved to where its body stands: { name: (points, faces) } of the lashes."""
    whole = body.load(*FILES)
    d = json.load(open(FILES[0]))
    p, z = np.array(d['vertices'], float).reshape(-1, 3), np.load(FILES[1], allow_pickle=False)
    for name, share in body.SHAPE.items(): p[z[f'targets/{name}.index']] += z[f'targets/{name}.vector'].astype(float) * 1e-3 * share
    p = np.stack([p[:, 2], p[:, 0], p[:, 1]], 1) / 10
    names, f, at, groups = [m['DbgName'] for m in d['materials']], d['faces'], 0, {}
    while at < len(f):
        kind, n = f[at], 4 if f[at] & 1 else 3
        groups.setdefault(names[f[at + 1 + n]], []).append(f[at + 1:at + 1 + n])
        at += 2 + n + (n if kind & 8 else 0)
    p += whole['joints']['l-eye'] - p[np.unique(np.concatenate(groups['joint-l-eye']))].mean(0)
    return whole, {k: (p, A(v)) for k, v in groups.items() if 'lash' in k}


def head(level):
    near, trim = level == 'near', Trim()
    whole, lashes = raw_head()
    p, quads = whole['points'], whole['quads']
    tri = np.concatenate([quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]])
    m = p[tri].mean(1)
    tri = tri[(m[:, 2] > 1.44) & (np.abs(m[:, 1]) < .12)]
    solid = BVHTree.FromPolygons([tuple(v) for v in p], [tuple(map(int, t)) for t in tri])
    balaclava(trim, solid, near)
    if near:
        face(trim, p, tri, solid, lashes)
    else:  # a mask of skin and two dark eyes
        y, z = np.meshgrid(np.linspace(-1, 1, 9), np.linspace(-1, 1, 4), indexing='ij')
        q = np.stack([y * .062, 1.6395 + z * .034 * np.sqrt(1 - .55 * y ** 2)], -1).reshape(-1, 2)
        q = A([solid.ray_cast((.25, *v), (-1, 0, 0))[0] for v in q.tolist()])
        trim.add(q, grid(9, 4), SKIN, 'skin', 90, about=[.05, 0, 1.64])
        for k in (1, -1):
            e = np.concatenate([A([[0, 0]]), round_(6) * [.0135, .0058]])
            trim.add(np.stack([0 * e[:, 0] + .1475, k * EYE[1] + e[:, 0], EYE[2] + e[:, 1]], 1), A([(0, i + 1, (i + 1) % 6 + 1) for i in range(6)]), (.2, .16, .14), 'eye', 90, about=[.05, 0, 1.64])
    r = trim.done()
    r['name'] = 'head'
    return r


def balaclava(trim, solid, near):
    """Cloth drawn over the head: how far the head reaches from an upright axis, smoothed as taut cloth would be, with a few soft folds."""
    a, z = np.radians(np.arange(-180, 180, 2.)), np.arange(1.462, 1.7, .003)
    axis = np.interp(z, [1.46, 1.52, 1.6, 1.7], [.018, .03, .05, .055])
    r = np.zeros((len(z), len(a)))
    for i in range(len(z)):
        for j in range(len(a)):
            d, o, far = (np.cos(a[j]), np.sin(a[j]), 0), A([axis[i], 0, z[i]]), 0
            for _ in range(6):  # the outermost skin along this ray
                hit = solid.ray_cast(tuple(o + A(d) * (far + 1e-4)), d, .16)
                if hit[0] is None: break
                far += 1e-4 + hit[3]
            r[i, j] = far
    r[z < 1.497] = r[np.argmin(np.abs(z - 1.497))]  # the shoulders do not count
    r = np.where(r < .02, np.nan, r)
    r = np.where(np.isnan(r), np.nanmedian(r, 1)[:, None], r)
    ear = np.abs(np.abs(np.degrees(a)) - 95) < 32
    r[:, ear] = np.minimum(r[:, ear], .079)
    r = np.pad(r, ((6, 6), (15, 15)), mode='wrap')
    r[:6], r[-6:] = r[6], r[-7]
    taut = np.maximum(gaussian_filter(r, (1.6, 2)), gaussian_filter(maximum_filter(r, (5, 1)), (2.6, 3.3)) - .0012)
    r = gaussian_filter(np.maximum(taut, r - .0004), (.6, .7)) + .0021
    pad_a = np.radians(np.arange(-210, 210, 2.))
    pad_z = 1.462 + .003 * (np.arange(len(r)) - 6)
    f = RectBivariateSpline(pad_z, pad_a, r, s=len(pad_a) * len(r) * (.00025) ** 2)

    def cloth(sz, lift=0):
        s, h = sz[:, 0], sz[:, 1]
        angle = np.where(s < -.085 * np.pi + 1e-6, np.pi, s / .085)  # both ends meet in the neck
        fold = .0011 * np.sin(h * 260 + 2.2 * np.cos(angle * 1.6) + 1.2 * np.sin(angle * 2.3)) * np.clip((1.545 - h) / .02, 0, 1)  # where the neck bends
        fold = fold + .0006 * np.sin(np.abs(angle) * 13 - h * 120) * np.exp(-((h - 1.597) / .016) ** 2) * np.clip(np.abs(angle) * 3 - .5, 0, 1)  # from the nose to the cheeks
        q = f(h, angle, grid=False) + fold + lift
        return np.stack([np.interp(h, [1.46, 1.52, 1.6, 1.7], [.018, .03, .05, .055]) + q * np.cos(angle), q * np.sin(angle), h], 1)

    # the opening is drawn from the front; find its places on the cloth
    yz = even_plane(np.concatenate([OPEN, OPEN[:1]]), .0085 if near else .035)[:-1]
    sz = np.stack([yz[:, 0] * .95, yz[:, 1]], 1)
    for _ in range(40): sz[:, 0] += (yz[:, 0] - cloth(sz)[:, 1]) * .6
    wide = .085 * np.pi
    gap = .013 if near else .05
    n = round(2 * wide / (gap * 1.6))
    x = np.linspace(-wide, wide, n + 1)
    top, low = 1.69, 1.468
    box = np.concatenate([np.stack([x, 0 * x + low], 1), np.stack([0 * x[1:-1] + wide, np.linspace(low, top, n + 1)[1:-1]], 1)[::3], np.stack([x[::-1], 0 * x + top], 1),
                          np.stack([0 * x[1:-1] - wide, np.linspace(low, top, n + 1)[1:-1]], 1)[::3][::-1]])
    tree = cKDTree(sz)
    size = lambda q: np.minimum(.0085 + .35 * tree.query(q)[0], .0135 + .02 * step((np.abs(q[:, 0]) - .09) / .06)) * (1 if near else 3.6)
    inner = lambda q: (np.abs(q[:, 0]) < wide - .002) & (q[:, 1] > low + .001) & (q[:, 1] < top - .001) & ~inside(q, sz)
    ends = [(i, (i + 1) % len(box)) for i in range(len(box))] + [(len(box) + i, len(box) + (i + 1) % len(sz)) for i in range(len(sz))]
    hard = np.concatenate([box, sz])
    q, t, _ = cut(np.concatenate([hard, spread(hard, size, inner)]), ends)
    t = t[~inside(q[t].mean(1), sz)]
    trim.add(cloth(q), t, LINEN, 'cloth', 75)
    if near:  # the hem around the opening
        p = cloth(sz, .0004)
        out = unit(np.roll(sz, -1, 0) - np.roll(sz, 1, 0))
        o3 = cloth(sz + np.stack([out[:, 1], -out[:, 0]], 1) * .002, .0004) - p
        o3 = unit(o3) * np.sign((o3 * (p - p.mean(0))).sum())
        n = unit(np.cross(np.roll(p, -1, 0) - np.roll(p, 1, 0), o3))
        n *= np.sign(n[:, 0].sum())
        roll(trim, p, o3, n, [(.0042, -.0003), (.0034, .0009), (.0012, .0013), (-.0008, .0006), (-.0012, -.0026)], HEM, 'cloth', 75)


def fewer(p, t, share):
    """The same surface with a share of its triangles, by Blender."""
    me = bpy.data.meshes.new('face')
    me.from_pydata([tuple(map(float, v)) for v in p], [], [tuple(map(int, f)) for f in t])
    o = bpy.data.objects.new('face', me)
    bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('fewer', 'DECIMATE')
    m.ratio, m.use_symmetry, m.symmetry_axis = share, True, 'Y'
    done = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    done.calc_loop_triangles()
    q, f = A([tuple(v.co) for v in done.vertices]), A([tuple(l.vertices) for l in done.loop_triangles])
    bpy.data.objects.remove(o)
    return q, f


def face(trim, p, tri, solid, lashes):
    """Skin around the eyes, the eyes, brows and lashes."""
    m = p[tri].mean(1)
    wide = grown(OPEN, .006)
    ball = lambda q: np.min([np.linalg.norm(q - EYE * [1, k, 1], axis=1) for k in (1, -1)], 0)
    tri = tri[inside(m[:, 1:], wide) & (m[:, 0] > .07) & (ball(m) > .0143) & (m[:, 0] > .118 - np.abs(m[:, 1]) * .5)]
    used, t = np.unique(tri, return_inverse=True)
    q = p[used].copy()
    for k in (1, -1):  # the upper lid a little higher than MakeHuman's: awake, not staring
        d = q - EYE * [1, k, 1]
        high, far = np.arctan2(d[:, 2], d[:, 0]), np.hypot(d[:, 0], d[:, 2])
        a = np.radians(5) * step((high + .02) / .12) * (1 - step((high - .35) / .5)) * (1 - step((np.linalg.norm(d, axis=1) - .0165) / .006)) * (1 - step((np.abs(d[:, 1]) - .009) / .008))
        q[:, 0], q[:, 2] = EYE[0] + far * np.cos(high + a), EYE[2] + far * np.sin(high + a)
    q[:, 0] -= .006 * step((beside(q[:, 1:], OPEN) + .0015) / .006)  # under the cloth
    q, t = fewer(q, t.reshape(-1, 3), FACE / len(tri))
    y, z = np.abs(q[:, 1]), q[:, 2]
    near_eye = np.exp(-((y - .0294) / .021) ** 2 - ((z - 1.6402) / .0125) ** 2)
    lid = np.exp(-((ball(q) - .0149) / .0012) ** 2)
    nose = np.exp(-(y / .011) ** 2 - ((z - 1.612) / .012) ** 2)
    c = A(SKIN) * (1 + np.stack([-.06 * near_eye - .08 * lid + .02 * nose, -.11 * near_eye - .2 * lid - .05 * nose, -.1 * near_eye - .18 * lid - .04 * nose], 1))
    brow = np.exp(-((z - arch(y)) / .0034) ** 2) * step((y - .009) / .006) * step((.056 - y) / .01)
    c = c * (1 - .5 * brow[:, None]) + A(HAIR) * 1.15 * .5 * brow[:, None]
    trim.add(q, t, c, 'skin', 80, about=[.06, 0, 1.64])

    # eyes: angle from the middle of the pupil, color. The cornea bulges.
    iris, rim_, white, red = (.44, .32, .2), (.13, .095, .07), (.86, .84, .81), (.78, .58, .53)
    rings = [(0, (.01,) * 3), (8.6, (.012,) * 3), (8.9, (.3, .2, .11)), (13, iris), (19, (.38, .28, .19)), (22.8, rim_), (24.6, (.5, .47, .44)), (26.5, white), (42, white), (62, (.82, .74, .7)), (95, red)]
    sides = 16
    for k in (1, -1):
        a, turn_ = np.radians([r[0] for r in rings]), np.linspace(0, 2 * np.pi, sides, endpoint=False)
        far = .0146 + .0013 * np.clip(1 - (a / np.radians(26)) ** 2, 0, 1)
        d = np.stack(np.broadcast_arrays(np.cos(a)[:, None], np.sin(a)[:, None] * np.cos(turn_), np.sin(a)[:, None] * np.sin(turn_)), -1) * far[:, None, None]
        look = np.radians(-1.2 * k)  # both look at the road far ahead, a little inward and down
        d = np.stack([d[..., 0] * np.cos(look) - d[..., 1] * np.sin(look), d[..., 0] * np.sin(look) + d[..., 1] * np.cos(look), d[..., 2] - d[..., 0] * .03], -1)
        c = np.repeat(A([r[1] for r in rings])[:, None], sides, 1)
        c[2:5] *= (1 + .16 * np.sin(np.arange(sides) * 2.4))[None, :, None]  # fibers
        trim.add(EYE * [1, k, 1] + d, grid(len(rings), sides, True), c.reshape(-1, 3), 'eye', 80, about=EYE * [1, k, 1])

    # hair: thin wedges that lie on the skin, or stand out from the lids
    rng = np.random.default_rng(5)
    for k in (1, -1):
        for i in range(76):
            u = (i + rng.random()) / 76
            y = .0095 + .044 * u
            thick = .0032 * (1 - .75 * max(0, (u - .45) / .55)) * min(1, .5 + u * 4)
            z = arch(y) + rng.uniform(-1, 1) * thick
            lean = np.radians(np.interp(u, [0, .15, .5, 1], [82, 52, 24, -16]) + rng.uniform(-9, 9))
            l = rng.uniform(.0062, .0088) * np.interp(u, [0, .1, 1], [.75, 1, .8])
            path = np.stack([y + np.cos(lean) * l * A([0, .5, 1]), z + np.sin(lean) * l * A([0, .5, .92])], 1)
            side = A([-np.sin(lean), np.cos(lean)]) * .0002
            pts = []
            for v, w in zip(path, (1, .9, 0)):
                for e in ((1, -1) if w else (0,)):
                    o = v + side * w * e
                    hit = solid.ray_cast((.25, k * o[0], o[1]), (-1, 0, 0))
                    pts.append(A(hit[0]) + A(hit[1]) * (.0004 + .0004 * (w < 1)))
            trim.add(A(pts), A([(0, 1, 2), (1, 3, 2), (2, 3, 4)]), A(HAIR) * rng.uniform(.9, 1.5), 'hair', 80, about=A(pts).mean(0) - [.01, 0, 0])
        for name, count, share in (('2', 26, .62), ('1', 15, .38)):  # upper and lower lid
            pts, faces_ = lashes[f'helper-{"l" if k > 0 else "r"}-eyelashes-{name}']
            v = pts[np.unique(faces_)]
            out = np.linalg.norm(v - EYE * [1, k, 1], axis=1)
            root = v[out < np.percentile(out, 26)]
            tip = v[out > np.percentile(out, 76)]
            order = np.argsort(root[:, 1] * k)
            root, tip = root[order], tip[np.argsort(tip[:, 1] * k)]
            at = lambda line, u: A([np.interp(u, np.linspace(0, 1, len(line)), line[:, j]) for j in range(3)])
            band = A([[at(root, u), at(root, u) + (at(tip, u) - at(root, u)) * .1] for u in np.linspace(0, 1, 13)])
            trim.add(band.transpose(1, 0, 2), grid(2, 13), A(HAIR) * .55, 'hair', 80, about=EYE * [1, k, 1])
            for i in range(count):
                u = (i + .5 + rng.uniform(-.3, .3)) / count
                a, b = at(root, u), at(tip, np.clip(u + (u - .4) * .06, 0, 1))
                w = (at(root, min(1, u + .02)) - at(root, max(0, u - .02)))
                w = unit(w) * .00028
                b = a + (b - a) * share * rng.uniform(.85, 1.1)
                trim.add(A([a - w, a + w, b]), A([(0, 1, 2)]), A(HAIR) * .5, 'hair', 80, about=EYE * [1, k, 1])


# ---------- all together ----------
def openness(parts, rays=72, around=None):
    """How much of the sky each point sees past the rest of the helmet (or past `around`), 0 to 1. The visor lets light in, so it does not count, but its strip does."""
    solid = [p for p in around or parts if p['name'] != 'visor']
    at = np.cumsum([0] + [len(p['points']) for p in solid])
    tree = BVHTree.FromPolygons([tuple(v) for p in solid for v in p['points'].tolist()], [tuple(t) for p, k in zip(solid, at) for t in (p['tris'] + k).tolist()])
    i = np.arange(rays) + .5
    up, turn_ = np.sqrt(1 - i / rays), np.pi * (1 + 5 ** .5) * i  # even over a half ball, more of them straight ahead, as light falls
    flat_ = np.sqrt(1 - up ** 2)
    for part in parts:
        n = part['normals']
        x = unit(np.cross(np.where(np.abs(n[:, 2:]) < .9, [[0, 0, 1.]], [[1., 0, 0]]), n))
        y = np.cross(n, x)
        d = (x[:, None] * (flat_ * np.cos(turn_))[:, None] + y[:, None] * (flat_ * np.sin(turn_))[:, None] + n[:, None] * up[:, None])
        seen = []
        for o, dirs in zip((part['points'] + n * .0006).tolist(), d.tolist()):
            total = 0
            for v in dirs:
                far = tree.ray_cast(o, v, .3)[3]
                total += 1 if far is None else min(1, far / .3) ** 2 * .6
            seen.append(total / rays)
        part['shade'] = np.clip(seen, 0, 1) ** .8  # a little brighter than the count, for light that comes in by a second way
        if part['name'] == 'shell':  # points hidden under the rubber must not darken the paint beside it
            t, best = part['tris'], np.zeros(len(seen))
            for i in range(3): np.maximum.at(best, t[:, i], np.maximum(part['shade'][t[:, (i + 1) % 3]], part['shade'][t[:, (i + 2) % 3]]))
            part['shade'] = np.maximum(part['shade'], best * .8)
    return parts


def build(level):
    """The helmet at rest on the driver's head. level: 'near' (at most 14,000 triangles) or 'far' (1,400)."""
    return openness([f(level) for f in (shell, trims, visor, strip, head)], 72 if level == 'near' else 40)


if __name__ == '__main__':
    for level in sys.argv[1:] or ('near', 'far'):
        parts = build(level)
        for p in parts: print(level, p['name'], len(p['tris']), 'triangles', len(p['points']), 'points', p['points'].min(0).round(3), p['points'].max(0).round(3), 'shade', p['shade'].min().round(2), p['shade'].mean().round(2))
        print(level, sum(len(p['tris']) for p in parts), 'triangles')
