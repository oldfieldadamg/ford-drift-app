"""What the miners left in the San Juan Mountains of Colorado: a mill that steps down its slope, ore bins, houses of grey boards, a mine mouth, tram towers, and the white power house above Bridal Veil Falls. Which photos: docs/own-scenery.md. Metres; the front, which is downhill, looks towards -y."""
from shapes import *
import camp
from camp import GREY, IRON, SHADOW

BOARD, BROWN, TIN, RUST = (.4, .335, .275), (.33, .235, .17), (.5, .49, .48), (.46, .25, .15)
WASTE, STONE, WHITE, SLATE, BRICK, CONCRETE = (.7, .61, .45), (.46, .41, .39), (.86, .86, .83), (.36, .4, .45), (.45, .25, .18), (.62, .6, .55)

def boards(p, a, b, low, high, colour, gaps=.06, holes=(), wide=.3, slope=None):
    """A wall of upright boards from a to b, some of them missing. holes: (from, to, low, high) along it: dark openings. slope(t): the height of its top at t, 0 to 1."""
    a, b = V(a), V(b); long = (b - a).length; way = (b - a).normalized(); out = V((way.y, -way.x, 0)); n = max(1, round(long / wide)); w = long / n
    top = slope or (lambda t: high)
    for k in range(n):
        if p.r.random() < gaps: continue
        t0, t1 = k / n, (k + .96) / n; q = lambda t, z, o=0: a + way * (long * t) + V((0, 0, z)) + out * o; c = p.shade(colour, .2); d = mix(c, (.2, .15, .12), .4); m = (t0 + t1) / 2 * long
        cuts = [h for h in holes if h[0] < m < h[1]]; parts = [(low - p.r.uniform(0, .1), 1)] if not cuts else [(low, 0), (cuts[0][3], 1)]
        for z, last in parts:
            z1, z2 = (top(t0), top(t1)) if last else (cuts[0][2],) * 2
            if min(z1, z2) - z > .05: o = p.r.uniform(0, .03); p.face([q(t0, z, o), q(t1, z, o), q(t1, z2, o), q(t0, z1, o)], [d, d, c, c])
    for f, t, z0, z1 in holes:
        for x, y in ((f, t),): p.beam(a + way * x + V((0, 0, z1)) + out * .05, a + way * y + V((0, 0, z1)) + out * .05, .08, .12, p.shade(GREY)); [p.beam(a + way * u + V((0, 0, z0)) + out * .05, a + way * u + V((0, 0, z1)) + out * .05, .08, .1, p.shade(GREY)) for u in (x, y)]

def roof(p, a, b, c, d, colour, rows=None, holes=.05, kind='ribbed'):
    """Sheets of tin on a slope: a, b along the eaves, c, d along the ridge above b and a. Some are rusty, some are gone."""
    a, b, c, d = map(V, (a, b, c, d)); n = max(2, round((b - a).length / .9)); m = rows or max(1, round((d - a).length / 2.4)); up = (b - a).cross(d - a).normalized()
    for i in range(n):
        for j in range(m):
            if p.r.random() < holes: continue
            q = lambda u, v: (a.lerp(b, u)).lerp(d.lerp(c, u), v) + up * (.02 + .03 * (m - j)); rust = p.r.random() ** 2; col = p.shade(mix(colour, RUST, rust * .85), .1)
            f = [q(i / n, j / m), q((i + 1.02) / n, j / m), q((i + 1.02) / n, (j + 1.04) / m), q(i / n, (j + 1.04) / m)]; p.face(f, [mix(col, RUST, .3)] * 2 + [col] * 2, 'metal'); p.face(f[::-1], mix(col, SHADOW, .5))

