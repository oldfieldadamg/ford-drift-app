"""What people left in the desert: railway water tank, wind pump, cabins, mine, wagon, fences, an old truck. Which photos: docs/own-scenery.md."""
from shapes import *

WOOD, GREY, BUFF, TIN, IRON, RUST, STONE = (.42, .3, .2), (.53, .47, .4), (.72, .55, .34), (.62, .64, .65), (.2, .19, .19), (.47, .24, .13), (.6, .46, .36)
SHADOW = (.05, .045, .04)

def hoops(p, x, y, z0, z1, r0, r1, n, sides, colour=IRON):
    for k in range(n): h = (k + .5) / n; h = h ** 1.25; z = z0 + (z1 - z0) * h; r = r0 + (r1 - r0) * h + .03; p.tube([(x, y, z - .035), (x, y, z + .035)], [r, r], sides, p.shade(colour), 'metal', False)

def staves(p, x, y, z0, z1, r0, r1, n, colour, vary=.16):
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + .97) / n; c = p.shade(colour, vary); d = mix(c, (.2, .13, .09), .45); q = lambda r, t, z: (x + r * math.cos(t), y + r * math.sin(t), z); o = p.r.uniform(-.012, .012)
        p.face([q(r0 + o, a, z0), q(r0 + o, b, z0), q(r1 + o, b, z1), q(r1 + o, a, z1)], [d, d, c, c])

def cone(p, x, y, z, r, high, n, tiers, colour):
    """A shingled roof: rows that overlap."""
    for t in range(tiers):
        ra, rb = r * (1 - t / tiers) + .05, r * (1 - (t + 1) / tiers); za, zb = z + high * t / tiers, z + high * (t + 1) / tiers
        for i in range(n):
            a, b = (TAU * (i + e + t * .5) / n for e in (.01, .99)); j = p.r.uniform(-.03, .05); e = lambda q, h, w: V((x + q * math.cos(w), y + q * math.sin(w), h)); c = p.shade(colour, .22)
            u = [e(ra + j, za, a), e(ra + j, za, b), e(rb, zb + .04, b), e(rb, zb + .04, a)]; p.face(u, c); p.face([u[0] - V((0, 0, .06)), u[1] - V((0, 0, .06)), u[1], u[0]], mix(c, SHADOW, .5))
    p.tube([(x, y, z - .03), (x, y, z - .02)], [r, r], n, mix(colour, SHADOW, .5)); p.tube([(x, y, z + high - .1), (x, y, z + high + .5), (x, y, z + high + .62)], [.09, .07, .01], 6, IRON, 'metal')

def ladder(p, a, b, side, wide=.42, step=.34, colour=GREY):
    a, b, w = V(a), V(b), V(side).normalized() * wide / 2; n = int((b - a).length / step)
    for s in (-1, 1): p.beam(a + w * s, b + w * s, .06, .06, p.shade(colour))
    for k in range(1, n): q = a.lerp(b, k / n); p.beam(q - w, q + w, .04, .04, p.shade(colour))

def tank(seed=2):
    """Railway water tank: a wide buff tub with thin hoops on heavy timber bents, a low roof, a spout. After the tanks at Needleton and on the Durango & Silverton."""
    p = Piece(seed); H, R = 4.6, 2.75
    for x in (-2, -.67, .67, 2):
        for y in (-1.9, 0, 1.9):
            p.beam((x, y * 1.1, -.4), (x, y, H - .5), .32, .32, p.shade(WOOD), chamfer=.03); p.block((x, y * 1.1, .05), (.7, .7, .5), p.shade(STONE), 'rock', .06)
        p.beam((x, -2.75, H - .33), (x, 2.75, H - .33), .3, .36, p.shade(WOOD), chamfer=.03)
        p.beam((x + .19, -2.05, .5), (x + .19, 1.85, H - .7), .07, .2, p.shade(GREY)); p.beam((x - .19, 2.05, .5), (x - .19, -1.85, H - .7), .07, .2, p.shade(GREY))
    for y in (-2.1, 2.1): p.beam((-2, y, .5), (2, y * .95, H - .8), .2, .07, p.shade(GREY)); p.beam((2, y * 1.05, .5), (-2, y, H - .8), .2, .07, p.shade(GREY))
    for k in range(9): y = -2.6 + k * .65; h = math.sqrt(max(.2, 3 ** 2 - y * y)); p.beam((-h, y, H - .03), (h, y, H - .03), .16, .24, p.shade(WOOD))
    n = 30; staves(p, 0, 0, H + .1, H + 4.7, R, R * .955, n, BUFF); hoops(p, 0, 0, H + .1, H + 4.7, R, R * .955, 13, 24); cone(p, 0, 0, H + 4.68, R + .35, 1.15, 16, 4, (.4, .3, .22))
    ladder(p, (-1.1, -3.5, 0), (-1.1, -2.62, H + 4.8), (1, 0, 0)); p.beam((-1.1, -3.12, 4.2), (-1.1, -2.4, 4.4), .08, .08, GREY)
    y = -R; p.tube([(.7, y + .2, H + 1), (.7, y - .5, H + .95), (.7, y - 1.6, H + 1.6), (.7, y - 2.6, H + 2.5)], [.17, .19, .16, .14], 8, RUST, 'metal'); p.beam((.7, y, H + 4.2), (.7, y - 2.5, H + 2.5), .03, .03, IRON, 'metal'); p.beam((.1, y - .1, H + 4.5), (1.3, y - .1, H + 4.5), .14, .14, p.shade(WOOD))
    p.beam((1.9, -1.95, H + .2), (1.9, -1.95, H + 3.9), .05, .16, (.9, .88, .8)); p.block((1.9, -2, H + 2.6), (.24, .06, .3), (.7, .16, .1))
    p.boxes = [(0, 0, 2.4, 2.4, 0)]; return p

