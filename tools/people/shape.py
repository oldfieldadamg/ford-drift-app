"""A person's points in four levels of detail, from what read.py read and picture.py packed."""
import ctypes

import bpy  # noqa: F401  brings mathutils
import meshoptimizer as mesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from meshoptimizer._loader import lib

from picture import islands
from read import NAMES

# The package forgets to say what this one takes
F, U, N = ctypes.POINTER(ctypes.c_float), ctypes.POINTER(ctypes.c_uint), ctypes.c_size_t
lib.meshopt_simplifyWithAttributes.argtypes = [U, U, N, F, N, N, F, N, F, N, ctypes.POINTER(ctypes.c_ubyte), N, ctypes.c_float, ctypes.c_uint, F]
lib.meshopt_simplifyWithAttributes.restype = N
PRUNE, PERMISSIVE = 8, 32  # leave out loose pieces; join across the edges of the pictures

LEVELS = [4600, 1500, 800]  # triangles; the last level is a figure of its own, see figure()
# Bones of the movements, parents first. The rest of read.py's belongs to the face, which the shader moves by itself.
FACE = ['jaw', 'lips.L', 'lips.R', 'lid.L', 'lid.R']
BODY = [b for b in NAMES if b not in FACE]
TOP, LEGS, CARDS, FAR = 1, 2, 3, 4  # what a point is made of: may be dyed as a top or as trousers; hair, whose picture has holes. FAR on top of it: one colour for the point, for figure()
TURN = np.array([[0, -1, 0], [0, 0, 1], [-1, 0, 0]], float)  # to the game: looks along +X, up is +Y


def weld(columns):
    """columns: per corner. Returns (first corner of each point, point of each corner)."""
    keys = np.hstack([np.round(c.reshape(len(c), -1) * k).astype(np.int64) for c, k in columns])
    _, first, back = np.unique(keys, axis=0, return_index=True, return_inverse=True)
    return first, back.reshape(-1)


def points(p, uv):
    """One entry for each point: at, normal, uv, bones [n, 3], share [n, 3], face, much, part."""
    kind = np.repeat(p['material'], 3)
    first, tri = weld([(p['at'], 1e5), (uv, 1 << 14), (p['normal'], 8), (kind, 1)])
    weights = p['bones'][first]
    body = weights[:, [NAMES.index(b) for b in BODY]].copy()
    face = weights[:, [NAMES.index(b) for b in FACE]]
    body[:, BODY.index('head')] += face.sum(1)
    order = np.argsort(-body, axis=1, kind='stable')[:, :3]
    share = np.take_along_axis(body, order, 1)
    share /= share.sum(1, keepdims=True)
    share[share < .04] = 0
    share /= share.sum(1, keepdims=True)
    order[share == 0] = 0
    # a whole piece of the picture is either a top or trousers: whatever most of it hangs on
    part, cloth = np.zeros(len(kind), int), p['material'] == p['kinds'].index('body')
    piece = islands(p['uv'][np.repeat(cloth, 3)], p['point'][np.repeat(cloth, 3)])
    low = p['bones'][:, [i for i, b in enumerate(NAMES) if b.startswith(('thigh', 'shin', 'foot', 'toes'))]].sum(1).reshape(-1, 3).sum(1)[cloth]
    hips = p['bones'][:, NAMES.index('hips')].reshape(-1, 3).sum(1)[cloth]
    legs = np.zeros(len(piece), bool)
    for k in np.unique(piece):
        legs[piece == k] = low[piece == k].sum() > .5 * (3 * (piece == k).sum() - hips[piece == k].sum())
    part[np.repeat(cloth, 3)] = np.repeat(np.where(legs, LEGS, TOP), 3)
    part = part[first]
    if 'opacity' in p['kinds']:
        part[kind[first] == p['kinds'].index('opacity')] = CARDS
    return dict(at=p['at'][first] @ TURN.T, normal=p['normal'][first] @ TURN.T, uv=uv[first], bones=order, share=share,
                face=np.where(face.max(1) > .05, face.argmax(1) + 1, 0), much=np.where(face.max(1) > .05, face.max(1), 0), part=part), tri