def house(p, x, y, w, d, low, high, ridge, colour, along='x', tin=TIN, holes=(), gaps=.05, over=.35, dark=True):
    """A gabled building of boards. holes: { side: openings } for 'front', 'back', 'left', 'right'."""
    holes = dict(holes); X, Y = w / 2, d / 2; gx = along == 'x'
    gable = lambda t: high + (ridge - high) * (1 - abs(2 * t - 1))
    boards(p, (x - X, y - Y, 0), (x + X, y - Y, 0), low, high, colour, gaps, holes.get('front', ()), slope=None if gx else gable)
    boards(p, (x + X, y + Y, 0), (x - X, y + Y, 0), low, high, colour, gaps, holes.get('back', ()), slope=None if gx else gable)
    boards(p, (x + X, y - Y, 0), (x + X, y + Y, 0), low, high, colour, gaps, holes.get('right', ()), slope=gable if gx else None)
    boards(p, (x - X, y + Y, 0), (x - X, y - Y, 0), low, high, colour, gaps, holes.get('left', ()), slope=gable if gx else None)
    if dark:  # what is seen through gaps and doors
        p.block((x, y, (low + high) / 2), (w - .16, d - .16, high - low - .1), SHADOW)
    for sx in (-1, 1):
        for sy in (-1, 1): p.beam((x + sx * X, y + sy * Y, low - .3), (x + sx * X, y + sy * Y, high), .16, .16, p.shade(GREY))
    if gx:
        A = X + over
        for s in (-1, 1): e = ridge - (ridge - high) * (Y + over) / Y; f = [(x - A, y + s * (Y + over), e), (x + A, y + s * (Y + over), e), (x + A, y, ridge), (x - A, y, ridge)]; roof(p, *(f if s < 0 else (f[1], f[0], f[3], f[2])), tin)
    else:
        A = Y + over
        for s in (-1, 1): e = ridge - (ridge - high) * (X + over) / X; f = [(x + s * (X + over), y - A, e), (x + s * (X + over), y + A, e), (x, y + A, ridge), (x, y - A, ridge)]; roof(p, *(f if s > 0 else (f[1], f[0], f[3], f[2])), tin)

def slab(p, at_, size, colour, wide=1.25, high=.5):
    """A stone of few faces: seven uneven sides, a smaller top. For stacks and walls, where there are many."""
    r = p.r; t0 = r.uniform(0, TAU); x, y, z = at_; ring = lambda f, dz: [V((x + math.cos(t0 + TAU * k / 7) * size * wide * f * e, y + math.sin(t0 + TAU * k / 7) * size * f * e, z + dz * size * high)) for k, e in enumerate(edge)]
    edge = [r.uniform(.82, 1.12) for _ in range(7)]; a, b, c = ring(.8, -1), ring(1, r.uniform(-.1, .3)), ring(.7, 1); col = p.shade(colour, .16); dark = mix(col, SHADOW, .35)
    for k in range(7):
        n = (k + 1) % 7; p.face([a[k], a[n], b[n], b[k]], [dark, dark, col, col], 'rock'); p.face([b[k], b[n], c[n], c[k]], col, 'rock')
    p.face(c, mix(col, (.75, .72, .68), .15), 'rock')

def heap(p, x, y, wide, long, high, colour=WASTE, seed=3):
    """Waste rock tipped over the edge: a smooth yellowish cone, steeper in front."""
    rows = []
    for j in range(7):
        f = j / 6; rows.append([(V((x + math.cos(t) * wide * (1 - f * .86) * (1 + .1 * bumps(math.cos(t) * 2, math.sin(t) * 2, seed)), y + math.sin(t) * long * (1 - f * .8), high * f ** .92 - .25)), p.shade(mix(colour, (.5, .36, .24), clamp(.3 + .8 * bumps(math.cos(t) * 3, math.sin(t) * 3, f * 2 + seed), 0, .8)), .05)) for k in range(16) for t in [TAU * k / 16]])
    p.skin(rows, 'rock'); p.face([q for q, _ in rows[-1]], [c for _, c in rows[-1]], 'rock')