def tank_small(seed=4):
    """A ranch tank: legs that lean in, a small tub, a pointed roof."""
    p = Piece(seed); H, R = 5.4, 1.25; leg = lambda i, h: V((*[(1.55 - .6 * h / H) * s for s in ((1, 1), (-1, 1), (-1, -1), (1, -1))[i % 4]], h))
    for i in range(4):
        p.beam(leg(i, -.3), leg(i, H), .19, .19, p.shade(GREY), chamfer=.02)
        for a, b in ((.4, 2.7), (2.7, 5.1)): p.beam(leg(i, b), leg(i + 1, b), .12, .15, p.shade(GREY)); p.beam(leg(i, a), leg(i + 1, b), .05, .13, p.shade(WOOD)); p.beam(leg(i + 1, a), leg(i, b), .05, .13, p.shade(WOOD))
    for k in range(9): p.block((-1.4 + k * .35, 0, H + .1), (.32, 3 * p.r.uniform(.96, 1.04), .08), p.shade(GREY, .2))
    staves(p, 0, 0, H + .15, H + 2.5, R, R * .94, 18, (.5, .4, .3), .22); hoops(p, 0, 0, H + .15, H + 2.5, R, R * .94, 5, 18, RUST); cone(p, 0, 0, H + 2.5, R + .22, 1.1, 12, 3, (.45, .36, .28)); ladder(p, (0, -1.9, 0), (0, -1.45, H + .2), (1, 0, 0)); p.tube([(1.2, 0, H + .3), (1.7, 0, H + .3), (1.75, 0, H - .1), (1.75, 0, .2)], [.05] * 4, 6, IRON, 'metal')
    p.boxes = [(0, 0, 1.5, 1.5, 0)]; return p

def pump(seed=3, H=9.4):
    """The tower of a wind pump with the stock tank beside it; its wheel is a model of its own, because it turns. After the Aermotors of Texas and New Mexico."""
    p = Piece(seed); w = lambda h: 1.45 * (1 - h / H) ** 1.12 + .16; leg = lambda i, h: V((w(h) * (1, 1, -1, -1)[i % 4], w(h) * (1, -1, -1, 1)[i % 4], h)); lv = [0, 2, 3.8, 5.4, 6.8, 8.1, H]
    for i in range(4):
        for a, b in zip(lv, lv[1:]): p.beam(leg(i, a - .3 * (a == 0)), leg(i, b), .075, .075, p.shade(TIN), 'metal'); p.beam(leg(i, b), leg(i + 1, b), .05, .05, p.shade(TIN), 'metal'); p.beam(leg(i, a), leg(i + 1, b), .022, .022, IRON, 'metal'); p.beam(leg(i + 1, a), leg(i, b), .022, .022, IRON, 'metal')
        c = leg(i, 0); p.block((c.x, c.y, .02), (.4, .4, .3), p.shade(STONE), 'rock', .04)
    for k in range(4): p.block((-.48 + k * .32, 0, H - 1.05), (.27, 1.15, .05), p.shade(WOOD, .2))
    ladder(p, leg(0, .2) + V((.06, 0, 0)), leg(0, H - 1) + V((.06, 0, 0)), (0, 1, 0), .3, .42, TIN); p.beam((0, 0, .2), (0, 0, H), .04, .04, IRON, 'metal'); p.tube([(0, 0, 0), (0, 0, .8), (0, 0, 1)], [.13, .11, .05], 8, RUST, 'metal'); p.tube([(0, 0, .72), (1.9, 0, .72), (2.4, 0, .62)], [.045] * 3, 6, IRON, 'metal')
    p.block((0, .12, H + .22), (.36, .75, .42), p.shade(TIN), 'metal', .07); p.tube([(0, -.2, H + .22), (0, -.5, H + .22)], [.14, .1], 8, IRON, 'metal')
    p.beam((0, .4, H + .2), (0, 2.1, H + .2), .05, .08, IRON, 'metal'); t = [(1.25, .1), (2.75, .48), (2.9, .3), (2.9, -.3), (2.75, -.48), (1.25, -.1)]
    for x, o in ((.02, 1), (-.02, -1)): p.face([V((x, y, H + .2 + z)) for y, z in t][::o], [mix((.8, .81, .8), RUST, .25 if z < 0 else .05) for y, z in t][::o], 'metal'); p.face([V((x * 1.4, y, H + .2 + z)) for y, z in ((2.5, .41), (2.75, .48), (2.75, -.48), (2.5, -.41))][::o], (.62, .14, .1), 'metal')
    X, r, n = 3.7, 1.35, 22; p.tube([(X, 0, 0), (X, 0, .2), (X, 0, .23), (X, 0, .42), (X, 0, .45), (X, 0, .66)], [r, r, r + .03, r, r + .03, r], n, TIN, 'metal', False, tint=lambda i, j: mix(TIN, RUST, .5 if i == 0 else .12 * (j % 5 == 0))); p.tube([(X, 0, .66), (X, 0, .3)], [r - .03, r - .03], n, mix(TIN, IRON, .3), 'metal', False); p.tube([(X, 0, .46), (X, 0, .5)], [r - .04] * 2, n, (.14, .25, .25), 'glass')
    p.boxes = [(0, 0, 1.4, 1.4, 0)]; p.rounds = [(X, 0, r)]; return p