def bent(q, rest):
    """The points of the person sitting with bent arms, so that knees and elbows keep the points they need for that."""
    at = np.zeros_like(q['at'])
    joint = [TURN @ rest[NAMES.index(b)][:3, 3] for b in BODY]
    c = lambda a: np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
    turn, place = {b: np.eye(3) for b in BODY}, dict(zip(BODY, joint))
    for s in 'LR':
        for b, a, below in ((f'thigh.{s}', 1.5, ('shin', 'foot', 'toes')), (f'shin.{s}', 0, ('foot', 'toes')), (f'fore.{s}', 1.7, ('hand', 'fingers', 'tips', 'thumb'))):
            turn[b] = c(a)
            for k in below:
                name = f'{k}.{s}'
                place[name] = place[b] + turn[b] @ (joint[BODY.index(name)] - joint[BODY.index(b)])
                turn[name] = turn[b]
        for k in ('shin', 'foot', 'toes'):  # hang down again below the knee
            turn[f'{k}.{s}'] = np.eye(3)
        for k in ('foot', 'toes'):
            place[f'{k}.{s}'] = place[f'shin.{s}'] + joint[BODY.index(f'{k}.{s}')] - joint[BODY.index(f'shin.{s}')]
    for k in range(3):
        for b, name in enumerate(BODY):
            mine = q['bones'][:, k] == b
            at[mine] += q['share'][mine, k:k + 1] * (place[name] + (q['at'][mine] - joint[b]) @ turn[name].T)
    return at


def simpler(q, tri, target, scale, how=PRUNE):
    """Fewer triangles between the same points. scale: how much each point's errors count."""
    at = (q['at'] * scale[:, None]).astype(np.float32)
    look = np.hstack([q['normal'], q['uv'] * [2, 1] * 2, (q['part'][:, None] == CARDS) * 1., q['bent']]).astype(np.float32)
    out = np.zeros(len(tri), np.uint32)
    n = mesh.simplify_with_attributes(out, tri.astype(np.uint32), np.ascontiguousarray(at), np.ascontiguousarray(look), np.array([.35] * 3 + [.8] * 2 + [1] + [1.2] * 3, np.float32),
                                      target_index_count=target * 3, target_error=1., options=how)
    return out[:n]


def outside(at, tri, rays=48, least=.09):
    """Which triangles can be seen from outside: from the middle and near each corner of one, at least that share of all lines gets out of the person. Linings and what is worn below stay out."""
    t = at[tri].reshape(-1, 3, 3)
    tree = BVHTree.FromPolygons([tuple(q) for q in at], [tuple(int(k) for k in q) for q in tri.reshape(-1, 3)])
    i = np.arange(rays) + .5
    up, turn = 1 - 2 * i / rays, i * np.pi * (1 + 5 ** .5)
    ways = np.stack([np.cos(turn) * np.sqrt(1 - up * up), up, np.sin(turn) * np.sqrt(1 - up * up)], 1)
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    seen = np.zeros(len(t), bool)
    for k in range(len(t)):
        got = 0
        for share in ((1 / 3, 1 / 3, 1 / 3), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8)):
            q = np.dot(share, t[k])
            for way in ways:
                side = float(way @ n[k])
                if abs(side) > .1 and tree.ray_cast(Vector(q + n[k] * (3e-4 if side > 0 else -3e-4)), Vector(way), 3)[0] is None:
                    got += 1
        seen[k] = got >= least * 4 * rays
    return seen