def mill(seed=21):
    """A stamp mill in four steps down the slope, its ground falls 9 m from back to front. After the mills at Animas Forks and the Frisco Mill."""
    p = Piece(seed); W = 11
    for k, (y, d, foot, wall, w) in enumerate(((9, 7, 7, 5, 7.5), (3, 6.5, 3.6, 5.2, W), (-3.4, 6.5, .4, 5, W), (-9.4, 5.6, -2.4, 4.4, W - 1.6))):
        w0 = [(1.2, 2.2, foot + 1.6, foot + 2.9), (4, 5, foot + 1.6, foot + 2.9), (7, 8, foot + 1.6, foot + 2.9)]
        house(p, 0 if k else -1, y, w, d, foot, foot + wall * .72, foot + wall * 1.08, mix(BOARD, BROWN, .25 * k), 'x', holes={'front': [h for h in w0 if h[1] < w], 'right': [(1.6, 2.7, foot + 1, foot + 2.5), (3.6, 4.6, foot + 1, foot + 2.5)], 'left': [(2, 3.4, foot, foot + 2.4)]}, gaps=.05 + .02 * k)
        p.block((0, y, foot - 1.4), (w - .3, d - .3, 2.8), p.shade(STONE), 'rock')  # walls of field stone under it
    for x in (-3.4, -1.2, 1.2, 3.4): p.beam((x, -12.6, -5), (x, -12.6, -.4), .3, .3, p.shade(BROWN)); p.beam((x, -12.6, -4.6), (x, -14.8, -5.2), .22, .22, p.shade(BROWN))
    p.beam((-3.9, -12.6, -.5), (3.9, -12.6, -.5), .3, .3, p.shade(BROWN)); p.face([(-1.2, -12.2, -1), (1.2, -12.2, -1), (1.2, -14.4, -2.6), (-1.2, -14.4, -2.6)], RUST, 'metal'); p.face([(-1.2, -14.4, -2.62), (1.2, -14.4, -2.62), (1.2, -12.2, -1.02), (-1.2, -12.2, -1.02)], RUST, 'metal')
    p.tube([(3.4, 4, 9), (3.4, 4, 13.5)], [.32, .3], 9, RUST, 'metal')
    p.boxes = [(0, 0, W / 2, 12.4, 0)]; return p

def orebin(seed=22):
    """An ore bin on a frame of heavy timber beside the road, its chutes over where the wagons stood; the sloping deck of the tram behind it. After the one at Animas Forks."""
    p = Piece(seed); W, D = 6.6, 3.4
    for x in (-3.1, -1, 1, 3.1):
        for y in (-D / 2, D / 2): p.beam((x, y, -1.5), (x, y, 6.6 if y > 0 else 5.6), .3, .3, p.shade(BROWN), chamfer=.03)
        p.beam((x, -D / 2, .4), (x, D / 2, 2.4), .16, .2, p.shade(BROWN)); p.beam((x, D / 2, 5.8), (x * 1.02, D / 2 + 3.6, .2), .22, .24, p.shade(BROWN))
    for k in range(10):
        z = 2.7 + k * .3
        for s in (-1, 1): p.block((s * W / 2 * .98, 0, z), (.09, D, .28), p.shade(BROWN, .22))
        for s in (-1, 1):
            if p.r.random() > .1: p.block((0, s * D / 2 * .94, z), (W, .09, .28), p.shade(BROWN, .22))
    p.face([(-3, -1.5, 2.8), (3, -1.5, 2.8), (3, 1.5, 4.9), (-3, 1.5, 4.9)], p.shade(BROWN)); p.beam((-3.6, -D / 2 - .1, 5.7), (3.6, -D / 2 - .1, 5.7), .26, .3, p.shade(BROWN)); p.beam((-3.6, D / 2, 6.7), (3.6, D / 2, 6.7), .26, .3, p.shade(BROWN))
    for x in (-2, 0, 2):
        f = [(x - .5, -D / 2 - .05, 2.9), (x + .5, -D / 2 - .05, 2.9), (x + .42, -D / 2 - 1.1, 2.1), (x - .42, -D / 2 - 1.1, 2.1)]; p.face(f, RUST, 'metal'); p.face(f[::-1], mix(RUST, IRON, .4), 'metal'); [p.beam((x + s * .5, -D / 2 - .05, 3.1), (x + s * .42, -D / 2 - 1.1, 2.3), .05, .3, p.shade(BROWN)) for s in (-1, 1)]
    for k in range(13): p.block((0, D / 2 + .3 + k * .62, 6.75), (2.3, .5, .1), p.shade(GREY, .2)) if p.r.random() > .15 else None
    for s in (-1, 1): p.beam((s * .9, D / 2, 6.6), (s * .9, D / 2 + 8.4, 6.6), .2, .26, p.shade(BROWN)); p.beam((s * .35, D / 2, 6.84), (s * .35, D / 2 + 8.4, 6.84), .05, .08, RUST, 'metal'); [p.beam((s * .9 * f, D / 2 + y, -1 + y * .5), (s * .9, D / 2 + y, 6.5), .24, .24, p.shade(BROWN)) for y, f in ((3.4, 1.3), (6.8, 1.1))]
    p.boxes = [(0, 0, W / 2, D / 2 + .2, 0)]; return p