def wheel(seed=3):
    """Eighteen curved blades in two rims. It lies in x and z and turns about y."""
    p = Piece(seed); n = 18
    for i in range(n):
        q, b = (Matrix.Rotation(TAU * k / n, 4, 'Y') for k in (i, i + 1)); c = p.shade(mix(TIN, RUST, p.r.choice([0, 0, .08, .35])), .1)
        for u0, u1 in ((-1, 0), (0, 1)): t = lambda r, u: q @ V((u * .2 * (.4 + .6 * r / 1.55), .02 + u * .1 - .05 * (1 - abs(u)), r)); f = [t(.5, u0), t(.5, u1), t(1.55, u1), t(1.55, u0)]; p.face(f, c, 'metal'); p.face(f[::-1], mix(c, IRON, .2), 'metal')
        for r in (.68, 1.32): p.beam(q @ V((0, .1, r)), b @ V((0, .1, r)), .025, .045, IRON, 'metal')
        if i % 3 == 0: p.beam((0, 0, 0), q @ V((0, .1, 1.32)), .03, .03, IRON, 'metal')
    p.tube([(0, -.1, 0), (0, .16, 0)], [.12, .16], 8, IRON, 'metal'); return p

def logs(seed=5):
    """A settler's cabin: weathered logs that cross at the corners, a roof of poles and earth, a dark door. After Wolfe Ranch in Arches."""
    p = Piece(seed); r = p.r; W, D, H = 5.4, 4.6, 2.2; n = 9
    def log(a, b, rad): a, b = V(a), V(b); m = (a + b) / 2 + V((r.uniform(-.03, .03), r.uniform(-.03, .03), r.uniform(-.02, .02))); c = p.shade(GREY, .16); p.tube([a, m, b], [rad * r.uniform(.9, 1.1), rad, rad * r.uniform(.9, 1.1)], 7, c, tint=lambda i, j: mix(c, (.72, .66, .57), .35 * (j % 3 == 0)), smooth=False)
    for k in range(n):
        z = .14 + k * H / n; e = lambda: r.uniform(.2, .5)
        for y in (-D / 2, D / 2):
            if y < 0 and .1 < z < 1.95: log((-W / 2 - e(), y, z), (-.55, y, z), .135); log((.45, y, z), (W / 2 + e(), y, z), .135)
            else: log((-W / 2 - e(), y, z), (W / 2 + e(), y, z), .135)
        for x in (-W / 2, W / 2): log((x, -D / 2 - e(), z + .12), (x, D / 2 + e(), z + .12), .135)
    for s in (-1, 1): p.block((s * (W / 2 - .02) , 0, H / 2), (.06, D, H), SHADOW); p.block((0, s * (D / 2 - .02), H / 2), (W, .06, H), SHADOW)
    for x in (-.55, .45): p.beam((x, -D / 2 - .12, 0), (x, -D / 2 - .12, 1.95), .13, .16, p.shade(WOOD))
    p.beam((-.7, -D / 2 - .12, 2), (.6, -D / 2 - .12, 2), .15, .14, p.shade(WOOD)); [p.block((.62 + k * .2, -D / 2 - .32 - k * .09, .98), (.19, .05, 1.8 * r.uniform(.94, 1)), p.shade(GREY, .2), turn=-.42) for k in range(5)]
    for x in (-W / 2, 0, W / 2): p.face([(x, -D / 2, H), (x, D / 2, H), (x, 0, H + .75)], p.shade(GREY)); p.face([(x, -D / 2, H), (x, 0, H + .75), (x, D / 2, H)], p.shade(GREY))
    for s in (-1, 1):
        for k in range(14): x = -W / 2 - .35 + k * (W + .7) / 13; log((x, 0, H + .82), (x, s * (D / 2 + .55 + r.uniform(0, .2)), H - .1), .075)
    rows = []
    for j in range(5): f = j / 4 * 2 - 1; rows.append([(V((x, f * (D / 2 + .4), H + .98 - .85 * abs(f) + .1 * bumps(x * 1.3, f * 3, seed))), mix((.62, .43, .31), (.5, .44, .27), clamp(.5 + bumps(x, f * 2, 3)))) for i in range(9) for x in [-W / 2 - .3 + i * (W + .6) / 8]])
    p.skin(rows[::-1], 'rock', False); [p.boulder((W / 2 + .1 + r.uniform(0, .5), 1 + r.uniform(-.6, .6), .25 + k * .33), .42 - k * .02, STONE, 1.1, .6, 6, bevel=0) for k in range(7)]
    p.boxes = [(0, 0, W / 2 + .2, D / 2 + .2, 0)]; return p