def eyes(p, uv, q, wide):
    """In place of the eyeballs: a small bent sheet of wide x wide squares in front of each eye. Returns points like those of points(), and triangles that count from 0."""
    ball = (p['material'] == p['kinds'].index('head')) & (np.abs(p['uv'].reshape(-1, 3, 2) - [.2635, .068]).max((1, 2)) < .058)  # the same place in everybody's picture
    at, spots, normal, places, tri = (p['at'][np.repeat(ball, 3)] @ TURN.T), uv[np.repeat(ball, 3)], [], [], []
    points_, made = [], 0
    if min((np.abs(at[:, 2] - c[2]) < .025).sum() for c in p['eyes'] @ TURN.T) < 12:  # a head with another layout keeps its eyeballs
        none = lambda *more, of=float: np.zeros((0, *more), of)
        return dict(at=none(3), normal=none(3), uv=none(2), bones=none(3, of=int), share=none(3), face=none(of=int), much=none(), part=none(of=int)), none(of=int), np.zeros(len(ball), bool)
    for c in p['eyes'] @ TURN.T:
        mine = np.abs(at[:, 2] - c[2]) < .025
        d, r = at[mine] - c, np.linalg.norm(at[mine] - c, axis=1).mean()
        fit = np.linalg.lstsq(np.stack([d[:, 2], d[:, 1], np.ones(len(d))], 1)[d[:, 0] > r * .5], spots[mine][d[:, 0] > r * .5], rcond=None)[0]
        side, up = np.meshgrid(np.linspace(-.8, .8, wide + 1) * r, np.linspace(-.5, .5, wide + 1) * r)
        o = np.stack([np.sqrt(np.maximum(r * r - side ** 2 - up ** 2, 0)) + (.0004 if wide > 1 else .0035), up, side], -1).reshape(-1, 3)
        points_.append(c + o)
        normal.append(o / np.linalg.norm(o, axis=1, keepdims=True))
        places.append(np.stack([o[:, 2], o[:, 1], np.ones(len(o))], 1) @ fit)
        for j in range(wide):
            for i in range(wide):
                a = made + j * (wide + 1) + i
                tri += [a, a + wide + 1, a + 1, a + 1, a + wide + 1, a + wide + 2]
        made += len(o)
    n, head = made, BODY.index('head')
    return dict(at=np.vstack(points_), normal=np.vstack(normal), uv=np.vstack(places), bones=np.tile([head, 0, 0], (n, 1)), share=np.tile([1., 0, 0], (n, 1)), face=np.zeros(n, int), much=np.zeros(n), part=np.zeros(n, int)), np.array(tri), ball


