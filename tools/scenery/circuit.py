"""Scenery of racing circuits. What stands at every circuit is in CIRCUIT; the rest belongs to a region, sorted after photos of its real tracks (docs/own-scenery.md):
jp Japan, gb Great Britain, eu Belgium, Netherlands, Germany and Austria, us United States. The front of a building looks towards -y."""
from shapes import *

WHITE, LIGHT, GREY, DARK, BLACK = (.9, .91, .92), (.76, .78, .8), (.5, .52, .55), (.22, .24, .27), (.055, .06, .068)
RED, BLUE, YELLOW, GREEN, ORANGE = (.76, .09, .08), (.08, .24, .58), (.95, .74, .08), (.1, .4, .22), (.95, .4, .05)
GLASS, STEEL, TIMBER, SKIN = (.1, .16, .21), (.62, .64, .66), (.5, .38, .26), (.8, .6, .46)

# ---- parts that several of them use

def awning(p, x0, x1, y0, y1, z0, z1, stripes, drop=.28, n=None):
    """A sloping canvas in stripes with a scalloped edge. z0: height at y0 (the front)."""
    n = n or max(2, round((x1 - x0) / .32)); w = (x1 - x0) / n; f = 1 if y1 > y0 else -1
    for k in range(n):
        a, b = x0 + k * w, x0 + (k + 1) * w; c = stripes[k % len(stripes)]; q = [(a, y0, z0), (b, y0, z0), (b, y1, z1), (a, y1, z1)]; p.face(q[::f], c); p.face([(x, y, z - .015) for x, y, z in q][::-f], mix(c, BLACK, .35))
        if drop: e = [(a, y0, z0 - drop * .7), ((a + b) / 2, y0, z0 - drop), (b, y0, z0 - drop * .7), (b, y0, z0), (a, y0, z0)]; p.face(e[::f], c); p.face(e[::-f], mix(c, BLACK, .3))

def tent(p, m, w, d, eave, top_, colour, legs=True, swoop=True, walls=(), edge=None, frame=STEEL):
    """A square canopy. swoop: the roof curves up to a point, as a pagoda tent does."""
    c = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; prof = [(1, eave), (.62, eave + (top_ - eave) * .2), (.3, eave + (top_ - eave) * .5), (.08, eave + (top_ - eave) * .86), (0, top_)] if swoop else [(1, eave), (.5, (eave + top_) / 2 + .06), (0, top_)]
    for i in range(4):
        a, b = c[i], c[(i + 1) % 4]; s = .82 if i % 2 else .94
        for (f, z), (g, y) in zip(prof, prof[1:]):
            q = [m @ V((a[0] * f, a[1] * f, z)), m @ V((b[0] * f, b[1] * f, z)), m @ V((b[0] * g, b[1] * g, y)), m @ V((a[0] * g, a[1] * g, y))]; q = q if g else q[:3]; k = tuple(v * s for v in colour); p.face(q, k); p.face(q[::-1], mix(k, BLACK, .3))
        h = .32; q = [m @ V((*a, eave - h)), m @ V((*b, eave - h)), m @ V((*b, eave)), m @ V((*a, eave))]; e = edge or colour; p.face(q, e); p.face(q[::-1], mix(e, BLACK, .3))
        if i in walls: q = [m @ V((*a, .05)), m @ V((*b, .05)), m @ V((*b, eave - h)), m @ V((*a, eave - h))]; k = tuple(v * .92 for v in colour); p.face(q, k); p.face(q[::-1], mix(k, BLACK, .3))
        if legs: p.beam(m @ V((*a, 0)), m @ V((*a, eave)), .06, .06, frame, 'metal')

def tyre(p, c, r=.36, wide=.24, rim=(.7, .71, .73), hub=.58):
    x, y, z = c; o = 1 if y > 0 else -1; p.tube([(x, y - wide / 2, z), (x, y + wide / 2, z)], [r, r], 14, (.06, .06, .065)); p.tube([(x, y + o * wide * .3, z), (x, y + o * (wide / 2 + .012), z), (x, y + o * wide * .42, z)], [r * hub, r * hub, r * .12], 10, rim, 'metal')