def stone(seed=6):
    """A stone hut without its roof, one wall fallen. After the ruins at Sego Canyon."""
    p = Piece(seed); r = p.r; W, D = 6.2, 4.4
    def course(a, b, tops, doors=()):
        a, b = V(a), V(b); long = (b - a).length; way = (b - a).normalized(); turn = math.atan2(way.y, way.x); z = 0
        while z < 3.6:
            h = r.uniform(.24, .34); u = -r.uniform(0, .3)
            while u < long:
                w = r.uniform(.35, .85); m = u + w / 2; top_ = tops(m / long)
                if z + h * .6 < top_ and not any(d0 < m < d1 and z0 < z + h / 2 < z1 for d0, d1, z0, z1 in doors): q = a + way * m; p.block((q.x, q.y, z + h / 2), (w - .025, r.uniform(.42, .5), h - .025), p.shade(mix(STONE, (.68, .42, .3), r.random() * .7), .12), 'rock', 0, turn)
                u += w
            z += h
    g = lambda t: 2.5 + 1.3 * (1 - abs(2 * t - 1)); course((-W / 2, -D / 2, 0), (W / 2, -D / 2, 0), lambda t: 2.5 - 1.4 * max(0, t - .7) * 3, ((2.4, 3.4, 0, 2.05), (4.5, 5.3, 1, 1.8))); course((-W / 2, D / 2, 0), (-W / 2, -D / 2, 0), g); course((W / 2, -D / 2, 0), (W / 2, D / 2, 0), lambda t: .9 + 2.4 * t * t); course((W / 2, D / 2, 0), (-W / 2, D / 2, 0), lambda t: 2.5)
    p.beam((-.95, -D / 2, 2.15), (.55, -D / 2, 2.15), .5, .2, p.shade(WOOD)); p.beam((1.25, -D / 2, 1.9), (2.4, -D / 2, 1.9), .5, .16, p.shade(WOOD)); [p.beam((-W / 2 + .3 + k * .9, -D / 2, 2.5), (-W / 2 + .9 + k * 1.1, D / 2, 2.4 if k < 2 else .3), .14, .14, p.shade(GREY)) for k in range(4)]
    for _ in range(16): p.boulder((W / 2 + r.uniform(-1.6, 1.6), -D / 2 + r.uniform(-1.3, 1.5), .1), r.uniform(.15, .36), STONE, 1.2, .7, 6, bevel=0)
    p.boxes = [(-W / 2, 0, .3, D / 2, 0), (0, D / 2, W / 2, .3, 0), (0, -D / 2, W / 2, .3, 0), (W / 2, 0, .3, D / 2, 0)]; return p

def headframe(seed=7):
    """The hoist over a mine shaft: an A of heavy timber with two wheels on top, an ore bin beside it. After the Bullion Beck and Duchess mines."""
    p = Piece(seed); H = 11.5
    for x in (-1.3, 1.3):
        p.beam((x, 0, -.3), (x, 0, H), .36, .36, p.shade(WOOD), chamfer=.04); p.beam((x * 1.25, 6.4, -.3), (x, .3, H - .4), .36, .36, p.shade(WOOD), chamfer=.04); p.beam((x, -1.6, -.3), (x, -.2, H - 2), .28, .28, p.shade(WOOD), chamfer=.03)
        for h in (2.6, 5.2, 7.8): p.beam((x * (1 + .25 * (1 - h / H)), 6.4 * (1 - h / H), h), (x, 0, h), .2, .24, p.shade(GREY)); p.beam((x * (1 + .25 * (1 - h / H)), 6.4 * (1 - h / H), h), (x, 0, h + 2.4), .16, .2, p.shade(GREY))
    for h in (2.6, 5.2, 7.8, 10.2, H): p.beam((-1.75, 0, h), (1.75, 0, h), .28, .3, p.shade(WOOD), chamfer=.03)
    for a, b in ((2.6, 5.2), (5.2, 7.8), (7.8, 10.2)): p.beam((-1.3, -.2, a), (1.3, -.2, b), .06, .2, p.shade(GREY)); p.beam((1.3, -.26, a), (-1.3, -.26, b), .06, .2, p.shade(GREY))
    for x in (-.55, .55):
        for k in range(16): a, b = TAU * k / 16, TAU * (k + 1) / 16; e = lambda t, r: (x, r * math.cos(t), H + .95 + r * math.sin(t)); p.beam(e(a, .85), e(b, .85), .14, .1, IRON, 'metal'); (k % 4 == 0) and p.beam(e(a, .1), e(a, .82), .05, .05, RUST, 'metal')
        p.beam((x, .85, H + .95), (x, 12, 1), .035, .035, IRON, 'metal')
    p.tube([(-1.2, 0, H + .95), (1.2, 0, H + .95)], [.09, .09], 8, IRON, 'metal'); [p.beam((x, -.6, H + .15), (x, 1, H + .15), .24, .24, p.shade(WOOD)) for x in (-1.1, 1.1)]; [p.block((-1.5 + k * .33, -1, 5.3), (.3, 1.3, .06), p.shade(GREY, .2)) for k in range(10)]
    for y in (-3.4, -5.6):  # the bin
        for x in (-1.5, 1.5): p.beam((x, y, -.3), (x, y, 4.6), .26, .26, p.shade(WOOD), chamfer=.03)
    for k in range(9):
        for s in (-1, 1): p.block((s * 1.5, -4.5, 2 + k * .3), (.07, 2.4, .28), p.shade(GREY, .2)); p.block((0, -4.5 + s * 1.12, 2 + k * .3), (3, .07, .28), p.shade(GREY, .2))
    p.block((0, -4.5, 4.2), (2.9, 2.2, .1), (.5, .38, .3), 'rock'); p.face([(-.6, -5.7, 1.7), (.6, -5.7, 1.7), (.6, -6.6, 1), (-.6, -6.6, 1)], RUST, 'metal'); p.face([(-.6, -5.7, 1.7), (-.6, -6.6, 1), (.6, -6.6, 1), (.6, -5.7, 1.7)], RUST, 'metal')
    p.boxes = [(0, -4.5, 1.7, 1.4, 0), (0, 0, 1.6, .6, 0), (-1.6, 6.3, .35, .35, 0), (1.6, 6.3, .35, .35, 0)]; return p