def figure(p, q, tri):
    """For far away: arms, legs, body and head as tubes with few sides, as thick as the person is there. Each point knows where on the picture its colour is."""
    joint = {b: TURN @ p['rest'][NAMES.index(b)][:3, 3] for b in NAMES}
    solid = tri[np.repeat(q['part'][tri[::3]] != CARDS, 3)]
    tree = BVHTree.FromPolygons([tuple(x) for x in q['at']], [tuple(int(k) for k in x) for x in solid.reshape(-1, 3)])
    out, faces = {k: [] for k in ('at', 'normal', 'uv', 'bones', 'share', 'part')}, []

    def put(at, normal, hit, share):
        t = solid[hit * 3:hit * 3 + 3]
        k = t[np.argmin(np.linalg.norm(q['at'][t] - at, axis=1))]
        names = list(share)[:3]
        for key, v in (('at', at), ('normal', normal), ('uv', q['uv'][k]), ('part', q['part'][k] | FAR), ('bones', [BODY.index(b) for b in names] + [0] * (3 - len(names))), ('share', [share[b] for b in names] + [0] * (3 - len(names)))):
            out[key].append(v)
        return len(out['at']) - 1

    def ring(middle, axis, first, sides, reach, share, half=0):
        """Points around an axis, where a line from outside first meets the person. half: only on this side of the middle of the body."""
        a = np.asarray(axis, float) / np.linalg.norm(axis)
        u = np.asarray(first, float) - a * np.dot(first, a)
        u /= np.linalg.norm(u)
        v, ids = np.cross(a, u), []
        for k in range(sides):
            t = 2 * np.pi * k / sides
            way, far = u * np.cos(t) + v * np.sin(t), reach
            if half and way[2] * half < -1e-6:
                far = min(far, abs(middle[2]) / abs(way[2]))
            at, _, hit, d = tree.ray_cast(Vector(middle + way * far), Vector(-way), far)
            if at is None:
                at, _, hit, d = tree.find_nearest(Vector(middle + way * .03))
            ids.append(put(np.array(at), way, hit, share))
        return ids

    def tube(*rings):
        for a, b in zip(rings, rings[1:]):
            for i in range(len(a)):
                j = (i + 1) % len(a)
                faces.extend([a[i], b[i], a[j], a[j], b[i], b[j]])

    def cap(r, tip):
        for i in range(len(r)):
            faces.extend([r[i], tip, r[(i + 1) % len(r)]])

    up = np.array([0, 1., 0])
    for s, side in (('L', -1), ('R', 1)):
        thigh, shin, foot, toes = (joint[f'{b}.{s}'] for b in ('thigh', 'shin', 'foot', 'toes'))
        legs = [ring(m, up, [1, 0, 0], 4, .24, share, side) for m, share in ((foot + up * .02, {f'shin.{s}': .6, f'foot.{s}': .4}), (shin, {f'shin.{s}': .5, f'thigh.{s}': .5}), (thigh - up * .06, {f'thigh.{s}': .7, 'hips': .3}))]
        tube(*legs)
        ahead = np.array([1., 0, 0])
        tip = [put(np.array([toes[0] + .07, .03, toes[2] + d]), ahead, tree.find_nearest(Vector((toes[0] + .06, .03, toes[2] + d)))[2], {f'toes.{s}': 1}) for d in (-.03, .03)]
        heel = put(np.array([foot[0] - .06, .01, foot[2]]), -ahead, tree.find_nearest(Vector((foot[0] - .06, .02, foot[2])))[2], {f'foot.{s}': 1})
        f, a, b, c = legs[0]
        faces.extend([f, tip[0], tip[1], a, tip[0] if side * 1 < 0 else tip[1], f, c, f, tip[1] if side < 0 else tip[0], b, heel, a, b, c, heel, heel, tip[0], tip[1], a, heel, tip[0], c, tip[1], heel])
        collar, arm, fore, hand, tips = (joint[f'{b}.{s}'] for b in ('collar', 'arm', 'fore', 'hand', 'tips'))
        arms = [ring(m, w, up, 3, r, share) for m, w, r, share in ((arm - (fore - arm) * .1, fore - arm, .13, {f'arm.{s}': .5, f'collar.{s}': .5}), (fore, hand - arm, .1, {f'arm.{s}': .5, f'fore.{s}': .5}), (hand, hand - fore, .08, {f'fore.{s}': .5, f'hand.{s}': .5}))]
        tube(*arms)
        cap(arms[2], put(tips + (tips - hand) * .4, up, tree.find_nearest(Vector(tips))[2], {f'fingers.{s}': 1}))
    hips, spine, chest, neck, head = (joint[b] for b in ('hips', 'spine', 'chest', 'neck', 'head'))
    high = joint['arm.L'][1]
    body = [ring(np.array([m[0], y, 0]), up, [0, 0, 1], 6, r, share) for m, y, r, share in ((hips, hips[1] - .06, .3, {'hips': 1}), (spine, (spine[1] + chest[1]) / 2 - .02, .24, {'spine': 1}), (chest, chest[1] + (high - chest[1]) * .45, .2, {'chest': 1}), (chest, high - .01, .17, {'chest': .6, 'neck': .4}))]
    tube(*body)
    top = q['at'][q['bones'][:, 0] == BODY.index('head'), 1].max()
    middle = np.array([joint['jaw'][0] + .03, 0, 0])
    necks = ring(np.array([neck[0], neck[1] + .02, 0]), up, [1, 0, 0], 6, .1, {'neck': .7, 'head': .3})
    all_ = BVHTree.FromPolygons([tuple(x) for x in q['at']], [tuple(int(k) for k in x) for x in tri.reshape(-1, 3)])  # with the hair
    solid, tree = tri, all_
    faces_ = [ring(middle + [back, y, 0], up, [1, 0, 0], 6, .16, {'head': 1}) for back, y in ((0, head[1] + .015), (0, head[1] + (top - head[1]) * .5), (-.015, head[1] + (top - head[1]) * .86))]
    # shoulders to neck: the rings start at different places, a turn of a quarter apart
    order = [necks[(i + k) % 6] for k in [0] for i in range(6)]
    around = lambda ids: sorted(ids, key=lambda i: np.arctan2(out['at'][i][2], out['at'][i][0] - neck[0]))
    tube(around(body[3]), around(order))
    tube(necks, *faces_)
    cap(faces_[2], put(np.array([middle[0] - .02, top - .01, 0]), up, tree.find_nearest(Vector((middle[0] - .02, top, 0)))[2], {'head': 1}))
    n = len(out['at'])
    return dict({k: np.array(v) for k, v in out.items()}, face=np.zeros(n, int), much=np.zeros(n)), np.array(faces)