def miners(seed=23):
    """A house of two floors with a bay and a porch, bare boards. After the Duncan House at Animas Forks."""
    p = Piece(seed); up = lambda x, z: (x, x + .85, z, z + 1.45)
    house(p, 0, 0, 5.2, 7, 0, 5.2, 7.1, mix(BOARD, (.5, .36, .24), .5), 'y', holes={'front': [up(.8, .8), up(3.4, .8), up(2.2, 3.4)], 'right': [up(1.2, .8), up(4.6, .8), up(1.2, 3.2), up(4.6, 3.2)], 'left': [up(1.2, 3.2), up(4.6, 3.2), (2.8, 3.7, 0, 2)], 'back': [(2.2, 3.1, 0, 2)]}, gaps=.025)
    house(p, 3.6, 1.6, 2.4, 3.6, 0, 2.7, 3.5, BOARD, 'y', holes={'front': [(.7, 1.6, 0, 2)]}, gaps=.04)
    for x in (-2.4, 0, 2.4): p.beam((x, -4.9, 0), (x, -4.9, 2.5), .13, .13, p.shade(GREY))
    roof(p, (-2.8, -5.2, 2.45), (2.8, -5.2, 2.45), (2.8, -3.5, 2.95), (-2.8, -3.5, 2.95), TIN, 1); [p.block((-2.5 + k * .42, -4.2, .22), (.4, 1.5, .06), p.shade(GREY, .2)) for k in range(12)]
    p.block((1.2, .9, 6.9), (.55, .55, 1.6), BRICK, 'rock'); p.boxes = [(0, -.5, 2.7, 4.3, 0), (3.6, 1.6, 1.3, 1.9, 0)]; return p

def shed(seed=24):
    """A low shed under rusty tin, leaning a little."""
    p = Piece(seed); house(p, 0, 0, 4.6, 3.4, 0, 2.1, 3, BOARD, 'x', mix(TIN, RUST, .5), holes={'front': [(1.7, 2.7, 0, 1.85)], 'left': [(1.2, 2, .9, 1.6)]}, gaps=.07); p.beam((-2.2, -1.9, 0), (-1.2, -1.75, 2), .06, .2, p.shade(GREY)); p.boxes = [(0, 0, 2.4, 1.8, 0)]; return p