def spokes(p, c, r, axle, n=12, wide=.09, colour=WOOD):
    """A wooden wheel with an iron tyre. axle: its direction."""
    c, d = V(c), V(axle).normalized(); u = d.cross(V((0, 0, 1))).normalized(); w = d.cross(u); e = lambda t, q: c + (u * math.cos(t) + w * math.sin(t)) * q
    for k in range(n * 2): a, b = TAU * k / n / 2, TAU * (k + 1) / n / 2; p.beam(e(a, r - .06), e(b, r - .06), wide, .1, p.shade(colour), up=d); p.beam(e(a, r), e(b, r), wide * 1.1, .02, RUST, 'metal', up=d)
    for k in range(n): t = TAU * k / n; p.beam(e(t, .1), e(t, r - .1), .045, .045, p.shade(colour))
    p.tube([c - d * .16, c + d * .16], [.12, .1], 8, p.shade(colour))

def wagon(seed=8):
    """A freight wagon that has stood outside for a century, one wheel off."""
    p = Piece(seed); r = p.r
    for k in range(5):
        for s in (-1, 1): p.block((0, s * .62, 1.12 + k * .19), (3.5, .05, .17), p.shade((.5, .4, .32), .2))
    for x in (-1.73, 1.73): [p.block((x, 0, 1.12 + k * .19), (.05, 1.24, .17), p.shade((.5, .4, .32), .2)) for k in range(4)]
    for x in (-1.5, -.5, .5, 1.5): [p.beam((x, s * .68, .95), (x, s * .74, 2.12), .06, .07, IRON, 'metal') for s in (-1, 1)]
    [p.block((0, -.5 + k * .2, 1), (3.5, .18, .05), p.shade(GREY, .2)) for k in range(6)]; p.beam((-2, 0, .82), (2.2, 0, .82), .14, .16, p.shade(WOOD))
    for x, q in ((-1.3, .62), (1.25, .5)): p.beam((x, -.95, q), (x, .95, q), .14, .18, p.shade(WOOD)); p.beam((x, -.6, .85), (x, .6, .85), .16, .16, p.shade(WOOD)); [spokes(p, (x, s * .88, q), q, (0, 1, 0)) for s in (-1, 1) if (x, s) != (1.25, -1)]
    spokes(p, (2.1, -1.35, .3), .5, (.3, 1, 1.4)); p.beam((2.1, 0, .8), (4.9, .2, .12), .09, .1, p.shade(WOOD)); p.beam((3, -.5, .55), (3, .6, .55), .08, .08, p.shade(WOOD)); p.boxes = [(0, 0, 1.9, .95, 0)]; return p

def cart(seed=9):
    """An ore cart on a few metres of narrow track."""
    p = Piece(seed); [p.beam((-2.6 + k * .62, -.55, .04), (-2.6 + k * .62, .55 + p.r.uniform(0, .15), .04), .17, .12, p.shade(GREY, .2)) for k in range(9)]; [p.beam((-2.8, s * .3, .14), (2.8, s * .3, .14), .05, .09, RUST, 'metal') for s in (-1, 1)]
    a = [(-.62, -.42), (.62, -.42), (.62, .42), (-.62, .42)]; q = lambda i, z, f: V((a[i % 4][0] * f, a[i % 4][1] * f, z))
    for i in range(4): c = p.shade(RUST); f = [q(i, .45, .8), q(i + 1, .45, .8), q(i + 1, 1.15, 1.1), q(i, 1.15, 1.1)]; p.face(f, [mix(c, IRON, .4)] * 2 + [c] * 2, 'metal'); p.face([v * .985 for v in f][::-1], mix(c, IRON, .5), 'metal'); p.beam(q(i, 1.16, 1.11), q(i + 1, 1.16, 1.11), .06, .06, IRON, 'metal')
    p.block((0, 0, .4), (1.15, .5, .1), IRON, 'metal'); [p.tube([(x, y - .04, .3), (x, y + .04, .3)], [.16, .16], 10, IRON, 'metal') for x in (-.36, .36) for y in (-.3, .3)]; [p.boulder((p.r.uniform(-.45, .45), p.r.uniform(-.28, .28), 1.02), p.r.uniform(.14, .25), (.55, .4, .3), bevel=0, cuts=6) for _ in range(9)]
    p.boxes = [(0, 0, .7, .5, 0)]; return p

