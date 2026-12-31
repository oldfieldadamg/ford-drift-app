"""The left shoe, a thin-soled race boot around the body's foot: its form from hulls around slices of the foot, melted together; seams, laces, strap and sole worked out on a fine mesh and baked. The game mirrors it.

build(body) returns the shoe for make.py, which writes the pictures beside it as well."""
import bpy
import numpy as np
from scipy.spatial import ConvexHull

import pose
import shape as S

MM = .001
TOP = .138  # m above the ground


def form(body):
    """The boot without details: places and quads."""
    p, w, names, joints = body['points'], body['weights'], body['names'], body['joints']
    of = lambda *parts: w[:, [i for i, n in enumerate(names) if n.startswith('Bip01 L') and any(x in n for x in parts)]].sum(1)
    foot = p[of('Foot', 'Toe') + of('Calf') * (p[:, 2] < TOP + .05) > .5]
    heel, toe = joints['l-ankle'] * [1, 1, 0], joints['l-foot-2'] * [1, 1, 0]
    u = pose.unit(toe - heel); v = np.array([-u[1], u[0], 0])
    floor = foot[:, 2].min()
    along = (foot - heel) @ u
    parts = []

    def hull(points, grow):
        points = np.concatenate([points + d * grow for d in np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -.2]])])
        h = ConvexHull(points)
        used, f = np.unique(h.simplices, return_inverse=True)
        f = f.reshape(-1, 3); q = points[used]
        c = q.mean(0); n = np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]])
        f[np.sum(n * (q[f].mean(1) - c), 1) < 0] = f[np.sum(n * (q[f].mean(1) - c), 1) < 0][:, ::-1]
        parts.append((q, f))

    for a in np.arange(-.09, along.max(), .012):
        k = (along > a - .012) & (along < a + .024) & (foot[:, 2] < .1)
        if k.sum() > 8:
            q = foot[k]
            hull(np.concatenate([q, np.stack([q[:, 0], q[:, 1], np.full(len(q), floor)], 1)[::2]]), .0035)
    for z in np.arange(.02, TOP + .012, .010):
        k = (np.abs(foot[:, 2] - z) < .012) & (along < .075)
        if k.sum() > 8: hull(foot[k], .005)
    count, P, F = 0, [], []
    for q, f in parts: P.append(q); F.append(f + count); count += len(q)
    o = S.thing('shoe', np.concatenate(P), np.concatenate(F))
    o = S.modify(o, 'REMESH', mode='VOXEL', voxel_size=.0055)
    m = o.data
    pts = np.zeros(len(m.vertices) * 3); m.vertices.foreach_get('co', pts); pts = pts.reshape(-1, 3)
    q = np.array([list(f.vertices) for f in m.polygons if len(f.vertices) == 4])
    bpy.data.objects.remove(o)
    pts = S.smooth(pts, q, 14, shrink=False)
    pts = S.smooth(pts, q, 5, .8)
    keep = pts[q][:, :, 2].min(1) < TOP - .003
    pts, q, _, _ = S.pick(pts, q, keep)
    e, t = S.edges(q)
    rim = np.unique(e[t == 1]); pts[rim, 2] = TOP
    pts = S.smooth(pts, q, 2, .5)
    low = floor - .004  # the sole
    pts[:, 2] = np.where(pts[:, 2] < floor + .004, low + (pts[:, 2] - low) * .35, pts[:, 2])
    return pts, q, (heel, u, v, low, along.max())