def shaft(seed=25):
    """A shaft house: the frame of the hoist stands out of a tall narrow building, a boiler house beside it."""
    p = Piece(seed); house(p, 0, 0, 5.4, 6.4, 0, 6.6, 8.4, BOARD, 'y', mix(TIN, RUST, .35), holes={'front': [(1.9, 3.5, 0, 2.9), (2.3, 3.1, 4.4, 5.6)], 'right': [(1, 2, 1, 2.2), (4, 5, 1, 2.2)]}, gaps=.06)
    for x in (-.9, .9): p.beam((x, 1, 6), (x, 1, 12.2), .3, .3, p.shade(BROWN)); p.beam((x, -2.6, 6.8), (x, .8, 11.6), .24, .24, p.shade(BROWN))
    p.beam((-1.3, 1, 12.1), (1.3, 1, 12.1), .3, .3, p.shade(BROWN)); p.beam((-1.2, 1, 9.6), (1.2, 1, 9.6), .2, .24, p.shade(BROWN))
    for x in (-.35, .35):
        for k in range(14): a, b = TAU * k / 14, TAU * (k + 1) / 14; e = lambda t, r: (x, 1 + r * math.cos(t), 12.95 + r * math.sin(t)); p.beam(e(a, .7), e(b, .7), .12, .09, IRON, 'metal'); (k % 4 == 0) and p.beam(e(a, .1), e(a, .68), .05, .05, RUST, 'metal')
    p.tube([(-.8, 1, 12.95), (.8, 1, 12.95)], [.08, .08], 7, IRON, 'metal')
    house(p, 4.9, 1, 4.6, 4.6, 0, 2.8, 4, mix(BOARD, BROWN, .4), 'x', mix(TIN, RUST, .6), holes={'front': [(1.7, 2.9, 0, 2)]}); p.tube([(5.8, 1.4, 3.2), (5.8, 1.4, 8.2)], [.27, .26], 9, RUST, 'metal')
    p.boxes = [(0, 0, 2.8, 3.3, 0), (4.9, 1, 2.4, 2.4, 0)]; return p

def portal(seed=26):
    """The mouth of a mine: a frame of timber in a wall of loose rock, black behind it, rails that come out. Its back belongs into the slope."""
    p = Piece(seed); r = p.r
    for x in (-1.15, 1.15): p.beam((x, 0, -.4), (x * .86, 0, 2.5), .32, .32, p.shade(BROWN), chamfer=.03); p.beam((x, .9, -.4), (x * .86, .9, 2.5), .28, .28, p.shade(BROWN))
    for y in (0, .9): p.beam((-1.5, y, 2.6), (1.5, y, 2.6), .34, .32, p.shade(BROWN), chamfer=.03)
    [p.block((-1.05 + k * .36, .5, 2.85), (.34, 1.6, .1), p.shade(GREY, .2)) for k in range(7)]; p.block((0, 2.4, 1.2), (2, 3, 2.7), (.012, .012, .012)); p.face([(-1, .55, -.3), (1, .55, -.3), (1, .55, 2.5), (-1, .55, 2.5)], (.015, .014, .013))
    for s in (-1, 1): p.block((s * 1.12, .9, 1.2), (.1, 1.6, 2.5), p.shade(BROWN, .2))
    for k in range(52):
        a = r.uniform(.05, .95) * math.pi; q = r.uniform(1.85, 3.4); x, z = math.cos(a) * q * 1.15, math.sin(a) * q * 1.12
        slab(p, (x, r.uniform(.2, 1.7), max(-.1, z)), r.uniform(.45, .8), STONE, 1.2, .8)
    for s in (-1, 1): p.beam((s * .3, .6, .06), (s * .3, -5, .02), .05, .09, RUST, 'metal')
    [p.beam((-.55, -.4 - k * .62, 0), (.55 + r.uniform(0, .15), -.4 - k * .62, 0), .16, .1, p.shade(GREY, .2)) for k in range(8)]
    p.boxes = [(-2.4, .8, 1.2, 1.2, 0), (2.4, .8, 1.2, 1.2, 0), (0, 1.2, 1.3, .6, 0)]; return p