def fence(seed=1, long=9):
    """Three cedar posts and four strands of wire; the pieces stand end to end."""
    p = Piece(seed); r = p.r; tops = []
    for k in range(4 if False else 3):
        x = -long / 2 + k * long / 3; lean = V((r.uniform(-.08, .08), r.uniform(-.08, .08), 0)); h = r.uniform(1.25, 1.5); c = p.shade(GREY, .15); p.tube([(x, 0, -.3), V((x, r.uniform(-.03, .03), h * .5)) + lean * .5, V((x, 0, h)) + lean], [.085, .075, .06], 6, c, smooth=False)
        if k == 1: tops += [(x + 1.5, .7), ]; p.tube([(x + 1.5, 0, .1), (x + 1.52, 0, 1.15)], [.025, .02], 4, c)
    for h in (.35, .62, .89, 1.14):
        for k in range(3): x = -long / 2 + k * long / 3; p.beam((x, .08, h), (x + long / 6, .08, h - .035), .012, .012, IRON, 'metal'); p.beam((x + long / 6, .08, h - .035), (x + long / 3, .08, h), .012, .012, IRON, 'metal')
    return p

def ranch(seed=2):
    """The gate of a ranch: two tall poles, a beam, a plank that swings from chains, steer horns."""
    p = Piece(seed); W, H = 6.4, 4.9; c = p.shade(WOOD)
    for s in (-1, 1): p.tube([(s * W / 2, 0, -.4), (s * W / 2 * 1.005, .02, 2.4), (s * W / 2, 0, H)], [.19, .17, .15], 9, c, tint=lambda i, j: mix(c, GREY, .5 * (j % 3 == 0))); [p.boulder((s * W / 2 + p.r.uniform(-.4, .4), p.r.uniform(-.4, .4), .1), .3, STONE, 1.1, .7, 6, bevel=0) for _ in range(5)]
    p.tube([(-W / 2 - .7, 0, H - .1), (0, 0, H - .06), (W / 2 + .6, 0, H - .08)], [.14, .15, .13], 9, c); p.beam((-1.5, 0, H - .1), (-1.5, 0, H - .75), .03, .03, IRON, 'metal'); p.beam((1.5, 0, H - .1), (1.5, 0, H - .75), .03, .03, IRON, 'metal'); p.block((0, 0, H - 1.05), (3.6, .09, .62), p.shade(GREY)); p.sheet('ranch', [(-1.7, -.055, H - 1.32), (1.7, -.055, H - 1.32), (1.7, -.055, H - .78), (-1.7, -.055, H - .78)], 0, False); p.sheet('ranch', [(1.7, .055, H - 1.32), (-1.7, .055, H - 1.32), (-1.7, .055, H - .78), (1.7, .055, H - .78)], 0, False)
    for s in (-1, 1): p.tube([(0, 0, H + .25), (s * .35, 0, H + .28), (s * .7, 0, H + .42), (s * .85, 0, H + .72)], [.07, .065, .05, .01], 6, (.86, .8, .68))
    p.block((0, -.02, H + .22), (.2, .14, .34), (.84, .78, .68), 'plain', .04); p.rounds = [(-W / 2, 0, .3), (W / 2, 0, .3)]; return p

def pole(seed=3, arms=2):
    """A telegraph pole of a line long out of use, with ends of wire hanging down."""
    p = Piece(seed); r = p.r; H = 7.4; c = p.shade((.4, .31, .23)); lean = r.uniform(-.35, .35); top_ = V((lean, 0, H)); p.tube([(0, 0, -.4), (lean * .4, .03, H * .5), top_], [.15, .125, .1], 8, c, tint=lambda i, j: mix(c, GREY, .5 * (j % 3 == 0)))
    for k in range(arms):
        z = H - .35 - k * .55; x = lean * z / H; tilt = r.uniform(-.06, .06) * (1 + k); p.beam((x - .1, -1.15, z - tilt), (x - .1, 1.15, z + tilt), .09, .12, p.shade(GREY)); [p.beam((x - .1, s * .55, z), (x, 0, z - .5), .03, .04, IRON, 'metal') for s in (-1, 1)]
        for y in (-1, -.6, .6, 1):
            if r.random() < .8: p.tube([(x - .1, y, z + .05), (x - .1, y, z + .2), (x - .1, y, z + .24)], [.05, .055, .02], 6, r.choice([(.35, .6, .58), (.85, .86, .82)]), 'glass')
            if r.random() < .3: q = V((x - .1, y, z + .12)); [p.beam(q + V((.25 * j * r.uniform(.6, 1), .04 * j, -.9 * j ** 1.3)), q + V((.25 * (j + 1), .04 * (j + 1), -.9 * (j + 1) ** 1.3)), .014, .014, IRON, 'metal') for j in range(3)]
    p.rounds = [(0, 0, .22)]; return p

