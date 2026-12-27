"""Sandstone of the Moab desert. What the photos show, and what is copied here: a tall smooth wall split by upright cracks, thin dark beds below it,
a cap that steps back, dark streaks where water runs down, and a slope of rubble at its foot. Which photos: docs/own-scenery.md."""
from shapes import *

RED, PALE, DARK, BED, DUST = (.69, .37, .24), (.83, .54, .37), (.33, .19, .15), (.5, .27, .2), (.74, .5, .37)

def wall(length, depth, high, talus=8, seed=1, step=1.0, cap=2, low=.75, rubble=30, lean=.05, blocks=(3.5, 13), foot=.24, bend=.16, shrubs=0):
    """A cliff all round. talus: how far the rubble reaches out. step: metres between the points along it. low: height of the lowest part of the skyline."""
    p = Piece(seed); r = p.r; H, base = high, high * foot
    def outline(t):  # a rounded box with bays and noses
        e = 3; x = math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)); y = math.copysign(abs(math.sin(t)) ** (2 / e), math.sin(t))
        k = 1 + bend * (bumps(x * 1.7 + seed * 3.1, y * 1.7) + .6 * bumps(x * 4 + seed, y * 4, 7)); return V((x * length / 2 * k, y * depth / 2 * k * (1 + bend * bumps(x * 3, seed)), 0))
    ring = [outline(TAU * i / 720) for i in range(720)]; far = [0]
    for i in range(720): far.append(far[-1] + (ring[(i + 1) % 720] - ring[i]).length)
    def spot(u):  # u: metres along the outline
        u %= far[-1]; i = min(719, next(k for k in range(int(u / far[-1] * 700) // 2, 721) if far[k + 1] >= u)); q = ring[i].lerp(ring[(i + 1) % 720], (u - far[i]) / max(1e-6, far[i + 1] - far[i])); d, e = (ring[(i + k) % 720] - ring[i - k] for k in (12, 60)); return q, V((d.y, -d.x, 0)).normalized(), V((e.y, -e.x, 0)).normalized()
    # upright blocks between cracks; from some of them a slab has fallen
    cols, u, top_ = [], 0, 1
    while u < far[-1] - blocks[0] * .7:
        w = min(r.uniform(*blocks) * r.choice([.6, 1, 1.3]), far[-1] - u); back = r.uniform(0, 1) ** 1.5 * .075 * H; fell = r.uniform(.35, .8) if r.random() < .5 else 2; deep = r.uniform(.02, .06) * H; tone = r.uniform(-.25, .3)
        top_ = clamp(top_ + r.choice([0, 0, 0, 0, .04, -.04, -.09, .1]), low, 1); n = max(2, round(w / step)); crack = min(.4, w * .08); slit = r.choice([.35, .5, 1, 1.5])
        for k in range(n + 1): x = k / n; cols.append(dict(u=u + crack + (w - 2 * crack) * x, back=back - .3 * bumps(u + w * x * .6, seed, 8) - .12 * math.sin(math.pi * x), fell=fell, deep=deep, tone=tone, top=top_, crack=0))
        cols.append(dict(u=u + w, back=back + min(1.5, .04 * H + .25) * slit, fell=2, deep=0, tone=-.4, top=top_ - .015, crack=1)); u += w
    for c in cols: c['q'], c['d'], c['down'] = spot(c['u'])
    n = len(cols)
    for i, c in enumerate(cols): c['even'] = sum(cols[(i + k) % n]['top'] for k in range(-14, 15)) / 29; c['flat'] = sum(cols[(i + k) % n]['back'] for k in range(-14, 15)) / 29  # what the ledges above and the top follow
    def point(c, z, out, soft=.3, way='d'): q = c['q'] + c[way] * (out + soft * bumps(c['u'] * .35, z * .3, seed)); return V((q.x, q.y, z))
    def above(c, z, out, soft): q = c['q'] * (1 + (out + soft * bumps(c['u'] * .35, z * .3, seed)) / (depth * .55)); return V((q.x, q.y, z))  # towards the middle, so that nothing folds over
    def paint(c, z, colour, streaks=1):
        f = clamp((z - base) / (H - base)); wet = ease((bumps(c['u'] * .42, seed, 3) + .55 * bumps(c['u'] * 1.3, 5, seed) - .02) * 2.2) * (.35 + .65 * f) * streaks; big = bumps(c['u'] * .1, z * .12, seed + 5)
        colour = mix(colour, PALE, clamp(.35 + .8 * big + c['tone'], 0, .85)); return mix(colour, DARK, clamp(wet * .72 + .3 * c['crack']))
    rows, reach = [], talus
    for f, z in ((1, -.12), (.86, .02), (.66, .24), (.44, .48), (.22, .75), (.05, .98)):  # rubble slope with gullies
        row = []
        for c in cols: gully = bumps(c['u'] * .16, seed, 2) * (1 - f) * f * 4; h = z * base * (1 + .3 * bumps(c['u'] * .08, 9, seed)) + .5 * bumps(c['u'] * .5, z * 5, seed) * (z > .01); q = point(c, h if z > 0 else z * base - .6, reach * f * (1 + .35 * bumps(c['u'] * .07, 1, seed)) + gully * 1.2 + .3, way='down'); row.append((q, mix(DUST, BED, clamp(z * .55 + .5 * bumps(c['u'] * .4, z * 6)))))
        rows.append(row)
    beds = 4 if high > 8 else 2
    for i in range(beds):  # thin beds below the wall
        z0, z1 = (base * (1 + .34 * k / beds) for k in (i, i + 1)); out = .6 + .45 * ((i * 7 + seed) % 3) - .25 * i
        for z in (z0 + .06, z1 - .06): rows.append([(point(c, z * (1 + .05 * bumps(c['u'] * .05, seed)), out - c['back'] * .35 * (i / beds)), paint(c, z, mix(BED, DARK, .35 * (i % 2)), .3)) for c in cols])
    b1 = base * 1.36
    for f in (0, .12, .3, .5, .7, .88, .965, 1):  # the wall itself
        row = []
        for c in cols:
            hc = b1 + (H * c['top'] - b1) * f; g = clamp((c['fell'] - f) * 9 + .5) if c['fell'] < 1.5 else 0; out = -c['back'] - g * c['deep'] - lean * (hc - b1) - (.5 if f == 1 else .12 if f > .93 else 0) - (.25 if f == 0 else 0)
            row.append((point(c, hc, out, .5), paint(c, hc, mix(RED, PALE, .5) if g > .5 else RED)))
        rows.append(row)
    z, out = 0, -lean * (H - b1) - .5
    for i in range(cap):  # ledges that step back
        out -= r.uniform(1, 2) * (1 if high > 12 else .4); up = r.uniform(.05, .09) * H
        for dz, back in ((.0, 0), (up * .8, .15), (up, .5)): rows.append([(above(c, H * (c['top'] * (.5 if i == 0 else 0) + c['even'] * (.5 if i == 0 else 1)) + z + dz, out - back - c['flat'], .8), paint(c, H, mix(PALE, RED, .35 * (i % 2)), .15)) for c in cols])
        z += up; out -= .5
    if not cap: rows.append([(above(c, H * c['even'], out - 1 - c['flat'], .5), paint(c, H, RED, .2)) for c in cols])
    p.skin(rows); last = rows[-1]; m = sum((q for q, _ in last), V()) / len(last); m.z += .015 * H; n = len(last); mean = lambda i, a: sum(last[(i + k) % n][0].z for k in range(-a, a + 1)) / (2 * a + 1); top = mix(PALE, RED, .4); inner = []
    for f, a in ((.16, 8), (.5, 30)):  # the flat top
        inner.append([])
        for i in range(0, n, 2): q = last[i][0].lerp(m, f); q.z = mean(i, a) * (1 - f) + m.z * f + .012 * H * bumps(q.x * .15, q.y * .15, seed); inner[-1].append((q, mix(top, DUST, .5 * f)))
    a = inner[0]
    for i in range(n): j = (i + 1) % n; k = i // 2 % len(a); l = (k + i % 2) % len(a); p.face([last[i][0], last[j][0], a[l][0]], [last[i][1], last[j][1], a[l][1]], 'rock', True); (i % 2 and k != l) and p.face([last[i][0], a[l][0], a[k][0]], [last[i][1], a[l][1], a[k][1]], 'rock', True)
    p.skin(inner); a = inner[1]; [p.face([a[k][0], a[(k + 1) % len(a)][0], m], top, 'rock', True) for k in range(len(a))]
    for _ in range(rubble):
        c = r.choice(cols); f = r.uniform(.05, 1.1); size = r.choice([.35, .5, .7, 1, 1.5]) * (high / 24) ** .5; q = point(c, base * (1 - f) * .85 * (1 + .3 * bumps(c['u'] * .08, 9, seed)), talus * f * (1 + .35 * bumps(c['u'] * .07, 1, seed)), way='down'); p.boulder(q + V((0, 0, size * .1)), size, mix(RED, r.choice([PALE, BED]), r.uniform(0, .6)), r.uniform(1, 1.6), r.uniform(.55, .95), 8, bevel=0 if size < .6 else .09)
    # what stops a truck: round things along the foot of the wall
    gap = max(3.5, depth / 5); n = max(4, round(far[-1] / gap)); p.rounds = [(q.x, q.y, gap * .62) for k in range(n) for q in [point(cols[round(k * len(cols) / n) % len(cols)], 0, talus * .3 - gap * .5)]]
    return p

def column(p, x, y, profile, sides=22, squash=1, beds=.05, colour=RED, wob=.16, turn=0, tint=None):
    """A free-standing rock from its outline: [(height, radius)], uneven all round."""
    k0 = p.r.uniform(0, 50); rows = []
    for i, (z, w) in enumerate(profile):
        row = []
        for j in range(sides):
            t = TAU * j / sides; k = 1 + wob * (bumps(math.cos(t) * 1.3 + k0, math.sin(t) * 1.3, z * .22) + .6 * bumps(math.cos(t) * 3 + k0, math.sin(t) * 3, z * .5)) * 1.6; b = beds * math.sin(z * 6.3 + k0)
            q = V((w * k * (1 + b) * math.cos(t), w * k * (1 + b) * math.sin(t) * squash, 0)); q.rotate(Matrix.Rotation(turn, 3, 'Z')); streak = ease(bumps(t * 2.5, k0, 3) * 2.4) * .55
            row.append((V((x + q.x, y + q.y, z + .1 * w * bumps(q.x * .6, q.y * .6, k0))), mix(mix(tint(z) if tint else colour, PALE, clamp(.3 + .8 * bumps(t, z * .5, k0), 0, .7)), DARK, streak)))
        rows.append(row)
    p.skin(rows); top = rows[-1]; m = sum((q for q, _ in top), V()) / sides; [p.face([top[k][0], top[(k + 1) % sides][0], m], mix(colour, PALE, .4), 'rock', True) for k in range(sides)]
    return rows

def slope(p, reach, high, seed, n=30, colour=DUST):  # a low mound that a rock stands on
    rows = []
    for f, z in ((1, -.35), (.8, .1), (.6, .4), (.4, .72), (.2, 1), (.02, 1.05)): rows.append([(V((reach * f * k * math.cos(t), reach * f * k * math.sin(t), high * z * (1 + .2 * bumps(math.cos(t) * 2, math.sin(t) * 2, z + seed)))), mix(colour, BED, clamp(z * .6 + .4 * bumps(t * 2, z * 3, seed)))) for j in range(n) for t in [TAU * j / n] for k in [1 + .25 * bumps(math.cos(t) * 1.5 + seed, math.sin(t) * 1.5)]])
    p.skin(rows)

def balanced(seed=5):
    """A boulder of 6 m on a worn neck, after Balanced Rock in Arches."""
    p = Piece(seed); slope(p, 8.5, 2.4, seed); column(p, 0, 0, [(1.4, 4), (2.4, 3.4), (3, 3.5), (3.4, 2.7), (4.2, 2.75), (4.6, 2.2), (5.6, 2.1), (6, 1.75), (7, 1.5), (7.8, 1.25), (8.4, 1.2)], 24, .85, .06, BED)
    column(p, .3, .1, [(8.1, .9), (8.5, 1.9), (9.4, 2.6), (10.6, 2.95), (12, 2.9), (13.2, 2.5), (14.2, 1.75), (14.8, .8)], 24, .82, .01, RED, .15); r = p.r
    for _ in range(12): t = r.uniform(0, TAU); f = r.uniform(.5, 1.05); p.boulder((8 * f * math.cos(t), 8 * f * math.sin(t), 2.1 * (1 - f)), r.uniform(.3, 1.1), mix(RED, PALE, r.random() * .6), bevel=0)
    p.rounds = [(0, 0, 4.4)]; return p

def goblins(seed, n):
    """Mushroom rocks, after Goblin Valley: soft beds worn away under a hard cap."""
    p = Piece(seed); r = p.r; slope(p, 2.2 + n * 1.2, .5, seed, 24, (.76, .52, .37)); spots = []
    for k in range(n):
        for _ in range(50):
            x, y = r.uniform(-1, 1) * n * .95, r.uniform(-1, 1) * n * .8
            if all(math.hypot(x - a, y - b) > 2.3 for a, b in spots): break
        spots.append((x, y)); w = r.uniform(.75, 1.25); h = r.uniform(1.3, 2.6); q = r.uniform(.8, 1.25); clay = (.72, .47, .33)
        column(p, x, y, [(-.3, w * 1.6), (.2 * h, w * 1.35), (.4 * h, w * 1.05), (.52 * h, w * 1.15), (.64 * h, w * .95), (.86 * h, w * .8), (h, w * .86), (h + .1, w * 1.2), (h + .34 * q, w * 1.42), (h + .62 * q, w * 1.3), (h + .7 * q, w * 1.05), (h + .86 * q, w * 1.12), (h + 1.2 * q, w * .9), (h + 1.42 * q, w * .4)], 18, r.uniform(.72, .95), .035, clay, .3, r.uniform(0, 3)); p.rounds.append((x, y, w * 1.35))
    return p

def fins(seed=8):
    """Three upright slabs with round tops, after Park Avenue and the Fiery Furnace in Arches."""
    p = Piece(seed); r = p.r; slope(p, 15, 2.6, seed, 40)
    for k, (x, w, h) in enumerate(((-6.5, 8.5, 15), (.5, 7.5, 19), (6.8, 5.5, 11.5))):
        column(p, x, r.uniform(-1.5, 1.5), [(0, w * .78), (2.6, w * .7), (3, w * .62), (3.7, w * .68), (4.1, w * .6), (h * .45, w * .58), (h * .52, w * .6), (h * .7, w * .53), (h * .86, w * .48), (h * .94, w * .4), (h * .985, w * .26), (h, w * .1)], 30, .3, .012, RED, .15, .2 * k + 1.0, lambda z: BED if 2.6 < z < 4.3 else RED); p.rounds += [(x + .4 * d, d * 1.8, 2.4) for d in (-1, 1)]
    for _ in range(14): t = r.uniform(0, TAU); p.boulder((13 * r.uniform(.6, 1) * math.cos(t), 12 * r.uniform(.6, 1) * math.sin(t), .5), r.uniform(.4, 1.5), mix(RED, PALE, r.random() * .6), bevel=0)
    return p

def arch(seed=11):
    """A natural arch, 13 m wide and 10 m high inside, on worn feet."""
    p = Piece(seed); path, wide = [], []
    for k in range(19): t = math.pi * k / 18; path.append(V((-8.2 * math.cos(t) * (1 + .06 * math.sin(t * 3)), .5 * math.sin(t * 2), 11.2 * math.sin(t) ** .8 - .8))); wide.append(1.55 + 1.7 * abs(math.cos(t)) ** 2.4 + .3 * bumps(k * .5, seed))
    p.tube(path, wide, 18, RED, 'rock', False, True, lambda i, j: (1 + .24 * bumps(math.cos(TAU * j / 18) * 1.4, math.sin(TAU * j / 18) * 1.4 + i * .33, seed)) * (1 - .12 * abs(math.sin(TAU * j / 18 * 2))), lambda i, j: mix(mix(RED, PALE, clamp(.35 + bumps(i * .4, math.cos(TAU * j / 18), 2), 0, .8)), DARK, ease(bumps(i * .9, math.sin(TAU * j / 18) * 1.5, 7) * 2.2) * .5))
    for x in (-8.6, 8.6):
        column(p, x, 0, [(-1.5, 5.6), (0, 4.9), (.9, 4.1), (1.2, 4.3), (2, 3.3), (2.3, 3.4), (3, 2.2)], 22, .8, .04, BED); p.rounds.append((x, 0, 3.9))
    r = p.r
    for _ in range(12): p.boulder((r.uniform(-13, 13), r.choice([-1, 1]) * r.uniform(3, 7), .1), r.uniform(.3, 1.2), mix(RED, PALE, r.random() * .6), bevel=0)
    return p

def spires(seed=14):
    """Three thin needles on a cone of rubble, seen far away, after the Three Sisters in Monument Valley. 90 m high."""
    p = Piece(seed); slope(p, 75, 26, seed, 34, RED)
    for x, y, w, h in ((-26, 0, 8, 78), (0, 4, 6, 92), (17, -3, 5, 70)): column(p, x, y, [(16, w * 1.9), (24, w * 1.4), (27, w * 1.15), (h * .5, w), (h * .66, w * 1.02), (h * .8, w * .8), (h * .93, w * .7), (h, w * .4)], 14, .8, .01, RED, .2)
    return p

def pile(seed, n, size):
    """Fallen blocks that lie on each other."""
    p = Piece(seed); r = p.r; c = r.choice([RED, mix(RED, PALE, .5), mix(RED, BED, .4)])
    for k in range(n):
        s = size * (1 if k == 0 else r.uniform(.25, .7)); t = r.uniform(0, TAU); d = 0 if k == 0 else size * r.uniform(.75, 1.6); p.boulder((d * math.cos(t), d * math.sin(t), s * r.uniform(.2, .45)), s, mix(c, r.choice([PALE, BED]), r.uniform(0, .35)), r.uniform(1, 1.5), r.uniform(.6, 1), 11)
        if s > .55: p.rounds.append((d * math.cos(t), d * math.sin(t), s * 1.05))
    return p

def slabs(seed=21):
    """A split block and flat plates broken off a ledge."""
    p = Piece(seed); r = p.r
    for x, y, a, b, c, t in ((0, 0, 3.4, 2.1, .7, .1), (.5, -.3, 2.9, 1.7, .55, .25), (2.6, 1.5, 1.9, 1.3, .45, 1.1), (-2.4, 1.3, 1.6, 1, .4, 2)):
        z = .28 if x != .5 else .95; n = 9; edge = [V((a / 2 * math.cos(q) * r.uniform(.85, 1.12), b / 2 * math.sin(q) * r.uniform(.85, 1.12), 0)) for k in range(n) for q in [TAU * k / n]]; m = at(x, y, z, t) @ Matrix.Rotation(r.uniform(-.12, .12), 4, 'Y'); tone = mix(RED, PALE, r.uniform(.2, .7))
        rows = [[(m @ (e * f + V((0, 0, h))), mix(tone, BED, d)) for e in edge] for f, h, d in ((.93, -c / 2, .5), (1, -c * .36, .3), (.985, -c * .05, .5), (1.01, 0, .2), (1, c * .36, 0), (.93, c / 2, 0))]; p.skin(rows); p.face([q for q, _ in rows[-1]], tone, 'rock', True)
    p.rounds = [(0, 0, 1.6)]; return p

MAKE = {
    'cliff-long': lambda: wall(78, 26, 30, 11, 3, 3, 2, .72, 30), 'cliff-nose': lambda: wall(40, 30, 24, 9, 9, 2.7, 1, .8, 20, blocks=(3, 11)), 'cliff-broken': lambda: wall(56, 20, 19, 9, 17, 2.6, 2, .5, 24, blocks=(3, 10), bend=.24),
    'ledge': lambda: wall(26, 11, 5.5, 3, 23, 1.3, 1, .7, 14, .03, (1.5, 4), .18), 'mesa': lambda: wall(330, 130, 112, 95, 31, 9, 2, .9, 0, .04, (18, 60), .5, .2), 'butte': lambda: wall(105, 70, 135, 95, 37, 5, 1, .86, 0, .03, (10, 32), .42),
    'spires': spires, 'fins': fins, 'arch': arch, 'balanced': balanced, 'goblins-1': lambda: goblins(6, 2), 'goblins-2': lambda: goblins(16, 4),
    'rocks-1': lambda: pile(41, 1, 1.3), 'rocks-2': lambda: pile(42, 4, 1.1), 'rocks-3': lambda: pile(47, 7, 1.5), 'rocks-4': lambda: pile(44, 5, .55), 'rocks-5': lambda: pile(49, 2, 2.1), 'slabs': slabs,
}