def join(q, tri, more, extra):
    """Points and triangles behind those that are there."""
    n = len(q['at'])
    return {k: np.concatenate([v, more[k]]) for k, v in q.items()}, np.concatenate([tri, extra + n])


def astray(at, tri, before, after):
    """How far a simpler shape is from the one it was made of, in metres: the mean of the worst twentieth, looked at from both sides."""
    if len(after) < 60:
        return 9
    tree = lambda t: BVHTree.FromPolygons([tuple(x) for x in at], [tuple(int(k) for k in x) for x in t.reshape(-1, 3)])
    old, new = tree(tri), tree(after)
    corner = at[after].reshape(-1, 3, 3)
    middles = np.concatenate([corner.mean(1), (corner[:, 0] + corner[:, 1]) / 2, (corner[:, 1] + corner[:, 2]) / 2, (corner[:, 2] + corner[:, 0]) / 2])
    worst = lambda t, qs: np.sort([t.find_nearest(Vector(x))[3] for x in qs])[-max(1, len(qs) // 20):].mean()
    return worst(old, middles) + worst(new, at[np.unique(before)][::5])


def colours(im):
    """Of the picture, without its fine pattern."""
    from PIL import Image
    small = np.asarray(Image.fromarray(im[..., :3]).resize((im.shape[1] // 4, im.shape[0] // 4), Image.BOX), float) / 255
    return lambda uv: small[(uv[:, 1] * small.shape[0]).astype(int).clip(0, small.shape[0] - 1), (uv[:, 0] * small.shape[1]).astype(int).clip(0, small.shape[1] - 1)]


def mended(colour, q, skin, after):
    """skin: the finest shape, only what is seen. Where a large triangle goes across a dent in its piece of the picture, a neighbour of that piece shows on it, a hand on a sleeve, say. Such triangles get corners of their own with the place on the picture that belongs there. Returns (what stays, new points, new triangles that count from 0)."""
    clothes = lambda t: np.isin(q['part'][t], (TOP, LEGS)).all(1)  # and hands, which are on the same picture
    old = skin.reshape(-1, 3)[clothes(skin.reshape(-1, 3))]
    tree, new = BVHTree.FromPolygons([tuple(x) for x in q['at']], [tuple(int(k) for k in t) for t in old]), after.reshape(-1, 3)
    d = lambda m, n: (m * n).sum(1)

    def below(spot):  # the triangle of the finest shape there, and the shares of its corners
        hit = [tree.find_nearest(Vector(x)) for x in spot]
        t = old[[h[2] for h in hit]]
        a, x = q['at'][t[:, 0]], np.array([h[0] for h in hit])
        u, v, w = q['at'][t[:, 1]] - a, q['at'][t[:, 2]] - a, x - a
        det = d(u, u) * d(v, v) - d(u, v) ** 2 + 1e-18
        s1, s2 = ((d(v, v) * d(w, u) - d(u, v) * d(w, v)) / det).clip(0, 1), ((d(u, u) * d(w, v) - d(u, v) * d(w, u)) / det).clip(0, 1)
        return t, q['uv'][t[:, 0]] * (1 - s1 - s2)[:, None] + q['uv'][t[:, 1]] * s1[:, None] + q['uv'][t[:, 2]] * s2[:, None]
    wrong, there, places, whose = np.zeros(len(new)), [], [], []
    for share in ((1 / 3, 1 / 3, 1 / 3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6)):
        t, uv = below(np.einsum('k,nkd->nd', share, q['at'][new]))
        there.append(colour(uv)); places.append(uv); whose.append(t[:, 0])
        wrong += np.linalg.norm(colour(np.einsum('k,nkd->nd', share, q['uv'][new])) - there[-1], axis=1) > .25
    bad = (wrong > 0) & clothes(new)
    there, places, whose = (np.stack(x)[:, bad] for x in (there, places, whose))
    best = np.linalg.norm(there - np.median(there, 0), axis=2).argmin(0)  # of the four places the one that is most like the others
    k, ids = np.arange(bad.sum()), new[bad].reshape(-1)
    more = {key: v[ids].copy() for key, v in q.items()}
    more['uv'], more['part'] = np.repeat(places[best, k], 3, 0), np.repeat(q['part'][whose[best, k]], 3)
    return new[~bad].reshape(-1), more, np.arange(len(ids))


def levels(p, uv, im, most=LEVELS):
    """(points, [triangles of each level]). im: the picture."""
    colour = colours(im)
    q, tri = points(p, uv)
    q['bent'] = bent(q, p['rest'])
    head = q['bones'][:, 0] == BODY.index('head')
    hands = np.isin(q['bones'][:, 0], [i for i, b in enumerate(BODY) if b.startswith(('fingers', 'tips', 'thumb'))])
    # Everything is measured from the neck, so that a larger head stays joined to it
    chin = q['at'][head, 1].min()
    grow = lambda k: 1 + (k - 1) * np.clip((q['at'][:, 1] - chin) / .06, 0, 1) * head
    first = simpler(q, tri, most[0], np.where(hands, .8, grow(2.4)))
    ball = eyes(p, uv, q, 1)[2]
    skin = tri[np.repeat(outside(q['at'], tri) & ~ball, 3)]  # from further away: only what is seen
    out, all_, seen = [first], {k: v for k, v in q.items() if k != 'bent'}, skin
    for i, target in enumerate(most[1:], 1):
        before, scale = skin, np.where(hands, [.5, .3][i - 1], grow([1.8, 1.5][i - 1]))
        best = None
        for how in (PRUNE, PRUNE | PERMISSIVE, PERMISSIVE, 0)[i - 1:]:  # each way fails for somebody: it stops early, or a leg collapses
            for more in (1, 1.2):
                new = simpler(q, before, round(target * more), scale, how)
                n = len(new) / 3 / target
                off = astray(q['at'], tri, before, new) + .02 * max(0, n - 1.25) + (1 if n < .5 else 0)
                if best is None or off < best - .0005:
                    best, skin = off, new
        good, more, extra = mended(colour, {k: v for k, v in q.items() if k != 'bent'}, seen, skin)
        all_, whole = join(*join(all_, good, more, extra), *eyes(p, uv, q, [2, 1][i - 1])[:2])
        out.append(whole)
        near = near if i > 1 else skin
    all_, far = join(all_, np.zeros(0, int), *figure(p, q, near))
    return all_, [*out, far]


def used(q, lists):
    """Leaves out points that no level needs, in the order in which the levels use them."""
    order = np.concatenate(lists)
    _, first = np.unique(order, return_index=True)
    keep = order[np.sort(first)]
    new = np.zeros(len(q['at']), np.int64)
    new[keep] = np.arange(len(keep))
    return {k: v[keep] for k, v in q.items()}, [new[t] for t in lists]