def pickup(seed=4, colour=(.34, .44, .4)):
    """A farm truck from about 1940, own design: round mudguards, a split windscreen, rust, no tyres left at the back."""
    p = Piece(seed); r = p.r
    def coat(q): k = bumps(q[0] * 1.4 + seed, q[1] * 1.4, q[2] * 2); return mix(colour, RUST, clamp(.55 + 1.3 * k - (q[2] - 1) * .25, 0, 1))
    def hull(rows, closed=False):  # rows of points across the body from one side to the other
        for a, b in zip(rows, rows[1:]):
            for k in range(len(a) - 1): f = [a[k], a[k + 1], b[k + 1], b[k]]; p.face(f, [coat(q) for q in f], 'metal', True)
    arc = lambda x, w, z0, z1, n=8, e=2.6: [V((x, w * math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)), z0 + (z1 - z0) * abs(math.sin(t)) ** (2 / e))) for k in range(n + 1) for t in [math.pi * k / n]]
    nose = [arc(2.32, .3, .62, 1.12), arc(2.25, .38, .6, 1.24), arc(1.9, .44, .6, 1.3), arc(1.3, .54, .6, 1.36), arc(1.02, .66, .6, 1.4)]; hull(nose); p.face(nose[0], coat(nose[0][4]), 'metal'); [p.beam((2.335 - abs(k) * .01, k * .07, .68), (2.31, k * .07, 1.1 - abs(k) * .03), .025, .03, TIN, 'metal') for k in range(-3, 4)]
    cab = [arc(1.02, .72, .6, 1.4, e=5), arc(.78, .7, .6, 1.86, e=5), arc(.55, .68, .6, 1.93, e=4), arc(-.25, .68, .6, 1.95, e=4), arc(-.45, .7, .6, 1.84, e=5)]; hull(cab); p.face(cab[-1][::-1], coat(cab[-1][4]), 'metal'); p.face(cab[0], coat(cab[0][4]), 'metal')
    for s in (-1, 1): p.face([(1.02, s * .05, 1.43), (1.02, s * .6, 1.43), (.82, s * .55, 1.78), (.82, s * .05, 1.78)][::s], (.07, .08, .09), 'glass'); p.face([(.72, s * .735, 1.4), (.7, s * .72, 1.76), (-.2, s * .72, 1.78), (-.25, s * .735, 1.4)][::s], (.06, .06, .07), 'glass'); p.beam((.74, s * .74, .7), (.74, s * .74, 1.4), .015, .015, IRON, 'metal'); p.beam((-.3, s * .74, .7), (-.3, s * .74, 1.4), .015, .015, IRON, 'metal')
    p.block((-.46, 0, 1.58), (.03, .8, .26), (.06, .06, .07), 'glass')
    for s in (-1, 1):
        for x0, x1, R in ((1.02, 2.3, .52), (-2.15, -1.05, .5)):  # mudguards
            m = (x0 + x1) / 2; rows = [[V((m + (x1 - x0) / 2 * 1.08 * math.cos(t) * k, s * y, .42 + R * math.sin(t) * k + .06)) for y, k in ((.42, 1), (.66, 1), (.84, .95), (.88, .82))] for j in range(9) for t in [math.pi * j / 8]]
            for a, b in zip(rows, rows[1:]):
                for k in range(3): f = [a[k], a[k + 1], b[k + 1], b[k]]; p.face(f[::s], [coat(q) for q in f][::s], 'metal', True); p.face(f[::-s], IRON, 'metal', True)
        p.tube([(2.2, s * .6, 1.02), (2.32, s * .6, 1.03), (2.42, s * .6, 1.03)], [.07, .13, .12], 10, coat((2.2, s, 1)), 'metal'); p.tube([(2.42, s * .6, 1.03), (2.44, s * .6, 1.03)], [.1, .09], 10, (.75, .75, .7), 'glass'); p.block((-.1, s * .8, .46), (2, .26, .05), coat((0, s, .4)), 'metal')
        p.tube([(1.66, s * .62, .33), (1.66, s * .82, .33)], [.36, .36], 14, (.1, .095, .09)); p.tube([(1.66, s * .8, .33), (1.66, s * .84, .33)], [.2, .16], 10, RUST, 'metal'); p.tube([(-1.6, s * .62, .2), (-1.6, s * .78, .2)], [.21, .21], 12, RUST, 'metal')
        for k in range(3): p.block((-1.42, s * .66, .86 + k * .2), (1.9, .04, .18), p.shade(GREY, .2))
        p.beam((2.52, s * .85, .55), (2.5, 0, .55), .05, .14, TIN, 'metal')
    p.block((-1.42, 0, .74), (1.95, 1.3, .06), p.shade(WOOD)); p.block((-2.36, 0, .98), (.04, 1.3, .44), coat((-2.3, 0, 1)), 'metal'); p.boxes = [(0, 0, 2.4, .85, 0)]; return p