def draw(points, quads, frame):
    heel, u, v, low, long = frame
    n = S.normals(points, quads)
    a, c, z = (points - heel) @ u / MM, (points - heel) @ v / MM, (points[:, 2] - low) / MM  # mm along the foot from the ankle, across, up
    b = S.band
    h = S.noise(points / MM / 14, 4) * .5 + S.noise(points / MM / 6, 5) * .2
    flex = np.exp(-((a - 92) / 16) ** 2) * S.ramp(z, 14, 26)
    h += flex * np.sin((a + S.noise(points / MM / 16, 6) * 5) * 2 * np.pi / 9) * .8
    two, three, black = (np.zeros(len(points)) for _ in range(3))
    end = long / MM

    def seam(field, where, ridge=.6, rows=(1.8, 3.6)):
        nonlocal h
        d, s = S.line(points, quads, field)
        d, s = d / MM, s / MM
        h += where * (ridge * S.ramp(field, -.2, .6) - .8 * np.exp(-(d / .7) ** 2))
        for r in rows: h -= where * (field > 0) * .5 * np.exp(-((d - r) / .6) ** 2) * (np.abs((s / 3) % 1 - .5) > .15)

    # sole: thin at the front, up the heel, with a groove around it
    edge = 9.5 + 11 * S.ramp(-a, 10, 52) + 4 * S.ramp(a, end - 40, end)
    sole = 1 - S.ramp(z, edge - .5, edge + .5)
    h += sole * 1.6 - .9 * np.exp(-((z - edge - .8) / .8) ** 2) - sole * .7 * np.exp(-((z - 5.5) / .8) ** 2)
    under = S.ramp(-n[:, 2], .7, .85)
    h += under * 1.0 * b(np.abs((a + np.abs(c) * .5) % 11 - 5.5), -1, 3.4, .8)
    black = np.maximum(black, sole)
    # toe cap, quarter with the sign, heel counter
    up = 1 - sole
    seam(a - (end - 58) + np.abs(c + 4) * .35, up * 1.)
    two = np.maximum(two, up * S.ramp(a - (end - 58) + np.abs(c + 4) * .35, 0, .6))
    seam(-a - 26 - z * .22, up * (z < 62) * 1.)
    two = np.maximum(two, up * S.ramp(-a - 26 - z * .22, 0, .6) * (1 - S.ramp(z, 61, 62)))
    side = up * S.ramp(np.abs(n @ v), .45, .6)
    for i in range(3):
        k = side * b(a - 38 - i * 13 - np.abs(z - 34) * .7 + 8, -3.2, 4, .6) * b(np.abs(z - 34), -1, 13, .6)
        three = np.maximum(three, k); h += k * .7
    # tongue with laces under a strap
    top = S.ramp(n[:, 2], .30, .42) * up * b(a, 6, end - 62, .8) * b(np.abs(c + 2), -1, 17, .8)
    h -= top * .9
    black = np.maximum(black, top)
    lace = top * b(np.abs((a + np.abs(c + 2) * .25) % 13 - 6.5), -1, 3, .6)
    h += lace * 2.4; three = np.maximum(three, lace * b(np.abs(c + 2), -1, 15.5, .6)); black = black * (1 - lace)
    seam(np.where(a > 0, 18.5 - np.abs(c + 2), 9), up * (n[:, 2] > .2) * b(a, 4, end - 60, 1.) * 1., ridge=0)
    # strap around the ankle, padded top
    strap = b(z - .28 * np.maximum(a, 0), 66, 90, .7)
    h += strap * 2.2; k = strap * b(np.abs(z - .28 * np.maximum(a, 0) - 78), 9.4, 10.4, .4); h -= k * .5
    two = np.maximum(two, strap); black, three = black * (1 - strap), three * (1 - strap)
    pad = S.ramp(z, 104, 107)
    h += pad * 1.6 * np.abs(np.sin((z - 105) * np.pi / 14)) ** .5
    black = np.maximum(black, pad); two = two * (1 - pad)
    share = np.stack([two * (1 - three) * (1 - black * (1 - two)), three, black * (1 - three) * (1 - two)], 1)
    return h, np.clip(share, 0, 1)


def weigh(points, body, names):
    j = body['joints']
    w = np.zeros((len(points), len(names)))
    u = pose.unit((j['l-foot-2'] - j['l-foot-1']) * [1, 1, 0])
    toe = S.ramp((points - j['l-foot-1']) @ u, -.022, .026) * .85
    calf = S.ramp(points[:, 2] - j['l-ankle'][2] + .30 * np.maximum((points - j['l-ankle']) @ u, 0), -.012, .05)
    w[:, names.index('Bip01 L Calf')] = calf
    w[:, names.index('Bip01 L Toe0')] = toe * (1 - calf)
    w[:, names.index('Bip01 L Foot')] = (1 - toe) * (1 - calf)
    return w


def build(body, size=512, triangles=1700):
    names = ['Bip01 L Calf', 'Bip01 L Foot', 'Bip01 L Toe0']
    p, q, frame = form(body)
    fine, P = q, p
    for _ in range(3): A, fine = S.subdivide(len(P), fine); P = A @ P
    h, paint = draw(P, fine, frame)
    high = P + S.normals(P, fine) * h[:, None] * MM
    low = p + (S.average(len(P), fine) @ (high - P))[:len(p)] * .9
    o = S.thing('shoe', low, q, weigh(p, body, names), names)
    heel, u, v = frame[:3]
    n = S.normals(p, q)[q].mean(1); n /= np.linalg.norm(n, axis=1, keepdims=True)
    mid = p[q].mean(1) - heel
    part = np.where((n[:, 2] < -.6) & (mid[:, 2] < .03), 2, np.where(mid @ v > 0, 1, 0))
    back = mid @ u < -.0
    beside = {}
    for f, e in enumerate(q):
        for i in range(4): beside.setdefault((min(e[i], e[i - 1]), max(e[i], e[i - 1])), []).append(f)
    cut = []
    for e in o.data.edges:
        f = beside[tuple(sorted(e.vertices))]
        cut.append(len(f) == 2 and part[f[0]] != part[f[1]] and (2 in (part[f[0]], part[f[1]]) or back[f[0]]))
    S.unwrap(o, cut, np.where(part == 2, .5, 1), margin=.008)
    for e, c in zip(o.data.edges, cut): e.use_seam = bool(c)
    S.decimate(o, triangles)
    f = S.fast('fine', high, fine, paint)
    return dict(thing=o, fine=f, names=names, pictures=S.bake(o, [f], size, light=48))