def tram(seed=27):
    """A tower of the aerial tramways that carried ore down to the mills: four legs, a crossarm, two bogies of wheels, a bucket on its cable."""
    p = Piece(seed); H = 11
    for x in (-1, 1):
        for y in (-1, 1): p.beam((x * 1.9, y * 1.5, -.8), (x * .55, y * .4, H), .26, .26, p.shade(BROWN), chamfer=.03)
    at_ = lambda x, y, z: (x * (1.9 - 1.35 * z / H), y * (1.5 - 1.1 * z / H), z)
    for z in (2.6, 5.2, 7.8, 10):
        for s in (-1, 1): p.beam(at_(-1, s, z), at_(1, s, z), .14, .2, p.shade(BROWN)); p.beam(at_(s, -1, z), at_(s, 1, z), .14, .2, p.shade(BROWN))
    for a, b in ((0, 2.6), (2.6, 5.2), (5.2, 7.8)):
        for s in (-1, 1): p.beam(at_(-1, s, a), at_(1, s, b), .08, .18, p.shade(GREY)); p.beam(at_(s, 1, a), at_(s, -1, b), .08, .18, p.shade(GREY))
    p.beam((-2.6, 0, H + .1), (2.6, 0, H + .1), .34, .36, p.shade(BROWN), chamfer=.03); p.beam((-2.3, 0, H - 2), (2.3, 0, H - 2), .24, .28, p.shade(BROWN)); [p.beam((s * 2.4, 0, H), (s * .7, 0, H - 1.7), .14, .18, p.shade(GREY)) for s in (-1, 1)]
    for s in (-1, 1): p.block((s * 2.2, 0, H + .42), (.24, 1.3, .24), IRON, 'metal'); p.tube([(s * 2.2, -3.4, H + .5), (s * 2.2, 0, H + .58), (s * 2.2, 3.4, H + .5)], [.04, .04, .04], 5, IRON, 'metal')
    p.beam((2.2, 2.4, H + .5), (2.2, 2.4, H - 1.3), .05, .05, IRON, 'metal'); p.tube([(2.2, 2.4, H - 2.2), (2.2, 2.4, H - 1.2)], [.36, .5], 9, RUST, 'metal'); p.boxes = [(0, 0, 1.9, 1.6, 0)]; return p

def powerhouse(seed=28):
    """The power house at the edge above Bridal Veil Falls: white boards on a base of concrete with round windows' arches, a brown gable, slate roofs, the lower house beside it. 1907."""
    p = Piece(seed)
    def block(x, y, w, d, base, z0, z1, ridge, along):
        X, Y = w / 2, d / 2; p.block((x, y, (z0 + base) / 2), (w + .1, d + .1, z0 - base), CONCRETE, 'concrete')
        p.block((x, y, (z0 + z1) / 2), (w, d, z1 - z0), WHITE)
        p.block((x, y, z0 + .06), (w + .24, d + .24, .16), WHITE); p.block((x, y, z1 - .1), (w + .2, d + .2, .2), WHITE)
        o = .5
        if along == 'y':
            for s in (-1, 1): p.face([(x - s * X, y + s * Y, z1), (x + s * X, y + s * Y, z1), (x, y + s * Y, ridge)][::-1 if s > 0 else 1], BROWN)
            for s in (-1, 1): e = z1 - (ridge - z1) * o / X; f = [(x + s * (X + o), y - Y - o, e), (x + s * (X + o), y + Y + o, e), (x, y + Y + o, ridge), (x, y - Y - o, ridge)]; f = f if s > 0 else [f[1], f[0], f[3], f[2]]; p.face(f, SLATE); p.face([V(q) - V((0, 0, .16)) for q in f][::-1], WHITE); p.beam(f[0], f[3], .08, .22, WHITE); p.beam(f[1], f[2], .08, .22, WHITE)
        else:
            top = [(x - X + Y, y, ridge), (x + X - Y, y, ridge)]; c = [(x - X - o, y - Y - o, z1 - .1), (x + X + o, y - Y - o, z1 - .1), (x + X + o, y + Y + o, z1 - .1), (x - X - o, y + Y + o, z1 - .1)]
            p.face([c[0], c[1], top[1], top[0]], SLATE); p.face([c[2], c[3], top[0], top[1]], SLATE); p.face([c[1], c[2], top[1]], SLATE); p.face([c[3], c[0], top[0]], SLATE); p.face(c[::-1], WHITE)
    def window(x, y, z, turn, w=.8, h=1.5, frame=WHITE):
        m = at(x, y, z, turn); q = lambda a, b, o: m @ V((a, -o, b)); p.face([q(-w / 2, -h / 2, .05), q(w / 2, -h / 2, .05), q(w / 2, h / 2, .05), q(-w / 2, h / 2, .05)], (.09, .11, .13), 'glass'); [p.box(at(x, y, z, turn) @ Matrix.Translation(t), s_, frame) for t, s_ in (((0, -.05, 0), (.06, .06, h)), ((0, -.05, 0), (w, .06, .06)), ((0, -.05, h / 2), (w + .2, .1, .12)), ((0, -.07, -h / 2), (w + .24, .14, .1)), ((-w / 2, -.05, 0), (.1, .1, h)), ((w / 2, -.05, 0), (.1, .1, h)))]
    block(0, 0, 8, 9, -3.5, 1.2, 5, 8.4, 'y'); block(7.8, 1.6, 7.6, 7, -3.5, .4, 3.8, 6.4, 'x')
    for x in (-2.4, 0, 2.4): window(x, -4.5, 3.1, 0); window(x, -4.55, -.9, 0, .9, 1.8, CONCRETE)
    window(0, -4.5, 6.3, 0, .7, 1.1)
    for y in (-2.6, 0, 2.6): window(-4, y, 3.1, -math.pi / 2)
    for x in (5.6, 7.8, 10): window(x, -1.9, 2.1, 0)
    for y in (0, 3): window(11.6, y, 2.1, math.pi / 2)
    p.block((1.6, 1.5, 8), (.7, .7, 2), BRICK, 'rock'); p.block((8.6, 1.6, 6.4), (.7, .7, 1.6), BRICK, 'rock')
    p.boxes = [(0, 0, 4.2, 4.7, 0), (7.8, 1.6, 3.9, 3.6, 0)]; return p