def skull(seed=5):
    """A steer's skull with long horns on a post."""
    p = Piece(seed); bone = (.88, .83, .72); c = p.shade(GREY); p.tube([(0, 0, -.3), (.03, 0, 1.4)], [.09, .075], 7, c, smooth=False); rows = [(1.62, .13, .1), (1.5, .17, .13), (1.36, .13, .12), (1.2, .08, .09), (1.02, .085, .07), (.97, .05, .03)]
    p.skin([[(V((w * math.cos(t), -.12 - d * math.sin(t), z)), mix(bone, (.6, .5, .4), .5 * (j % 3 == 0))) for j in range(10) for t in [TAU * j / 10]] for z, w, d in rows][::-1], 'plain')
    for s in (-1, 1): p.tube([(s * .1, -.12, 1.56), (s * .32, -.12, 1.54), (s * .62, -.14, 1.6), (s * .84, -.16, 1.78), (s * .92, -.17, 1.94)], [.055, .05, .042, .028, .006], 7, bone, tint=lambda i, j: mix(bone, (.3, .24, .2), i / 5)); p.block((s * .1, -.235, 1.44), (.075, .04, .08), SHADOW)
    p.rounds = [(0, 0, .14)]; return p

def barrels(seed=6):
    p = Piece(seed); r = p.r
    for x, y, lie in ((0, 0, 0), (.72, .2, 0), (.3, -.75, 1)):
        m = at(x, y, .33 if lie else 0, r.uniform(0, 3)) @ Matrix.Rotation(math.pi / 2 * lie, 4, 'X') @ Matrix.Translation((0, 0, -.45 if lie else 0)); c = p.shade(WOOD, .1); z = [0, .2, .45, .7, .9]; w = [.27, .32, .34, .32, .27]
        for i in range(4):
            for j in range(14): a, b = TAU * j / 14, TAU * (j + 1) / 14; k = p.shade(c, .12); p.face([m @ V((q * math.cos(t), q * math.sin(t), h)) for q, h, t in ((w[i], z[i], a), (w[i], z[i], b), (w[i + 1], z[i + 1], b), (w[i + 1], z[i + 1], a))], k, 'plain')
        for h, q in ((.08, .292), (.28, .333), (.62, .333), (.82, .292)): p.tube([m @ V((0, 0, h - .03)), m @ V((0, 0, h + .03))], [q + .01, q + .01], 14, RUST, 'metal', False)
        for h, o in ((.86, 1), (.04, -1)): p.face([m @ V((.28 * math.cos(TAU * j / 14), .28 * math.sin(TAU * j / 14), h)) for j in range(14)][::o], mix(c, SHADOW, .3))
    p.rounds = [(.3, -.1, .75)]; return p

def crates(seed=7):
    p = Piece(seed); r = p.r
    for x, y, z, s, t in ((0, 0, 0, .8, .1), (.95, .2, 0, .7, .6), (.1, .05, .8, .62, .5)):
        m = at(x, y, z + s / 2, t); p.box(m, (s * .94, s * .94, s * .94), mix(WOOD, SHADOW, .4))
        for a in range(3):
            for o in (-1, 1): q = m @ [Matrix.Identity(4), Matrix.Rotation(math.pi / 2, 4, 'Z'), Matrix.Rotation(math.pi / 2, 4, 'Y')][a]; [p.box(q @ Matrix.Translation((o * s * .48, (k - 1.5) * s * .25, 0)), (.03, s * .235, s), p.shade(BUFF, .2)) for k in range(4)]; [p.box(q @ Matrix.Translation((o * s * .5, 0, u * s * .42)), (.03, s, s * .13), p.shade(WOOD)) for u in (-1, 1)]
    p.boxes = [(.45, .1, .95, .6, .1)]; return p

def trough(seed=8):
    """A hitching rail and a trough hollowed out of planks."""
    p = Piece(seed); [p.block((0, s * .36, .42), (2.4, .07, .44), p.shade(GREY)) for s in (-1, 1)]; [p.block((s * 1.17, 0, .42), (.07, .7, .44), p.shade(GREY)) for s in (-1, 1)]; p.block((0, 0, .52), (2.3, .68, .04), (.14, .25, .25), 'glass'); [p.beam((x, -.42, .1), (x, .42, .1), .18, .2, p.shade(WOOD)) for x in (-.8, .8)]
    [p.tube([(x, 1.3, -.3), (x, 1.3, 1.15)], [.08, .07], 7, p.shade(GREY)) for x in (-1.3, 1.3)]; p.tube([(-1.6, 1.3, 1.05), (0, 1.32, 1), (1.6, 1.3, 1.05)], [.06, .055, .06], 7, p.shade(GREY)); p.boxes = [(0, 0, 1.25, .42, 0)]; return p

MAKE = {'tank': tank, 'tank-small': tank_small, 'pump': pump, 'pump-wheel': wheel, 'cabin-logs': logs, 'cabin-stone': stone, 'headframe': headframe, 'cart': cart, 'wagon': wagon, 'fence-1': fence, 'fence-2': lambda: fence(5), 'ranch': ranch, 'pole-1': pole, 'pole-2': lambda: pole(9, 1), 'pole-3': lambda: pole(12, 2),
        'pickup': pickup, 'skull': skull, 'barrels': barrels, 'crates': crates, 'trough': trough}