def shell(p, rows, colours, kind='metal'):
    """A body from cross sections along x: rows of (x, [(y, z) ...]) with as many points each; colours: one for each strip or one for all."""
    pts = [[V((x, y, z)) for y, z in ring] for x, ring in rows]; n = len(pts[0])
    for a, b in zip(pts, pts[1:]):
        for k in range(n - 1): c = colours[k % len(colours)] if isinstance(colours, list) else colours; p.face([a[k], a[k + 1], b[k + 1], b[k]], c, kind, True)
    c = colours[len(colours) // 2] if isinstance(colours, list) else colours; p.face(pts[0][::-1], c, kind); p.face(pts[-1], c, kind)

def body(w, z0, z1, r=.12): return [(w, z0), (w, z1 - r), (w - r, z1), (-w + r, z1), (-w, z1 - r), (-w, z0)]

def van(p, m, long, wide, high, colour, floor=.42, nose=.0, stripe=None, glass=True, r=.36, chamfer=.1):
    """A box on wheels: base of vans, campers, stalls and lorries. It looks towards +x."""
    b = lambda c, s, col, kind='plain', ch=0: p.box(m @ Matrix.Translation(c), s, col, kind, ch)
    b((0, 0, (floor + high) / 2), (long, wide, high - floor), colour, 'metal', chamfer)
    if stripe: [b((0, s * (wide / 2 + .005), floor + (high - floor) * .32), (long * .98, .02, (high - floor) * .1), stripe) for s in (-1, 1)]
    q = Piece(1); [tyre(q, (x, s * (wide / 2 - .12), r), r) for x in (-long * .3, long * .32) for s in (-1, 1)]; p.faces += [([m @ v for v in f[0]], *f[1:]) for f in q.faces]
    b((0, 0, floor - .06), (long * .96, wide * .9, .16), BLACK)

def flagpole(p, x, y, h, picture, wide=1.5, high=1, z=None, wind=1, colour=WHITE):
    p.tube([(x, y, -.2), (x, y, h * .5), (x, y, h)], [.055, .045, .03], 7, colour, 'metal'); p.tube([(x, y, h), (x, y, h + .06), (x, y, h + .1)], [.05, .06, .01], 7, YELLOW, 'metal'); z = z or h - .08; p.sheet(picture, [(x + .05, y, z - high), (x + .05 + wide, y, z - high), (x + .05 + wide, y, z), (x + .05, y, z)], wind)

def bench(p, x, y, turn=0, colour=TIMBER):
    m = at(x, y, 0, turn); b = lambda c, s, k=colour: p.box(m @ Matrix.Translation(c), s, p.shade(k)); [b((0, d, .74), (1.7, .22, .05)) for d in (-.24, 0, .24)]; [b((0, s * .72, .45), (1.7, .24, .05)) for s in (-1, 1)]; [b((q, 0, .38), (.08, 1.5, .08), mix(colour, BLACK, .2)) for q in (-.6, .6)]; [b((q, s * .3, .37), (.08, .08, .74), mix(colour, BLACK, .2)) for q in (-.6, .6) for s in (-1, 1)]

def parasol(p, x, y, colours, h=2.3, r=1.2, n=8):
    p.tube([(x, y, 0), (x, y, h + .1)], [.025, .02], 5, WHITE, 'metal')
    for k in range(n): a, b = TAU * k / n, TAU * (k + 1) / n; q = [(x, y, h), (x + r * math.cos(a), y + r * math.sin(a), h - .42), (x + r * math.cos(b), y + r * math.sin(b), h - .42)]; p.face(q, colours[k % len(colours)]); p.face(q[::-1], mix(colours[k % len(colours)], BLACK, .3))

def chair(p, x, y, turn, colour): m = at(x, y, 0, turn); p.box(m @ Matrix.Translation((0, 0, .42)), (.5, .45, .04), colour); p.box(m @ Matrix.Translation((-.24, 0, .7)) @ Matrix.Rotation(-.2, 4, 'Y'), (.04, .45, .55), colour); [p.beam(m @ V((a * .22, s * .22, 0)), m @ V((-a * .22, s * .22, .42)), .025, .025, DARK, 'metal') for a in (-1, 1) for s in (-1, 1)]

def person(p, x, y, turn, job='', z=0):
    """Someone who stands or, as 'seat' and 'driver', sits there. Only the place: the game puts one of its real people there (tools/people/, app/src/people/). z: height of the feet. job: '' a fan, or see createPeople in app/src/world/build/people.js."""
    p.people.append((x, y, z, turn, job))

def hatch(p, x0, x1, z0, z1, deep=1.15, colour=(.34, .31, .27)):
    """An opening in the wall that looks towards -y, with a small lit room behind it: whoever sells there stands inside, not half in the wall."""
    up = lambda pts: (pts[1] - pts[0]).cross(pts[2] - pts[0])
    k, f = next((k, f) for k, f in enumerate(p.faces) if len(f[0]) == 4 and max(v.y for v in f[0]) - min(v.y for v in f[0]) < .02 and f[0][0].y < 0 and min(v.x for v in f[0]) < x0 and max(v.x for v in f[0]) > x1 and min(v.z for v in f[0]) < z0 and max(v.z for v in f[0]) > z1)
    y, a, b, c, d = f[0][0].y, min(v.x for v in f[0]), max(v.x for v in f[0]), min(v.z for v in f[0]), max(v.z for v in f[0]); del p.faces[k]
    def wall(pts, colour, kind, to):
        pts = [V(q) for q in pts]; p.face(pts if up(pts).dot(V(to)) > 0 else pts[::-1], colour, kind)
    for (l, r, u, o) in ((a, x0, c, d), (x1, b, c, d), (x0, x1, c, z0), (x0, x1, z1, d)): wall([(l, y, u), (r, y, u), (r, y, o), (l, y, o)], f[1][0], f[2], (0, -1, 0))
    l, r, u, o, e = x0 - .06, x1 + .06, z0 - .4, z1 + .06, y + deep; dark = mix(colour, BLACK, .35)
    wall([(l, e, u), (r, e, u), (r, e, o), (l, e, o)], colour, 'plain', (0, -1, 0)); wall([(l, y, o), (r, y, o), (r, e, o), (l, e, o)], mix(colour, WHITE, .25), 'plain', (0, 0, -1))
    for x, to in ((l, 1), (r, -1)): wall([(x, y, u), (x, e, u), (x, e, o), (x, y, o)], dark, 'plain', (to, 0, 0))
    if not p.rough:
        z = z0 + (z1 - z0) * .5; p.block(((x0 + x1) / 2, e - .14, z), (x1 - x0 - .3, .26, .03), STEEL, 'metal')
        for i in range(9): p.block((x0 + .35 + i * (x1 - x0 - .7) / 8, e - .14, z + .1 + .03 * (i % 3)), (.16, .14, .17 + .06 * (i % 3)), [RED, YELLOW, WHITE, GREEN, ORANGE][i * 3 % 5])

def windows(p, c, size, n, front=1, colour=GLASS, frame=.1):
    """A row of n panes on a wall that looks towards -y (front=1) or +y."""
    x, y, z = c; w, h = size
    for k in range(n): q = p.shade(colour, .3); a, b = x - w / 2 + (k + frame) * w / n, x - w / 2 + (k + 1 - frame) * w / n; f = [(a, y, z - h / 2), (b, y, z - h / 2), (b, y, z + h / 2), (a, y, z + h / 2)]; p.face(f[::front], [mix(q, (.3, .42, .52), .35 * (j > 1)) for j in range(4)][::front], 'glass')

# ---- every circuit

def pits(seed=1, n=8, trim=BLUE, roof=WHITE):
    """A pit building: garages, a glass floor with a balcony, a roof on struts."""
    p = Piece(seed); b = 6; W, D = n * b, 10; bx = p.block
    bx((0, 0, .08), (W + 4, D + 4, .16), (.6, .6, .59), 'concrete'); bx((0, .8, 2.1), (W, D - 1.6, 4), LIGHT); bx((0, -D / 2 + .9, 4.3), (W, 1.8, .45), WHITE); bx((0, .6, 6), (W - 1, D - 3, 3.1), DARK); bx((0, -.2, 7.8), (W + 1.4, D + 3, .4), roof, 'plain', .1); bx((0, -D / 2 - 1.72, 7.8), (W + 1.4, .06, .5), trim)
    for i in range(n + 1): x = (-W / 2 + i * b) * .99; bx((x, -D / 2 + .5, 2.1), (.5, 1.2, 4), WHITE); p.beam((x, -D / 2 + .1, 4.5), (x, -D / 2 - 1.1, 7.65), .13, .13, WHITE, 'metal'); p.beam((x, -D / 2 + .1, 4.5), (x, -D / 2 + .1, 7.65), .14, .14, WHITE, 'metal')
    for i in range(n):
        x = -W / 2 + (i + .5) * b; y = -D / 2 - .02
        if i % 3 == 1:
            bx((x, y, 1.85), (b - .7, .04, 3.3), BLACK); bx((x, y - .05, 3.4), (b - .8, .2, .3), LIGHT, 'ribbed'); bx((x - 1.7, y - .3, .6), (1.2, .45, .85), RED, 'metal'); [p.tube([(x + 1.2 + (s % 2) * .8, y - .4, .16 + k * .28), (x + 1.2 + (s % 2) * .8, y - .4, .43 + k * .28)], [.33, .33], 10, BLACK) for s in range(2) for k in range(4)]
        else: bx((x, y, 1.85), (b - .7, .05, 3.3), WHITE if i % 2 else LIGHT, 'ribbed'); bx((x, y - .05, .35), (b - .7, .06, .12), DARK)
        bx((x, y - .06, 3.95), (.9, .06, .36), trim); bx((x, -D / 2 + 2.05, 1.6), (.1, .1, .1), WHITE); windows(p, (x, -D / 2 + 2.07, 6), (b, 2.5), 3); windows(p, (x, D / 2 - .87, 6), (b, 1.3), 3, -1); bx((x, D / 2 + .02, 1.35), (1.1, .05, 2.2), DARK, 'metal')
        if i % 2: bx((x, 1, 8.35), (1.9, 1.5, .8), LIGHT, 'metal', .05); bx((x, .22, 8.35), (1.6, .05, .5), DARK, 'metal')
    for z in (5.55, 5.05): p.beam((-W / 2, -D / 2 + .02, z), (W / 2, -D / 2 + .02, z), .05, .05, STEEL, 'metal')
    for k in range(n * 4 + 1): x = -W / 2 + k * b / 4; p.beam((x, -D / 2 + .02, 4.5), (x, -D / 2 + .02, 5.55), .035, .035, STEEL, 'metal')
    p.sheet('long1', [(-W * .32, -D / 2 - 1.76, 8.02), (W * .32, -D / 2 - 1.76, 8.02), (W * .32, -D / 2 - 1.76, 9.42), (-W * .32, -D / 2 - 1.76, 9.42)], 0, False); bx((0, -D / 2 - 1.71, 8.72), (W * .645, .06, 1.44), DARK); p.boxes = [(0, 0, W / 2, D / 2, 0)]; return p

def screen(seed=1):
    """A big screen on a trailer frame."""
    p = Piece(seed); p.block((0, 0, 4.4), (7.4, .5, 4.4), BLACK, 'plain', .05); p.sheet('screen', [(-3.5, -.27, 2.4), (3.5, -.27, 2.4), (3.5, -.27, 6.35), (-3.5, -.27, 6.35)], 0, False)
    for x in (-2.8, 2.8): p.beam((x, .1, 0), (x, .1, 2.3), .22, .22, STEEL, 'metal'); p.beam((x, .1, 3.5), (x, 2.4, 0), .12, .12, STEEL, 'metal'); p.beam((x, .1, 1.2), (x, 1.5, 1.1), .08, .08, STEEL, 'metal')
    p.block((0, 1.5, .35), (6.4, 1.8, .5), DARK, 'metal'); p.block((2, 1.6, 1.1), (1.6, 1.2, 1), LIGHT, 'metal', .04); p.boxes = [(0, .9, 3.6, 1.6, 0)]; return p

def scaffold(seed=1):
    """A camera tower of scaffolding with somebody on top."""
    p = Piece(seed); w, H = 1.15, 7.2; c = [(-w, -w), (w, -w), (w, w), (-w, w)]
    for i in range(4):
        a, b = c[i], c[(i + 1) % 4]; p.beam((*a, 0), (*a, H + 1.1), .06, .06, STEEL, 'metal')
        for k in range(4): z = k * H / 4; p.beam((*a, z + H / 4), (*b, z + H / 4), .05, .05, STEEL, 'metal'); (k + i) % 2 and p.beam((*a, z), (*b, z + H / 4), .04, .04, STEEL, 'metal')
        p.beam((*a, H + .55), (*b, H + .55), .04, .04, STEEL, 'metal'); p.beam((*a, H + 1.08), (*b, H + 1.08), .04, .04, STEEL, 'metal')
    p.block((0, 0, H + .02), (2.3, 2.3, .06), TIMBER); person(p, .1, .3, -math.pi / 2, 'operator', H + .05); p.beam((.1, -.2, H), (.1, -.2, H + 1.25), .05, .05, DARK, 'metal'); p.block((.1, -.25, H + 1.42), (.24, .62, .26), BLACK, 'metal'); p.tube([(.1, -.55, H + 1.42), (.1, -.8, H + 1.42)], [.1, .13], 8, BLACK)
    p.sheet('banner1', [(-w, -w - .04, H - 1.05), (w, -w - .04, H - 1.05), (w, -w - .04, H - .1), (-w, -w - .04, H - .1)], 0); ladder = [(k * .4 + .3) for k in range(17)]; [p.beam((w + .06, -.2, z), (w + .06, .2, z), .03, .03, STEEL, 'metal') for z in ladder]; [p.beam((w + .06, s * .2, 0), (w + .06, s * .2, H), .035, .035, STEEL, 'metal') for s in (-1, 1)]
    p.boxes = [(0, 0, w, w, 0)]; return p

def loos(seed=1, colours=(BLUE, BLUE, GREEN)):
    p = Piece(seed)
    for k, c in enumerate(colours): x = (k - 1) * 1.25; p.block((x, 0, 1.12), (1.1, 1.15, 2.05), c, 'plain', .05); p.block((x, 0, 2.24), (1.14, 1.2, .16), WHITE, 'plain', .07); p.block((x, -.585, 1.1), (.8, .03, 1.86), mix(c, WHITE, .12)); p.block((x + .3, -.61, 1.12), (.06, .03, .12), WHITE); p.block((x, 0, .05), (1.16, 1.2, .1), DARK); p.tube([(x + .42, .45, 2.2), (x + .42, .45, 2.6)], [.04, .04], 6, WHITE)
    p.boxes = [(0, 0, 1.85, .6, 0)]; return p

def lorry(seed=1, colour=WHITE, stripe=RED, side='truck'):
    """A race team's transporter with its awning out."""
    p = Piece(seed); L = 13.4; p.block((-1.5, 0, 2.55), (L, 2.5, 2.9), colour, 'metal', .06); p.block((-1.5, 0, 1), (L - .4, 2.3, .4), DARK); p.block((-3.5, 0, .72), (5.4, 2.36, .6), mix(colour, BLACK, .15), 'metal')
    for x in (-6.4, -5.2, -4, 2.6, 3.85, 6.9): [tyre(p, (x, s * 1.02, .5), .5, .42) for s in (-1, 1)]
    shell(p, [(5.4, body(1.22, .7, 3.6)), (7.1, body(1.22, .7, 3.55)), (7.6, body(1.18, .7, 2.1, .1)), (7.75, body(1.1, .6, 1.5, .1))], colour); p.face([(7.13, -1.05, 3.3), (7.13, 1.05, 3.3), (7.62, 1.05, 2.15), (7.62, -1.05, 2.15)][::-1], GLASS, 'glass'); [p.face([(5.9, s * 1.235, 2.2), (7.1, s * 1.235, 2.2), (6.85, s * 1.235, 3.1), (5.9, s * 1.235, 3.1)][::-s], GLASS, 'glass') for s in (-1, 1)]; p.block((7.72, 0, .75), (.2, 2.4, .45), DARK); [p.block((7.8, s * .85, 1.15), (.06, .4, .2), (.9, .9, .85), 'glass') for s in (-1, 1)]
    p.sheet(side, [(-7.9, -1.27, 1.35), (4.9, -1.27, 1.35), (4.9, -1.27, 3.85), (-7.9, -1.27, 3.85)], 0, False); p.sheet(side, [(4.9, 1.27, 1.35), (-7.9, 1.27, 1.35), (-7.9, 1.27, 3.85), (4.9, 1.27, 3.85)], 0, False)
    p.boxes = [(0, 0, 7.8, 1.3, 0)]; return p

def canopy(seed=1, colour=RED, frame=BLACK, picture=None, things=1):
    """A pop-up tent of three metres, with a tool box, tyres and chairs under it."""
    p = Piece(seed); r = p.r; tent(p, at(0, 0), 3, 3, 2.25, 3.15, colour, swoop=False, frame=frame, walls=(2,) if things else ())
    if picture: p.sheet(picture, [(-1.45, -1.515, 1.96), (1.45, -1.515, 1.96), (1.45, -1.515, 2.23), (-1.45, -1.515, 2.23)], 0, False)
    if things: p.block((-.9, .9, .5), (.9, .5, .95), RED, 'metal'); [p.block((-.9, .64, .2 + k * .17), (.8, .02, .13), mix(RED, WHITE, .15), 'metal') for k in range(5)]; [p.tube([(.95, .95, .02 + k * .25), (.95, .95, .25 + k * .25)], [.32, .32], 12, BLACK) for k in range(4)]; chair(p, .3, -.3, 1.2, BLUE); p.block((-.2, .95, .22), (.55, .38, .4), (.85, .87, .9), 'plain', .04); p.block((-.2, .95, .45), (.57, .4, .07), BLUE)
    p.rounds = [(0, 0, 1.5)]; return p

def flags(seed, names, h=7.5, gap=2.4, wide=1.8, high=1.2):
    p = Piece(seed); [flagpole(p, (k - (len(names) - 1) / 2) * gap, 0, h, n, wide, high) for k, n in enumerate(names)]; p.boxes = [(0, 0, (len(names) - 1) * gap / 2 + .1, .1, 0)] if len(names) > 1 else []; p.rounds = [] if len(names) > 1 else [(0, 0, .12)]; return p

def marshal(seed, frame, roof, coat, high=1.6, board=None):
    """A marshals' post on legs: floor, rail, roof, two people, a flag."""
    p = Piece(seed); w, d = 2.6, 1.9
    for x in (-w / 2, w / 2):
        for y in (-d / 2, d / 2): p.beam((x, y, -.2), (x, y, high + 2.2 + .25 * (y < 0)), .1, .1, frame, 'metal')
        p.beam((x, -d / 2, .3), (x, d / 2, high), .06, .06, frame, 'metal')
    p.block((0, 0, high), (w + .2, d + .2, .1), TIMBER); p.face([(-w / 2 - .3, -d / 2 - .5, high + 2.5), (w / 2 + .3, -d / 2 - .5, high + 2.5), (w / 2 + .3, d / 2 + .3, high + 2.15), (-w / 2 - .3, d / 2 + .3, high + 2.15)], roof, 'ribbed'); p.face([(-w / 2 - .3, -d / 2 - .5, high + 2.44), (-w / 2 - .3, d / 2 + .3, high + 2.09), (w / 2 + .3, d / 2 + .3, high + 2.09), (w / 2 + .3, -d / 2 - .5, high + 2.44)], mix(roof, BLACK, .4))
    p.block((0, d / 2, high + 1.1), (w, .06, 2.1), mix(roof, WHITE, .4), 'ribbed'); [p.block((0, -d / 2, high + z), (w, .05, .07), frame, 'metal') for z in (.55, 1.05)]; p.block((0, -d / 2 - .03, high + .3), (w, .04, .5), coat)
    if board: p.sheet(board, [(-w / 2, -d / 2 - .06, high + .02), (w / 2, -d / 2 - .06, high + .02), (w / 2, -d / 2 - .06, high + .56), (-w / 2, -d / 2 - .06, high + .56)], 0, False)
    person(p, -.6, -.45, -math.pi / 2, 'marshal', high + .05); person(p, .55, -.2, -1.2, 'post', high + .05); [p.block((w / 2 + .3, .3 + k * .32, .3 + k * .32), (.7, .3, .05), TIMBER) for k in range(-1, 4)]
    p.boxes = [(0, 0, w / 2, d / 2, 0)]; return p

CIRCUIT = {'pits': pits, 'pits-4': lambda: pits(2, 4), 'screen': screen, 'scaffold': scaffold, 'loos': loos, 'canopy-red': canopy, 'canopy-blue': lambda: canopy(2, BLUE), 'canopy-black': lambda: canopy(3, (.12, .12, .13), STEEL), 'canopy-white': lambda: canopy(4, WHITE, STEEL), 'lorry': lorry, 'lorry-dark': lambda: lorry(2, (.12, .13, .16), YELLOW, 'truck2')}

# ---- Japan: Suzuka, Tsukuba, Ebisu

def nobori(seed, k):
    """A tall narrow banner on a pole with an arm, tied on by loops along its left and top. 0.6 x 1.8 m and 0.9 x 3.2 m are the usual sizes."""
    p = Piece(seed); w, h, top_ = .82, 2.75, 3.75; p.tube([(0, 0, -.2), (0, 0, 2), (0, 0, top_ + .12)], [.024, .02, .014], 6, WHITE); p.beam((-.04, 0, top_), (w + .08, 0, top_), .018, .018, WHITE); p.tube([(0, 0, 0), (0, 0, .13), (0, 0, .16)], [.24, .24, .2], 10, BLUE if k % 2 else GREY)
    p.sheet(f'nobori{k}', [(.045, 0, top_ - .06 - h), (.045 + w, 0, top_ - .06 - h), (.045 + w, 0, top_ - .06), (.045, 0, top_ - .06)], 1); c = WHITE
    for j in range(6): z = top_ - .25 - j * h / 6; p.block((.02, 0, z), (.07, .05, .05), c)
    for j in range(4): p.block((.14 + j * w / 4, 0, top_ - .03), (.05, .05, .08), c)
    return p

def vending(seed, kinds):
    """Vending machines side by side with a bin, as they stand everywhere in Japan."""
    p = Piece(seed)
    for k, (c, pic) in enumerate(kinds): x = (k - (len(kinds) - 1) / 2) * 1.08; p.block((x, 0, .97), (1.02, .72, 1.83), c, 'metal', .03); p.block((x, 0, .03), (.96, .66, .06), BLACK); p.sheet(pic, [(x - .49, -.366, .08), (x + .49, -.366, .08), (x + .49, -.366, 1.85), (x - .49, -.366, 1.85)], 0, False)
    x = (len(kinds) + .1) * .54 + .28; p.block((x, 0, .45), (.42, .45, .9), (.16, .38, .62), 'plain', .04); [p.tube([(x + o, -.23, .72), (x + o, -.235, .72)], [.07, .07], 8, BLACK) for o in (-.09, .09)]; p.boxes = [(0, 0, len(kinds) * .54, .36, 0)]; return p

def yatai(seed, stripes, sign, noren, lamps=RED):
    """A festival food stall: a steel frame, a bright canvas with the name of the dish, lanterns, a griddle."""
    p = Piece(seed); w, d = 2.8, 2
    for x in (-w / 2, w / 2): p.beam((x, -d / 2, 0), (x, -d / 2, 2.25), .05, .05, STEEL, 'metal'); p.beam((x, d / 2, 0), (x, d / 2, 2.75), .05, .05, STEEL, 'metal')
    awning(p, -w / 2 - .2, w / 2 + .2, -d / 2 - .5, d / 2 + .15, 2.2, 2.85, stripes, 0); p.sheet(sign, [(-w / 2 - .2, -d / 2 - .51, 1.72), (w / 2 + .2, -d / 2 - .51, 1.72), (w / 2 + .2, -d / 2 - .51, 2.24), (-w / 2 - .2, -d / 2 - .51, 2.24)], 1)
    for s in (-1, 1): q = [(s * (w / 2 + .2), -d / 2 - .5, 1.75), (s * (w / 2 + .2), d / 2, 2.25), (s * (w / 2 + .2), d / 2 + .15, 2.85), (s * (w / 2 + .2), -d / 2 - .5, 2.2)]; p.face(q[::s], stripes[0]); p.face(q[::-s], mix(stripes[0], BLACK, .3))
    p.block((0, -d / 2 + .1, .84), (w, .75, .08), STEEL, 'metal'); p.sheet(noren, [(-w / 2, -d / 2 - .29, .05), (w / 2, -d / 2 - .29, .05), (w / 2, -d / 2 - .29, .82), (-w / 2, -d / 2 - .29, .82)], 0); p.block((-.5, -d / 2 + .1, .93), (1.2, .6, .1), DARK, 'metal'); [p.block((.45 + .28 * k, -d / 2 + .05, .95), (.22, .3, .12), WHITE) for k in range(3)]; p.block((.8, .6, .35), (.6, .5, .7), (.2, .4, .7)); p.tube([(-1, .75, 0), (-1, .75, 1), (-1, .75, 1.15)], [.16, .16, .06], 8, GREY, 'metal'); person(p, 0, .05, -math.pi / 2, 'vendor')
    for x in (-w / 2 - .05, w / 2 + .05): p.tube([(x, -d / 2 - .6, 1.62), (x, -d / 2 - .6, 1.55), (x, -d / 2 - .6, 1.38), (x, -d / 2 - .6, 1.2), (x, -d / 2 - .6, 1.13)], [.06, .13, .155, .13, .06], 9, lamps, tint=lambda i, j: DARK if i in (0, 4) else lamps)
    p.boxes = [(0, 0, w / 2 + .1, d / 2 + .1, 0)]; return p

def crown(seed=1):
    """A white control tower that carries a wide blue crown, after Tsukuba."""
    p = Piece(seed); p.block((0, 0, 4.6), (6, 5.4, 9.2), WHITE, 'plain', .1); [windows(p, (0, -2.72, 1.8 + k * 2.6), (5, 1.2), 5) for k in range(3)]; [p.block((0, -2.75, 1.1 + k * 2.6), (5.2, .12, .1), LIGHT) for k in range(3)]
    ring = lambda w, d, z: [(-w, -d + .6, z), (-w + .6, -d, z), (w - .6, -d, z), (w, -d + .6, z), (w, d - .6, z), (w - .6, d, z), (-w + .6, d, z), (-w, d - .6, z)]; R = [ring(3, 2.7, 9.2), ring(4.3, 4, 10), ring(4.3, 4, 10.5), ring(4.15, 3.85, 10.5), ring(4.45, 4.15, 12.9), ring(4.8, 4.5, 12.9), ring(4.9, 4.6, 14.6), ring(4.6, 4.3, 14.8)]; C = [WHITE, WHITE, WHITE, GLASS, WHITE, BLUE, BLUE]
    for a, b, c in zip(R, R[1:], C):
        for k in range(8): j = (k + 1) % 8; p.face([a[k], a[j], b[j], b[k]], c, 'glass' if c is GLASS else 'plain')
    p.face(R[-1], GREY); [p.beam((x, y, 10.5), (x * 1.05, y * 1.05, 12.9), .12, .12, WHITE) for x in (-4.1, -1.4, 1.4, 4.1) for y in (-3.95, 3.95)]; p.sheet('crown', [(-3.9, -4.63, 13.05), (3.9, -4.63, 13.05), (3.9, -4.7, 14.45), (-3.9, -4.7, 14.45)], 0, False)
    p.beam((1.5, 1, 14.8), (1.5, 1, 19.5), .1, .1, RED, 'metal'); [p.beam((.8, 1, z), (2.2, 1, z), .05, .05, WHITE, 'metal') for z in (17, 18, 19)]; p.block((-6.8, .4, 1.9), (8, 4.6, 3.8), WHITE, 'plain', .08); windows(p, (-6.8, -1.92, 2.3), (7.2, 1.3), 6); p.block((-6.8, .4, 3.95), (8.4, 5.2, .3), BLUE); p.boxes = [(0, 0, 3, 2.7, 0), (-6.8, .4, 4, 2.3, 0)]; return p

def score(seed=1):
    """A tall black score tower with places and car numbers."""
    p = Piece(seed); p.block((0, 0, 7.6), (2.6, .9, 10), BLACK, 'plain', .05); [p.beam((s * .9, 0, -.2), (s * .9, 0, 2.7), .35, .35, GREY, 'metal') for s in (-1, 1)]; [p.sheet('score', [(-1.2 * s, -.47 * s, 2.75), (1.2 * s, -.47 * s, 2.75), (1.2 * s, -.47 * s, 12.45), (-1.2 * s, -.47 * s, 12.45)], 0, False) for s in (1, -1)]; p.block((0, 0, 13), (2.8, 1, .7), RED, 'plain', .05); p.boxes = [(0, 0, 1.3, .5, 0)]; return p

def ferris(seed=1):
    """A big wheel in red and white, after the one that stands behind Suzuka."""
    p = Piece(seed); R, H, n = 21, 24, 20; e = lambda k, r, y: V((r * math.cos(TAU * k / n), y, H + r * math.sin(TAU * k / n)))
    for k in range(n):
        c = RED if k % 2 else WHITE
        for s in (-1, 1): p.beam(e(k, R, s * 1.1), e(k + 1, R, s * 1.1), .28, .28, WHITE, 'metal'); p.beam(e(k, R * .86, s * .9), e(k + 1, R * .86, s * .9), .16, .16, RED, 'metal'); p.beam(e(k, 1, s * .6), e(k, R, s * 1.1), .14, .14, WHITE, 'metal')
        p.beam(e(k, R, -1.1), e(k, R, 1.1), .14, .14, WHITE, 'metal'); q = e(k, R + .2, 0); cab = [RED, (.95, .78, .2), BLUE, WHITE, (.25, .6, .35)][k % 5]; p.block((q.x, 0, q.z - 1.7), (1.7, 1.7, .9), cab, 'plain', .15); p.block((q.x, 0, q.z - .85), (1.6, 1.6, .8), GLASS, 'glass'); p.block((q.x, 0, q.z - .4), (1.8, 1.8, .2), cab, 'plain', .06)
    for s in (-1, 1): [p.beam((x, s * 6, -.5), (0, s * 1.8, H), .75, .75, WHITE, 'metal') for x in (-9.5, 9.5)]; p.beam((-5.2, s * 4.1, H * .45), (5.2, s * 4.1, H * .45), .4, .4, WHITE, 'metal')
    p.tube([(0, -2.2, H), (0, 2.2, H)], [1.2, 1.2], 14, RED, 'metal'); p.block((0, 0, .8), (12, 8, 1.6), LIGHT, 'concrete'); p.block((0, -4.4, 2.6), (6, 2.2, 2), RED); p.block((0, -4.4, 3.75), (6.6, 2.8, .3), WHITE); p.boxes = [(0, 0, 10, 6.5, 0)]; return p

def kei(seed, colour, load):
    """A kei truck: 3.4 m long, flat nose, small wheels, a drop-side bed."""
    p = Piece(seed); shell(p, [(.42, body(.7, .42, 1.76)), (1.35, body(.7, .42, 1.74)), (1.62, body(.7, .42, 1.12, .06)), (1.68, body(.68, .42, .95, .06))], colour); p.face([(1.375, -.6, 1.62), (1.375, .6, 1.62), (1.635, .62, 1.14), (1.635, -.62, 1.14)][::-1], GLASS, 'glass'); [p.face([(.6, s * .712, 1.12), (1.5, s * .712, 1.12), (1.34, s * .712, 1.58), (.6, s * .712, 1.58)][::-s], GLASS, 'glass') for s in (-1, 1)]; [p.block((1.69, s * .52, .74), (.03, .2, .16), (.92, .92, .86), 'glass') for s in (-1, 1)]; p.block((1.69, 0, .5), (.06, 1.36, .16), DARK)
    p.block((-.68, 0, .68), (2.05, 1.36, .08), LIGHT, 'metal'); [p.block((-.68, s * .69, .84), (2.05, .03, .28), colour, 'metal') for s in (-1, 1)]; p.block((-1.7, 0, .84), (.03, 1.38, .28), colour, 'metal'); p.block((.37, 0, 1.2), (.03, 1.3, .9), LIGHT, 'metal'); p.block((-.4, 0, .5), (2.4, .7, .16), DARK); [tyre(p, (x, s * .58, .28), .28, .15, LIGHT, .55) for x in (-1.05, 1.08) for s in (-1, 1)]
    if load == 'tyres': [p.tube([(-.2 - (k % 3) * .6, -.33 + .66 * (k // 3 % 2), .72 + .2 * (k // 6)), (-.2 - (k % 3) * .6, -.33 + .66 * (k // 3 % 2), .92 + .2 * (k // 6))], [.3, .3], 12, BLACK) for k in range(12)]
    else: tent(p, at(-.68, 0, 0), 2, 1.34, 1.75, 1.85, (.3, .42, .3), False, False, (0, 1, 2, 3))
    p.boxes = [(0, 0, 1.75, .72, 0)]; return p

JP = {**{f'nobori-{k + 1}': (lambda k=k: nobori(k + 1, k + 1)) for k in range(10)}, 'vending-1': lambda: vending(1, [(RED, 'vend1'), (WHITE, 'vend2')]), 'vending-2': lambda: vending(2, [(BLUE, 'vend3'), (WHITE, 'vend2'), (RED, 'vend1')]), 'yatai-1': lambda: yatai(1, [RED, WHITE], 'yatai1', 'counter1'), 'yatai-2': lambda: yatai(2, [YELLOW, RED], 'yatai2', 'counter2'), 'yatai-3': lambda: yatai(3, [(.2, .55, .85), WHITE], 'yatai3', 'counter3', WHITE),
      'crown': crown, 'score': score, 'ferris': ferris, 'kei-1': lambda: kei(1, WHITE, 'tyres'), 'kei-2': lambda: kei(2, (.7, .76, .8), 'cover'), 'post': lambda: marshal(4, STEEL, (.2, .4, .75), ORANGE, 1.1, 'banner2'), 'flags': lambda: flags(5, ['jp', 'white1', 'jp', 'white2', 'jp', 'white1', 'jp']), 'flag': lambda: flags(6, ['jp'])}

# ---- Great Britain: Brands Hatch, Lydden

def burger(seed=1, colour=WHITE, stripe=RED, sign='burger'):
    """A catering trailer with its flap up and a board of prices."""
    p = Piece(seed); van(p, at(0, 0), 4.6, 2.1, 2.7, colour, .5, stripe=stripe, r=.3); hatch(p, -1.7, 1.3, 1.36, 2.33); p.block((-.2, -1.2, 1.36), (3.1, .4, .05), STEEL, 'metal'); q = [(-1.75, -1.06, 2.35), (1.35, -1.06, 2.35), (1.35, -2.05, 2.75), (-1.75, -2.05, 2.75)]; p.face(q[::-1], colour); p.face(q, mix(colour, BLACK, .25)); [p.beam((x, -1.06, 1.4), (x, -2, 2.7), .03, .03, STEEL, 'metal') for x in (-1.7, 1.3)]
    p.sheet(sign, [(-2.1, -1.07, 2.78), (2.1, -1.07, 2.78), (2.1, -1.07, 3.38), (-2.1, -1.07, 3.38)], 0, False); p.block((0, -1.02, 3.08), (4.3, .06, .66), DARK); p.sheet('menu', [(1.42, -1.075, 1.05), (2.2, -1.075, 1.05), (2.2, -1.075, 2.25), (1.42, -1.075, 2.25)], 0, False); p.block((-.2, -1.18, .9), (3.1, .26, .84), stripe); person(p, -.6, -.72, -math.pi / 2, 'vendor', .5); p.beam((2.3, 0, .45), (3.4, 0, .42), .08, .08, DARK, 'metal'); [p.tube([(1.9 + k * .35, .9, 0), (1.9 + k * .35, .9, .6)], [.16, .13], 8, ORANGE, 'metal') for k in range(2)]
    p.block((-1.9, -1.9, .4), (.5, .5, .8), GREEN); p.boxes = [(0, 0, 2.4, 1.1, 0)]; return p

def marquee(seed=1, bays=3):
    """A white hospitality marquee with arched windows and a picket front."""
    p = Piece(seed); W, D = bays * 3, 6; E, T = 2.5, 4.4
    for k in range(bays):
        a, b = -W / 2 + k * 3, -W / 2 + k * 3 + 3
        for s in (-1, 1): q = [(a, s * D / 2, E), (b, s * D / 2, E), (b, 0, T), (a, 0, T)]; p.face(q[::-s], mix(WHITE, GREY, .06 * (k % 2)), smooth=False); w = [(a, s * D / 2, 0), (b, s * D / 2, 0), (b, s * D / 2, E), (a, s * D / 2, E)]; p.face(w[::-s], WHITE); windows(p, ((a + b) / 2, s * (D / 2 + .015), 1.5), (2.4, 1.3), 2, -s, (.35, .42, .48), .05); p.beam((b, s * D / 2, 0), (b, 0, T + .02), .01, .01, LIGHT)
        e = [(a, -D / 2 - .02, E - .3), (b, -D / 2 - .02, E - .3), (b, -D / 2 - .02, E), (a, -D / 2 - .02, E)]; p.face(e, [RED, BLUE][k % 2])
    for s in (-1, 1): q = [(s * W / 2, -D / 2, 0), (s * W / 2, D / 2, 0), (s * W / 2, D / 2, E), (s * W / 2, 0, T), (s * W / 2, -D / 2, E)]; p.face(q[::s], WHITE); p.beam((s * W / 2, 0, T), (s * W / 2, 0, T + .9), .04, .04, STEEL, 'metal'); p.sheet('gb', [(s * W / 2, 0, T + .4), (s * W / 2 + .8, 0, T + .4), (s * W / 2 + .8, 0, T + .9), (s * W / 2, 0, T + .9)], 1); p.beam((s * W / 2, -D / 2, E), (s * (W / 2 + 1.4), -D / 2 - 1.2, 0), .02, .02, LIGHT); p.beam((s * W / 2, D / 2, E), (s * (W / 2 + 1.4), D / 2 + 1.2, 0), .02, .02, LIGHT)
    for k in range(int(W / .25)): p.block((-W / 2 + k * .25, -D / 2 - 1.8, .42), (.09, .02, .84), WHITE)
    [p.beam((-W / 2, -D / 2 - 1.77, z), (W / 2, -D / 2 - 1.77, z), .04, .05, WHITE) for z in (.25, .65)]; p.boxes = [(0, 0, W / 2, D / 2, 0)]; return p

def rotunda(seed=1):
    """A white club house with red trims and a round tower at its end, after the grandstand block of Brands Hatch."""
    p = Piece(seed); W, D = 22, 8; bx = p.block; bx((0, 0, 3.6), (W, D, 7.2), WHITE); bx((0, 0, 7.35), (W + .6, D + .6, .3), RED); bx((0, -D / 2 - .05, 3.7), (W, .14, .22), RED)
    for z in (1.9, 5.4): windows(p, (0, -D / 2 - .02, z), (W - 1, 1.7), 11); windows(p, (0, D / 2 + .02, z), (W - 1, 1.1), 9, -1)
    bx((0, -D / 2 - 1, 3.55), (W, 2, .16), LIGHT); [p.beam((-W / 2 + .2 + k * (W - .4) / 8, -D / 2 - 1.9, 0), (-W / 2 + .2 + k * (W - .4) / 8, -D / 2 - 1.9, 4.6), .1, .1, RED, 'metal') for k in range(9)]; [p.beam((-W / 2, -D / 2 - 1.9, z), (W / 2, -D / 2 - 1.9, z), .05, .05, WHITE, 'metal') for z in (4.1, 4.6)]
    X = W / 2 + 2.6; e = 3.9; n = 18; p.tube([(X, 0, 0), (X, 0, 3.5), (X, 0, 3.52), (X, 0, 3.78), (X, 0, 3.8), (X, 0, 9.3)], [e, e, e + .15, e + .15, e, e], n, WHITE, cap=False, smooth=False, tint=lambda i, j: RED if i in (2, 3) else WHITE)
    for z, h in ((1.9, 1.7), (5.4, 1.7), (8.2, 1.5)): p.tube([(X, 0, z - h / 2), (X, 0, z + h / 2)], [e + .02, e + .02], n, GLASS, 'glass', False, False, tint=lambda i, j: mix(GLASS, (.3, .42, .52), .5 * i))
    [p.beam((X + e * math.cos(TAU * k / n), e * math.sin(TAU * k / n), 0), (X + e * math.cos(TAU * k / n), e * math.sin(TAU * k / n), 9.3), .16, .1, WHITE) for k in range(n)]; p.tube([(X, 0, 9.3), (X, 0, 9.35), (X, 0, 9.7), (X, 0, 10.9)], [e, e + .7, e + .7, .2], n, RED, tint=lambda i, j: WHITE if i < 1 else RED); flagpole(p, X, 0, 15, 'gb', 1.9, 1.15); p.sheet('long1', [(-W * .4, -D / 2 - .33, 7.55), (W * .4, -D / 2 - .33, 7.55), (W * .4, -D / 2 - .33, 8.9), (-W * .4, -D / 2 - .33, 8.9)], 0, False); bx((0, -D / 2 - .28, 8.22), (W * .81, .06, 1.4), RED); p.boxes = [(0, 0, W / 2, D / 2, 0)]; p.rounds = [(X, 0, e)]; return p

def caravan(seed=1, stripe=(.55, .25, .15)):
    p = Piece(seed); L = 4.8; ring = lambda w, z0, z1: body(w, z0, z1, .3); shell(p, [(-L / 2, ring(1, .9, 2)), (-L / 2 + .25, ring(1.06, .5, 2.5)), (L / 2 - .8, ring(1.06, .5, 2.52)), (L / 2 - .1, ring(1.02, .55, 1.9)), (L / 2, ring(.95, .7, 1.5))], (.88, .87, .82)); [p.block((0, s * 1.065, 1.12), (L * .92, .015, .14), stripe) for s in (-1, 1)]
    for s in (1, -1): windows(p, (-.95, -s * 1.075, 1.75), (1.5, .62), 1, s, GLASS, .04); windows(p, (1.25, -s * 1.075, 1.75), (1.1, .62), 1, s, GLASS, .04)
    p.block((.25, -1.07, 1.45), (.6, .03, 1.7), (.8, .79, .74)); p.face([(L / 2 - .78, -.8, 2.36), (L / 2 - .78, .8, 2.36), (L / 2 - .1, .8, 1.86), (L / 2 - .1, -.8, 1.86)][::-1], GLASS, 'glass'); [tyre(p, (-.1, s * .98, .32), .32, .18) for s in (-1, 1)]; p.beam((L / 2, 0, .5), (L / 2 + 1.1, 0, .45), .09, .09, STEEL, 'metal'); p.tube([(L / 2 + .45, 0, .5), (L / 2 + .45, 0, 1)], [.16, .14], 8, RED, 'metal')
    awning(p, -1.9, 1.7, -3.2, -1.08, 2.05, 2.4, [WHITE, GREEN], .2); [p.beam((x, -3.2, 0), (x, -3.2, 2.05), .04, .04, STEEL, 'metal') for x in (-1.9, 1.7)]; chair(p, -.8, -2.2, .4, BLUE); chair(p, .6, -2.4, 2.4, BLUE); p.boxes = [(0, 0, L / 2, 1.1, 0)]; return p

def picnic(seed=1):
    """Spectators' places on the bank: a windbreak in stripes, chairs, an umbrella, a cool box."""
    p = Piece(seed); r = p.r; path = [(-2, .9), (-1, 1.2), (0, 1.25), (1, 1.15), (2, .8)]
    for k, (a, b) in enumerate(zip(path, path[1:])):
        for j in range(4): f = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); u, v = f(j / 4), f((j + 1) / 4); c = [RED, YELLOW, BLUE, GREEN][j]; q = [(*u, .05), (*v, .05), (*v, 1.05), (*u, 1.05)]; p.face(q, c); p.face(q[::-1], mix(c, BLACK, .2))
    [p.beam((*q, 0), (*q, 1.2), .035, .035, TIMBER) for q in path]; parasol(p, .9, .1, [RED, WHITE, BLUE, WHITE]); chair(p, -.9, .2, -1.4, GREEN); chair(p, 0, .3, -1.6, BLUE); person(p, 1.6, -.2, -1.5); person(p, -1.8, -.1, -1.7); person(p, -.9, .2, -1.4, 'seat'); p.block((-.45, -.35, .18), (.5, .32, .35), (.15, .4, .75), 'plain', .03); p.block((.3, -.6, .012), (1.7, 1.2, .02), (.6, .2, .22)); p.boxes = []; return p

def rails(seed=1, long=9):
    """Post and rail fence of split oak, the edge of most British banks."""
    p = Piece(seed); [p.beam((-long / 2 + k * long / 5, 0, -.3), (-long / 2 + k * long / 5, p.r.uniform(-.03, .03), 1.2), .11, .13, p.shade(TIMBER, .15)) for k in range(5)]; [p.beam((-long / 2, -.06, z + p.r.uniform(-.02, .02)), (long / 2, -.06, z + p.r.uniform(-.02, .02)), .04, .1, p.shade(TIMBER, .15)) for z in (.4, .75, 1.08)]; return p

def bus(seed=1):
    """An old double-decker made into a hospitality bus, its top open under a canvas."""
    p = Piece(seed); L, w = 9.2, 1.22; c = (.62, .07, .07); cream = (.88, .83, .7); strips = [c, c, c, c, c]; shell(p, [(-L / 2, body(w, .45, 2.6, .05)), (L / 2 - .3, body(w, .45, 2.6, .05)), (L / 2, body(w * .96, .45, 2.5, .15))], strips)
    p.block((0, 0, 2.62), (L, w * 2 + .04, .14), cream); [p.block((0, s * w, 3.05), (L, .06, .75), c, 'metal') for s in (-1, 1)]; [p.block((s * (L / 2 - .03), 0, 3.05), (.06, w * 2, .75), c, 'metal') for s in (-1, 1)]; [windows(p, (-.3, -s * (w + .012), 1.85), (L - 1.6, .85), 7, s) for s in (1, -1)]; p.face([(L / 2 + .012, -.95, 1.4), (L / 2 + .012, .95, 1.4), (L / 2 + .012, .95, 2.25), (L / 2 + .012, -.95, 2.25)], GLASS, 'glass'); p.block((L / 2, 0, .62), (.12, 2.2, .3), DARK); [p.tube([(L / 2, s * .75, .95), (L / 2 + .06, s * .75, .95)], [.14, .12], 9, (.92, .9, .8), 'glass') for s in (-1, 1)]
    [tyre(p, (x, s * 1.02, .48), .48, .3, cream) for x in (-2.9, 2.9) for s in (-1, 1)]; [p.beam((x, s * w, 3.4), (x, s * w, 4.75), .05, .05, WHITE, 'metal') for x in (-L / 2 + .2, 0, L / 2 - .2) for s in (-1, 1)]
    for s in (-1, 1): q = [(-L / 2, s * (w + .1), 4.7), (L / 2, s * (w + .1), 4.7), (L / 2, 0, 5.05), (-L / 2, 0, 5.05)]; p.face(q[::-s], cream); p.face(q[::s], mix(cream, BLACK, .25)); p.sheet('banner1', [(-s * 3.6, -s * (w + .035), 2.75), (s * 3.6, -s * (w + .035), 2.75), (s * 3.6, -s * (w + .035), 3.37), (-s * 3.6, -s * (w + .035), 3.37)][:4], 0, False)
    [person(p, x, -.7, -math.pi / 2, '', 2.7) for x in (-2.6, -1, 1.4, 2.4)]; p.boxes = [(0, 0, L / 2, w, 0)]; return p

GB = {'burger': burger, 'icecream': lambda: burger(2, (.93, .8, .84), (.35, .7, .85), 'icecream'), 'marquee': marquee, 'rotunda': rotunda, 'caravan-1': caravan, 'caravan-2': lambda: caravan(2, (.2, .35, .55)), 'picnic': picnic, 'rails': rails, 'bus': bus, 'post': lambda: marshal(5, WHITE, (.3, .42, .3), ORANGE, .7, 'banner2'), 'flag': lambda: flags(1, ['gb'], 9, 1, 2.2, 1.3), 'flags': lambda: flags(2, ['gb', 'cheq', 'gb', 'green', 'gb'], 6.5)}

# ---- Belgium, Netherlands, Germany, Austria

def pagodas(seed=1, n=3):
    """White pagoda tents in a row, the sign of a paddock club on the continent."""
    p = Piece(seed); [tent(p, at((k - (n - 1) / 2) * 5, 0), 4.9, 4.9, 2.5, 5, WHITE, walls=(2,) if k % 2 else (1, 2), edge=WHITE) for k in range(n)]; [(p.tube([(x, -.6, 0), (x, -.6, 1.05), (x, -.6, 1.08)], [.04, .04, .35], 9, WHITE), p.tube([(x + .8, .8, 0), (x + .8, .8, 1.05), (x + .8, .8, 1.08)], [.04, .04, .35], 9, WHITE)) for k in range(n) for x in [(k - (n - 1) / 2) * 5 - .6]]; person(p, -4.2, -.4, .6); person(p, 1, -.9, 2.6); p.boxes = [(0, 0, n * 2.5, 2.5, 0)]; return p

def hut(seed, colour, roof, sign, lights=False, tables=2):
    """A wooden snack hut with a counter and tables: friterie, sausages, waffles."""
    p = Piece(seed); W, D = 4.2, 2.6; r = p.r
    for k in range(9): [p.block((0, s * D / 2, .15 + k * .28 + .1), (W, .06, .26), p.shade(colour, .1)) for s in ((1, -1) if not 3 < k < 8 else (1,))]; [p.block((s * W / 2, 0, .15 + k * .28 + .1), (.06, D, .26), p.shade(colour, .1)) for s in (-1, 1)]
    p.block((0, .1, 1.5), (W - .1, D - .3, 2.4), (.12, .09, .07)); hatch(p, -W / 2 + .12, W / 2 - .12, 1.24, 2.4); p.block((0, -D / 2 - .15, 1.2), (W, .5, .06), p.shade(TIMBER)); [p.block((s * (W / 2 - .05), -D / 2, 1.9), (.12, .1, 1.45), p.shade(colour)) for s in (-1, 1)]
    for s in (-1, 1): q = [(-W / 2 - .35, s * (D / 2 + .55), 2.45), (W / 2 + .35, s * (D / 2 + .55), 2.45), (W / 2 + .35, 0, 3.4), (-W / 2 - .35, 0, 3.4)]; p.face(q[::-s], roof, 'ribbed'); p.face(q[::s], mix(roof, BLACK, .4)); p.face([(s * W / 2, -D / 2, 2.6), (s * W / 2, D / 2, 2.6), (s * W / 2, 0, 3.32)][::s], p.shade(colour))
    p.sheet(sign, [(-1.9, -D / 2 - .6, 2.32), (1.9, -D / 2 - .6, 2.32), (1.9, -D / 2 - .5, 2.98), (-1.9, -D / 2 - .5, 2.98)], 0, False); p.block((0, -D / 2 - .5, 2.64), (3.9, .05, .7), DARK); p.sheet('menu', [(W / 2 - 1.05, -D / 2 - .04, 1.35), (W / 2 - .2, -D / 2 - .04, 1.35), (W / 2 - .2, -D / 2 - .04, 2.4), (W / 2 - 1.05, -D / 2 - .04, 2.4)], 0, False); person(p, -.6, -.7, -math.pi / 2, 'vendor', .3); [p.block((-1.5 + k * .3, -D / 2 - .1, 1.32), (.16, .16, .18), [RED, YELLOW, WHITE][k % 3]) for k in range(3)]; [bench(p, -1.4 + k * 2.8, -D / 2 - 2.6, r.uniform(-.3, .3)) for k in range(tables)]; tables and parasol(p, -1.4, -D / 2 - 2.6, [YELLOW, RED] if lights else [WHITE, GREEN]); p.boxes = [(0, 0, W / 2, D / 2, 0)]; return p

def wagon(seed=1):
    """A sausage trailer with a round roof, as at every fair in Germany and Austria."""
    p = Piece(seed); L = 5; ring = lambda x: (x, [(1.05, .55), (1.05, 2.4), (.75, 2.72), (0, 2.86), (-.75, 2.72), (-1.05, 2.4), (-1.05, .55)]); shell(p, [ring(-L / 2), ring(L / 2)], [RED, WHITE, WHITE, WHITE, WHITE, RED]); hatch(p, -1.9, 1.9, 1.35, 2.33); p.block((0, -1.25, 1.35), (4, .45, .06), STEEL, 'metal'); awning(p, -2.1, 2.1, -2.2, -1.07, 2.35, 2.62, [RED, WHITE], .2); p.sheet('wurst', [(-2.1, -1.09, 2.72), (2.1, -1.09, 2.72), (2.1, -1.09, 3.3), (-2.1, -1.09, 3.3)], 0, False); p.block((0, -1.04, 3), (4.3, .06, .62), DARK); [tyre(p, (x, s * .95, .32), .32, .2) for x in (-.4, .4) for s in (-1, 1)]; p.block((0, -1.18, .9), (4, .26, .84), RED); person(p, .5, -.72, -math.pi / 2, 'vendor', .5); [(p.tube([(x, -3.6, 0), (x, -3.6, 1.05), (x, -3.6, 1.09)], [.05, .04, .38], 9, WHITE)) for x in (-1.6, .4, 2.1)]; parasol(p, .4, -3.6, [YELLOW, YELLOW, WHITE, WHITE], 2.5, 1.5); person(p, -1.2, -3.2, -1); p.boxes = [(0, 0, L / 2, 1.1, 0)]; return p

def dome(seed, colour, flag=None):
    """A tent of the fans who camp beside the track, with a flag on a rod."""
    p = Piece(seed); r = p.r; R, H, n = 1.5, 1.35, 12; rows = [[(V((R * math.cos(f) * math.cos(t) * 1.15, R * math.cos(f) * math.sin(t), H * math.sin(f))), colour if (j // 3) % 2 else mix(colour, WHITE, .55)) for j in range(n) for t in [TAU * j / n]] for f in (0, .4, .8, 1.2, 1.5)]; p.skin(rows, 'plain'); p.face([q for q, _ in rows[-1]], colour); p.face([(1.35, -.45, .02), (1.35, .45, .02), (1.02, 0, .98)], DARK); chair(p, 2.4, .5, 2.8, [BLUE, GREEN][seed % 2]); chair(p, 2.5, -.6, 3.4, DARK); p.block((2.1, 1.3, .2), (.5, .35, .38), (.15, .35, .7)); p.tube([(1.9, -1.4, .45), (1.9, -1.4, .5), (1.9, -1.4, .72)], [.05, .22, .26], 9, BLACK, 'metal'); [p.beam((1.9, -1.4, .5), (1.9 + .25 * math.cos(a), -1.4 + .25 * math.sin(a), 0), .02, .02, STEEL, 'metal') for a in (0, 2.1, 4.2)]
    if flag: flagpole(p, -1.7, -1.1, 4.4, flag, 1.4, .9)
    p.rounds = [(0, 0, 1.4)]; return p

def camper(seed=1, colour=(.86, .87, .85), stripe=(.2, .42, .5)):
    """A camper van with a bed over its cab, a bicycle rack and an awning."""
    p = Piece(seed); L = 5.8; van(p, at(-.5, 0), 4.8, 2.16, 2.85, colour, .45, stripe=stripe, r=.34); shell(p, [(1.9, body(.98, .5, 2)), (2.45, body(.98, .5, 1.95)), (2.85, body(.96, .5, 1.25, .08)), (3.4, body(.9, .5, 1.05, .08))], colour); p.block((2.2, 0, 2.48), (1.1, 2.1, .72), colour, 'metal', .16); p.face([(2.47, -.85, 1.85), (2.47, .85, 1.85), (2.87, .85, 1.28), (2.87, -.85, 1.28)][::-1], GLASS, 'glass'); [p.face([(1.95, s * .995, 1.25), (2.75, s * .99, 1.25), (2.42, s * .99, 1.8), (1.95, s * .995, 1.8)][::-s], GLASS, 'glass') for s in (-1, 1)]; [windows(p, (-1.6, -s * 1.09, 1.9), (1.5, .6), 1, s, GLASS, .04) for s in (1, -1)]; windows(p, (2.2, -1.06, 2.5), (.7, .3), 1); p.block((-.1, -1.09, 1.55), (.62, .03, 1.9), WHITE); [tyre(p, (2.5, s * .86, .34), .34, .2) for s in (-1, 1)]; p.block((3.42, 0, .62), (.1, 1.8, .25), DARK)
    awning(p, -2.6, .9, -3.3, -1.1, 2.15, 2.6, [mix(stripe, WHITE, .2), WHITE], .12); [p.beam((x, -3.3, 0), (x, -3.3, 2.15), .04, .04, STEEL, 'metal') for x in (-2.6, .9)]; p.block((-.9, -2.4, .68), (1.1, .65, .04), WHITE); [p.beam((-.9 + a * .5, -2.4 + b * .28, 0), (-.9 + a * .5, -2.4 + b * .28, .68), .03, .03, STEEL, 'metal') for a in (-1, 1) for b in (-1, 1)]; chair(p, -2, -2.4, .1, GREEN); chair(p, .2, -2.5, 3, GREEN); p.boxes = [(0, 0, 3, 1.1, 0)]; return p

def alp(seed=1):
    """An alpine hut: white plaster below, dark timber above, a wide roof, flowers along the balcony. After the huts around Spielberg."""
    p = Piece(seed); W, D = 9, 7.5; wood = (.34, .2, .11); p.block((0, 0, 1.4), (W, D, 2.8), (.9, .88, .82)); [p.block((0, s * D / 2, 2.95 + k * .3), (W, .1, .28), p.shade(wood)) for s in (-1, 1) for k in range(8)]; p.block((0, 0, 4), (W - .1, D - .1, 2.4), mix(wood, BLACK, .4))
    for s in (-1, 1):
        for k in range(11): z = 2.95 + k * .3; f = clamp((6.8 - z) / 1.65) if z > 5.2 else 1; p.block((s * W / 2, 0, z), (.1, D * f, .28), p.shade(wood))
        q = [(-W / 2 - 1.1, s * (D / 2 + 1.3), 4.72), (W / 2 + 1.1, s * (D / 2 + 1.3), 4.72), (W / 2 + 1.1, 0, 6.95), (-W / 2 - 1.1, 0, 6.95)]; p.face(q[::-s], (.38, .3, .26)); p.face([(x, y, z - .16) for x, y, z in q][::s], wood); p.beam(q[0], q[3], .1, .3, wood); p.beam(q[1], q[2], .1, .3, wood)
    p.block((0, -D / 2 - .7, 2.86), (W, 1.4, .12), wood); [p.block((-W / 2 + .1 + k * .2, -D / 2 - 1.36, 3.4), (.13, .04, .95), p.shade(wood, .15)) for k in range(45)]; p.block((0, -D / 2 - 1.45, 3.75), (W, .22, .18), wood); [p.boulder((-W / 2 + .3 + k * .42, -D / 2 - 1.47, 3.9), .2, [(.8, .1, .12), (.85, .2, .35), (.2, .42, .15)][k % 3], 1, .8, 3, bevel=0, kind='plain') for k in range(21)]
    for x in (-3, 0, 3): windows(p, (x, -D / 2 - .06, 4.1), (1.1, 1.2), 2); [p.block((x + s * .82, -D / 2 - .07, 4.1), (.42, .06, 1.2), GREEN) for s in (-1, 1)]; (x and windows(p, (x, -D / 2 - .01, 1.55), (1.2, 1.3), 2))
    p.block((0, -D / 2 - .02, 1.1), (1.2, .08, 2.2), wood); p.block((2.4, 1, 7), (.8, .8, 1.6), (.85, .83, .78)); bench(p, -3, -D / 2 - 3); bench(p, 0, -D / 2 - 3.1); parasol(p, -3, -D / 2 - 3, [RED, WHITE], 2.6, 1.6); flagpole(p, W / 2 + 2, -D / 2 - 1, 8, 'at', 2, 1.3); p.boxes = [(0, 0, W / 2, D / 2, 0)]; return p

def concrete(seed=1):
    """A slender concrete stand from the sixties with a folded roof, after the old stand of Zandvoort."""
    p = Piece(seed); n, b = 6, 4; W = n * b; C = (.72, .71, .68)
    for k in range(7): p.block((0, -3.4 + k * .95, .45 + k * .48), (W, .97, .9 + k * .02), C, 'concrete'); p.block((0, -3.55 + k * .95, .98 + k * .48), (W - .4, .4, .06), (.85, .4, .08) if k % 2 else (.15, .3, .55))
    for k in range(n + 1): x = -W / 2 + k * b; p.beam((x, 3.2, 0), (x, 2.6, 7.6), .35, .55, C, 'concrete'); p.beam((x, 3, 7.5), (x, -4.4, 8.3), .3, .4, C, 'concrete')
    for k in range(n):
        x = -W / 2 + k * b
        for a, c, z0, z1 in ((x, x + b / 2, 7.75, 8.6), (x + b / 2, x + b, 8.6, 7.75)): q = [(a, -4.8, z0 + .7), (c, -4.8, z1 + .7), (c, 3.6, z1 - .1), (a, 3.6, z0 - .1)]; p.face(q, (.8, .79, .76), 'concrete'); p.face([(u, v, w - .14) for u, v, w in q][::-1], mix(C, BLACK, .25)); p.face([(a, -4.8, z0 + .56), (c, -4.8, z1 + .56), (c, -4.8, z1 + .7), (a, -4.8, z0 + .7)], WHITE)
    p.block((0, 3.3, 2.2), (W, .2, 4.4), C, 'concrete'); r = p.r; [person(p, x * .62 + r.uniform(-.06, .06), -3.45 + k * .95, -math.pi / 2, 'seat', .43 + k * .48) for k in range(1, 7) for x in sorted(r.sample(range(-17, 18), 11))]; p.boxes = [(0, 0, W / 2, 3.6, 0)]; return p

EU = {'pagodas': pagodas, 'frites': lambda: hut(1, (.75, .6, .3), (.6, .12, .1), 'frites', True), 'waffles': lambda: hut(2, (.55, .36, .22), GREEN, 'waffles', False, 1), 'wagon': wagon, 'dome-1': lambda: dome(1, BLUE, 'eu1'), 'dome-2': lambda: dome(2, ORANGE, 'eu2'), 'dome-3': lambda: dome(3, GREEN), 'camper-1': camper, 'camper-2': lambda: camper(2, (.88, .84, .74), (.6, .3, .12)), 'alp': alp, 'concrete': concrete, 'post': lambda: marshal(6, ORANGE, (.85, .86, .86), ORANGE, 1.9, 'banner2'), 'flag': lambda: flags(1, ['eu1'], 9, 1, 2.4, 1.5), 'flags': lambda: flags(2, ['eu1', 'eu2', 'eu1', 'cheq', 'eu1', 'eu2', 'eu1'], 8)}

# ---- United States: Laguna Seca, Road Atlanta and the Ford tracks

def bleacher(seed=1, rows=7, long=12):
    """An aluminium bleacher that is towed in for the weekend."""
    p = Piece(seed); r = p.r; A = (.74, .76, .78); y = lambda k: k * .62; n = int(long / .62 / 2) - 1
    for k in range(rows):
        p.block((0, y(k), .78 + k * .32), (long, .28, .045), A, 'metal'); p.block((0, y(k) - .32, .42 + k * .32), (long, .26, .04), mix(A, GREY, .4), 'metal')
        for x in sorted(r.sample(range(-n, n + 1), int(n * 1.1))): person(p, x * .62 + r.uniform(-.06, .06), y(k), -math.pi / 2, 'seat', .34 + k * .32)
    for j in range(5):
        x = (j - 2) * long / 4.2; p.beam((x, -.5, .3), (x, y(rows - 1), .7 + (rows - 1) * .32), .06, .09, STEEL, 'metal'); [p.beam((x, y(k), 0), (x, y(k), .75 + k * .32), .05, .05, STEEL, 'metal') for k in range(0, rows, 2)]; p.beam((x, -.5, .06), (x, y(rows - 1), .06), .06, .06, STEEL, 'metal'); p.beam((x, .6, .1), (x, y(rows - 1), 2.4), .04, .04, STEEL, 'metal')
    H = .75 + (rows - 1) * .32; [p.beam((-long / 2, y(rows - 1) + .3, H + z), (long / 2, y(rows - 1) + .3, H + z), .04, .04, STEEL, 'metal') for z in (.5, 1)]; [p.beam((-long / 2 + j * long / 8, y(rows - 1) + .3, H - .3), (-long / 2 + j * long / 8, y(rows - 1) + .3, H + 1), .04, .04, STEEL, 'metal') for j in range(9)]
    for s in (-1, 1): [p.beam((s * long / 2, -.3, .6 + z), (s * long / 2, y(rows - 1) + .3, H + z), .04, .04, STEEL, 'metal') for z in (.5, 1)]
    p.boxes = [(0, y(rows) / 2 - .3, long / 2, y(rows) / 2, 0)]; return p

def coach(seed=1, base=(.86, .84, .78), swoosh=(.45, .3, .2)):
    """A class A motorhome with its slide-out and awning out, 11 m."""
    p = Piece(seed); L, w = 11, 1.26; ring = lambda k, z0, z1: body(w * k, z0, z1, .22); shell(p, [(-L / 2, ring(1, .45, 3.35)), (L / 2 - .7, ring(1, .45, 3.35)), (L / 2 - .12, ring(.98, .45, 3.05)), (L / 2, ring(.95, .45, 1.6))], base); p.face([(L / 2 - .1, -1.08, 2.95), (L / 2 - .1, 1.08, 2.95), (L / 2 + .012, 1.08, 1.6), (L / 2 + .012, -1.08, 1.6)][::-1], GLASS, 'glass'); p.block((L / 2 + .02, 0, .75), (.08, 2, .3), DARK); [p.block((L / 2 + .02, s * .9, 1.12), (.05, .34, .2), WHITE, 'glass') for s in (-1, 1)]
    for s in (1, -1):
        for k in range(3): z = .85 + k * .3; f = [(-L / 2 + .1, -s * (w + .012), z), (L / 2 - .9 - k * .9, -s * (w + .012), z + .25), (L / 2 - 1.3 - k * .9, -s * (w + .012), z + .5), (-L / 2 + .1, -s * (w + .012), z + .22)]; p.face(f[::s], [swoosh, mix(swoosh, BLACK, .4), mix(swoosh, WHITE, .35)][k])
        windows(p, (3.4, -s * (w + .015), 2.35), (1.4, .75), 1, s, GLASS, .03); windows(p, (-3.8, -s * (w + .015), 2.45), (1.2, .55), 1, s, GLASS, .03)
    p.block((-.4, -w - .28, 2), (3.4, .6, 1.9), base, 'metal', .03); windows(p, (-.4, -w - .595, 2.35), (2.4, .7), 2); p.block((2.3, -w - .02, 1.65), (.72, .03, 2), mix(base, WHITE, .4)); [p.block((x, 0, 3.48), (1, .9, .26), WHITE, 'metal', .06) for x in (-3, 1.4)]; [tyre(p, (x, s * 1.06, .46), .46, .28, STEEL) for x in (-2.9, -1.9, 3.7) for s in (-1, 1)]
    awning(p, -4.6, 1.9, -4, -w - .03, 2.45, 3.05, [mix(swoosh, WHITE, .15), mix(swoosh, WHITE, .75)], .15); [p.beam((x, -4, 0), (x, -4, 2.45), .045, .045, STEEL, 'metal') for x in (-4.6, 1.9)]; [chair(p, x, -3, a, c) for x, a, c in ((-3.6, -1.4, BLUE), (-2.6, -1.6, RED), (.9, -1.5, BLUE))]; p.block((-.6, -3, .7), (1.5, .7, .04), WHITE); [p.beam((-.6 + a * .65, -3 + b * .3, 0), (-.6 + a * .65, -3 + b * .3, .7), .03, .03, STEEL, 'metal') for a in (-1, 1) for b in (-1, 1)]; p.tube([(3.4, -2.5, .55), (3.4, -2.5, .62), (3.4, -2.5, .9), (3.4, -2.5, 1)], [.06, .28, .28, .1], 10, BLACK, 'metal'); person(p, 3.3, -3.1, 1.5); p.boxes = [(0, 0, L / 2, w, 0)]; return p

def classc(seed=1):
    """A class C motorhome: a van's nose under a bed."""
    p = camper(seed, (.9, .9, .88), (.75, .2, .1)); return p

def tailgate(seed=1, colour=(.55, .08, .08)):
    """A pickup backed up to the fence with a canopy over its bed, a flag and coolers."""
    p = Piece(seed); L, w = 5.8, 1; shell(p, [(-L / 2, body(w, .55, 1.12, .05)), (-.6, body(w, .55, 1.12, .05)), (-.59, body(w, .55, 1.15, .05)), (1.3, body(w, .55, 1.15, .05)), (L / 2 - .1, body(w * .97, .55, 1.08, .1)), (L / 2, body(w * .92, .55, .95, .1))], colour); shell(p, [(-.6, body(.88, 1.1, 1.72)), (-.45, body(.86, 1.1, 1.88)), (.75, body(.86, 1.1, 1.88)), (1.4, body(.9, 1.1, 1.2, .05))], colour); p.face([(.8, -.78, 1.84), (.8, .78, 1.84), (1.42, .84, 1.2), (1.42, -.84, 1.2)][::-1], GLASS, 'glass')
    for s in (-1, 1): p.face([(-.5, s * .895, 1.2), (1.2, s * .915, 1.2), (.72, s * .875, 1.76), (-.42, s * .875, 1.76)][::-s], GLASS, 'glass'); [tyre(p, (x, s * .88, .4), .4, .26) for x in (-1.85, 1.95)]
    p.block((-1.75, 0, 1.125), (2.1, 1.6, .02), BLACK); p.block((L / 2, 0, .62), (.12, 1.9, .22), STEEL, 'metal'); [p.block((L / 2 - .02, s * .72, .9), (.05, .34, .18), WHITE, 'glass') for s in (-1, 1)]; p.block((-L / 2 - .3, 0, .86), (.6, 1.6, .05), colour, 'metal'); tent(p, at(-4.4, 0), 3, 3, 2.3, 3.2, BLUE, swoop=False); chair(p, -4, .7, 0, RED); chair(p, -4, -.6, 0, BLUE); person(p, -4.9, .1, 0); person(p, -4, -.6, 0, 'seat'); p.block((-1.6, .4, 1.32), (.7, .42, .4), RED, 'plain', .03); p.block((-1.6, .4, 1.54), (.72, .44, .07), WHITE); flagpole(p, -2.75, .9, 5.4, 'us', 1.6, .95); p.boxes = [(0, 0, L / 2, w, 0)]; p.rounds = [(-4.4, 0, 1.3)]; return p

def billboard(seed=1, picture='board1'):
    """A roadside billboard on steel posts with a walkway and lamps."""
    p = Piece(seed); W, H, z = 11, 4.2, 3.2; [p.beam((x, .3, -.4), (x, .3, z + H), .28, .36, (.3, .32, .34), 'metal') for x in (-3.8, 0, 3.8)]; p.block((0, 0, z + H / 2), (W, .16, H), LIGHT, 'metal'); p.sheet(picture, [(-W / 2 + .12, -.09, z + .12), (W / 2 - .12, -.09, z + .12), (W / 2 - .12, -.09, z + H - .12), (-W / 2 + .12, -.09, z + H - .12)], 0, False); [p.beam((x, .2, z + H * .4), (x, 2.2, 0), .12, .12, (.3, .32, .34), 'metal') for x in (-3.8, 3.8)]; p.block((0, -.7, z - .15), (W, .8, .06), GREY, 'ribbed'); [p.beam((x, .1, z - .2), (x, -1.1, z - .2), .06, .1, STEEL, 'metal') for x in (-5, -2.5, 0, 2.5, 5)]; [(p.beam((x, -.9, z - .1), (x, -1.6, z + .1), .04, .04, STEEL, 'metal'), p.block((x, -1.6, z + .14), (.5, .2, .16), DARK, 'metal')) for x in (-3.6, 0, 3.6)]; p.boxes = [(0, .3, 4, .3, 0)]; return p

def foodtruck(seed=1, colour=(.12, .5, .52), sign='tacos'):
    p = Piece(seed); van(p, at(-.6, 0), 5.2, 2.2, 3, colour, .6, r=.42, chamfer=.14); shell(p, [(1.95, body(1.05, .6, 2.6)), (2.6, body(1.05, .6, 2.5)), (3, body(1, .6, 1.5, .1)), (3.25, body(.95, .6, 1.35, .1))], colour); p.face([(2.63, -.9, 2.35), (2.63, .9, 2.35), (3.02, .88, 1.55), (3.02, -.88, 1.55)][::-1], GLASS, 'glass'); hatch(p, -2, .8, 1.5, 2.53); p.block((-.6, -1.3, 1.5), (3, .45, .05), STEEL, 'metal'); awning(p, -2.1, .9, -2.3, -1.12, 2.55, 2.85, [ORANGE, WHITE], .16); p.block((-.6, -1.23, 1.05), (4.8, .28, .86), colour); p.sheet(sign, [(-3, -1.38, .75), (1.8, -1.38, .75), (1.8, -1.38, 1.42), (-3, -1.38, 1.42)], 0, False); p.sheet('menu', [(1.1, -1.13, 1.5), (1.8, -1.13, 1.5), (1.8, -1.13, 2.5), (1.1, -1.13, 2.5)], 0, False); person(p, -.9, -.78, -math.pi / 2, 'vendor', .65); [tyre(p, (2.35, s * .95, .42), .42, .24) for s in (-1, 1)]; p.block((-1.5, .2, 3.2), (.8, .8, .4), STEEL, 'metal'); bench(p, -2.8, -3.6, .2, RED); parasol(p, -2.8, -3.6, [RED, WHITE]); p.boxes = [(0, 0, 3.2, 1.1, 0)]; return p

def watertower(seed=1):
    """A steel water tower on five legs with the track's colours."""
    p = Piece(seed); H, R, n = 24, 5.2, 24; prof = [(.1, H - 2.4), (2.4, H - 2), (4.2, H - .9), (R, H + .8), (R + .02, H + 1), (R + .02, H + 4), (R, H + 4.2), (R + .5, H + 4.2), (4.2, H + 5.9), (2.2, H + 6.9), (.05, H + 7.2)]; p.skin([[(V((r * math.cos(t), r * math.sin(t), z)), WHITE if i < 4 or i > 6 else BLUE) for j in range(n) for t in [TAU * j / n]] for i, (r, z) in enumerate(prof)], 'metal')
    for k in range(5): t = TAU * (k + .25) / 5; u = TAU * (k + 1.25) / 5; a, b = (lambda f, t=t: V(((R + 1.4 - 1.5 * f) * math.cos(t), (R + 1.4 - 1.5 * f) * math.sin(t), (H + .6) * f)) for _ in (0, 1)); c = lambda f: V(((R + 1.4 - 1.5 * f) * math.cos(u), (R + 1.4 - 1.5 * f) * math.sin(u), (H + .6) * f)); p.tube([a(-.01), a(1)], [.3, .26], 8, WHITE, 'metal'); [p.beam(a(f), c(f), .14, .14, WHITE, 'metal') for f in (.34, .67)]; [(p.beam(a(f), c(f + .33), .05, .05, STEEL, 'metal'), p.beam(c(f), a(f + .33), .05, .05, STEEL, 'metal')) for f in (.01, .34, .66)]
    p.tube([(0, 0, 0), (0, 0, H - 2)], [.55, .55], 10, WHITE, 'metal'); m = 10
    for s in (0, math.pi):
        for k in range(m): f = lambda q: (math.sin(s + (q / m - .5) * 1.7) * (R + .06), -math.cos(s + (q / m - .5) * 1.7) * (R + .06)); a, b = f(k), f(k + 1); p.cloth.append([f'tower:{k}/{m}', [round(v, 3) for q in ((*a, H + 1.15), (*b, H + 1.15), (*b, H + 3.85), (*a, H + 3.85)) for v in (q[0], q[2], -q[1])], 0, 0])
    p.tube([(0, 0, H + 7.1), (0, 0, H + 8)], [.08, .05], 6, RED, 'lamp'); p.boxes = [(0, 0, .6, .6, 0)]; p.rounds = [((R + 1.4) * math.cos(TAU * (k + .25) / 5), (R + 1.4) * math.sin(TAU * (k + .25) / 5), .4) for k in range(5)]; return p

def golf(seed=1, colour=WHITE):
    p = Piece(seed); shell(p, [(-1.15, body(.58, .3, .75, .05)), (.35, body(.58, .3, .42, .05)), (.75, body(.58, .3, .5, .05)), (1.15, body(.52, .3, .72, .1))], colour); p.block((-.35, 0, .82), (.5, 1.05, .14), (.75, .68, .55), 'plain', .04); p.block((-.62, 0, 1.1), (.12, 1.05, .45), (.75, .68, .55), 'plain', .04); [p.beam((x, s * .54, .6), (x * .85, s * .52, 1.88), .035, .035, BLACK, 'metal') for x in (-1, .85) for s in (-1, 1)]; p.block((-.1, 0, 1.92), (2, 1.2, .07), colour, 'plain', .02); [tyre(p, (x, s * .52, .22), .22, .18) for x in (-.8, .8) for s in (-1, 1)]; person(p, -.38, .25, 0, 'seat', -.05); p.boxes = [(0, 0, 1.1, .6, 0)]; return p

US = {'bleacher': bleacher, 'coach-1': coach, 'coach-2': lambda: coach(2, (.2, .22, .26), (.75, .12, .1)), 'classc': classc, 'tailgate-1': tailgate, 'tailgate-2': lambda: tailgate(2, (.75, .77, .8)), 'billboard-1': billboard, 'billboard-2': lambda: billboard(2, 'board2'), 'billboard-3': lambda: billboard(3, 'board3'), 'foodtruck': foodtruck, 'foodtruck-2': lambda: foodtruck(2, (.55, .12, .1), 'bbq'), 'watertower': watertower, 'golf': golf, 'post': lambda: marshal(7, STEEL, WHITE, WHITE, 2.2, 'banner2'), 'flag': lambda: flags(1, ['us'], 14, 1, 4, 2.4), 'flags': lambda: flags(2, ['us', 'cheq', 'us', 'blue', 'us'], 8)}