def cairn(seed=29):
    """Flat stones stacked by those who came before: the way over the tundra."""
    p = Piece(seed); z = 0
    for k in range(7): s = .44 - k * .05; slab(p, (p.r.uniform(-.05, .05), p.r.uniform(-.05, .05), z + s * .3), s, STONE, 1.2, .3); z += s * .56
    [slab(p, (math.cos(a) * .55, math.sin(a) * .55, .08), .24, STONE, 1.2, .6) for k in range(5) for a in [k * 1.3]]; p.rounds = [(0, 0, .45)]; return p

def waste(seed=30):
    """A waste dump below a mine: yellowish rock tipped over an edge."""
    p = Piece(seed); heap(p, 0, 0, 11, 14, 5.5); return p

def boiler(seed=31):
    """A boiler that never left the mountain."""
    p = Piece(seed); p.tube([(-2.2, 0, .8), (-2.15, 0, .8), (2.1, .1, .74), (2.2, .1, .74)], [.62, .78, .78, .6], 14, RUST, 'metal', tint=lambda i, j: p.shade(mix(RUST, IRON, .3 * (j % 3 == 0)), .1)); [p.tube([(x, 0, .8), (x + .08, 0, .8)], [.81, .81], 14, mix(RUST, IRON, .5), 'metal', False) for x in (-1.4, 0, 1.4)]
    p.tube([(-1.2, 0, 1.4), (-1.2, .05, 2.1)], [.24, .24], 9, RUST, 'metal'); [p.block((x, 0, .05), (.3, 1.5, .4), STONE, 'rock') for x in (-1.5, 1.4)]; p.boxes = [(0, 0, 2.2, .8, 0)]; return p

def rock(seed, size, wide=1.25, high=.8):
    """Broken blocks of volcanic tuff, angular, purplish grey. As they lie below the cliffs."""
    def make(): p = Piece(seed); p.boulder((0, 0, size * high * .45), size, STONE, wide, high, 10, 0, bevel=0 if size < .5 else .07); p.rounds = [(0, 0, size * 1.05)]; return p
    return make

MAKE = {'mill': mill, 'orebin': orebin, 'miners-house': miners, 'shed': shed, 'shaft-house': shaft, 'portal': portal, 'tram-tower': tram, 'power-house': powerhouse, 'cairn': cairn, 'waste': waste, 'boiler': boiler, 'cabin-logs': camp.logs, 'headframe': camp.headframe, 'cart': camp.cart,
        'rock-1': rock(41, 1.5), 'rock-2': rock(42, .95, 1.4, .7), 'rock-3': rock(43, 2.4, 1.1, .85), 'rock-4': rock(44, .45, 1.3, .75)}
