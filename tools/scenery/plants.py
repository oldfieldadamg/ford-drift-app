"""Plants of the desert. far: the same plant with a tenth of the triangles, for when it is far away."""
from shapes import *

BARK, GREY = (.36, .29, .23), (.55, .49, .42)

def clump(p, c, size, green, light, far, leaves=110, core=True):
    """Leaves on a ball: lit like the ball, so that it looks soft."""
    r = p.r; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=1); k0 = r.uniform(0, 50); s = V(size); f0 = .96 if far else .72
    if core or far:
        for f in b.faces: pts = [c + V((v.co.x * s.x, v.co.y * s.y, v.co.z * s.z)) * f0 * (1 + .4 * bumps(v.co.x * 1.5 + k0, v.co.y * 1.5, v.co.z * 1.5)) for v in f.verts]; p.face(pts, [mix(mix(green, (.08, .09, .05), .35), light, clamp((q.z - c.z) / s.z * .5 + .3, 0, .8)) if far else mix(green, (.05, .06, .03), .5) for q in pts], 'leaf', True)
    b.free()
    if far: return
    for i in range(leaves):  # evenly over the ball
        z = 1 - 2 * (i + .5) / leaves; t = i * 2.399963 + k0; d = V((math.sqrt(1 - z * z) * math.cos(t), math.sqrt(1 - z * z) * math.sin(t), z)); q = c + V((d.x * s.x, d.y * s.y, d.z * s.z)) * r.uniform(.62, .95)
        out = (d + V((r.gauss(0, .5), r.gauss(0, .5), r.gauss(0, .5) + .15))).normalized(); long = s.length * r.uniform(.13, .26); p.blade(q, q + out * long, long * r.uniform(.55, .9), mix(green, (.1, .12, .06), r.uniform(0, .3)), mix(green, light, r.uniform(.3, 1)), normal=(d + V((0, 0, .35))).normalized())

def limb(p, a, d, long, thick, far, tint, bends=.35, steps=5, sides=7, tip=.45):
    """A branch that winds. Returns its places and directions."""
    r = p.r; path = [V(a)]; d = V(d).normalized(); turn = V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .5))) * bends
    for k in range(steps): d = (d + turn * (1 / steps) + V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .6))) * bends * .3).normalized(); path.append(path[-1] + d * long / steps)
    w = [thick * (1 - (1 - tip) * k / steps) for k in range(steps + 1)]; k0 = r.uniform(0, 9)
    if far: p.tube([path[0], path[len(path) // 2], path[-1]], [w[0], w[len(w) // 2], w[-1]], 3, tint(0, 0), cap=False)
    else: p.tube(path, w, sides, None, 'plain', True, True, lambda i, j: 1 + .3 * math.sin(j * 2.1 + i * .7 + k0), tint)
    return path, d

def juniper(seed, tall=3.4, dead=False, far=False):
    """Utah juniper: a twisted trunk of grey strands, bare limbs, leaves in separate clumps."""
    p = Piece(seed); r = p.r; tint = lambda i, j: mix(GREY if j % 2 else BARK, (.62, .54, .45) if dead else (.3, .22, .17), .5 * r.random()); lean = V((r.uniform(-.5, .5), r.uniform(-.5, .5), 1)); base = tall * .075
    if not far:
        for k in range(5): t = TAU * k / 5 + r.uniform(-.4, .4); d = V((math.cos(t), math.sin(t), 0)); p.tube([d * base * .3 + V((0, 0, base * 1.6)), d * base * 1.3 + V((0, 0, base * .4)), d * base * 2.4 + V((0, 0, -.12))], [base * .55, base * .4, base * .12], 5, None, tint=tint, cap=False)
    trunk, up = limb(p, (0, 0, -.1), lean, tall * .45, base * 1.15, far, tint, .5, 6, 9, .6); n = 7 if dead else 6; ends = []
    for k in range(n):
        a = trunk[2 + k * 5 // n if len(trunk) > 6 else -1]; t = TAU * k / n + r.uniform(-.5, .5); d = V((math.cos(t), math.sin(t), r.uniform(.35, 1.3))); long = tall * r.uniform(.26, .42); path, e = limb(p, a, d, long, base * .55, far, tint, .6, 4, 5, .3); ends.append((path[-1], e))
        if not far and (dead or k % 2):
            for _ in range(3 if dead else 1): i = r.randrange(1, len(path)); limb(p, path[i], e + V((r.gauss(0, 1), r.gauss(0, 1), r.uniform(-.2, .8))), long * .5, base * .22, False, tint, .5, 3, 3, .1)
    ends.append((trunk[-1] + up * tall * .16, up))
    if not dead:
        green, light = r.choice([((.31, .36, .19), (.57, .59, .33)), ((.28, .34, .2), (.5, .56, .34)), ((.35, .36, .18), (.62, .59, .32))])
        for q, d in ends:
            s = tall * r.uniform(.13, .19); clump(p, q, (s * 1.2, s * 1.2, s * .85), green, light, far, 105)
            if r.random() < .75: e = q + V((r.gauss(0, 1), r.gauss(0, 1), r.uniform(-.3, .7))) * s * .9; clump(p, e, (s * .8, s * .8, s * .6), green, light, far, 60)
    p.rounds = [(0, 0, max(.25, base * 1.3))]; return p

def sage(seed, size=.75, far=False):
    """Big sagebrush: silver green, upright sprays on grey stems, open at the foot."""
    p = Piece(seed); r = p.r; green, light = r.choice([((.52, .56, .45), (.76, .78, .66)), ((.49, .54, .45), (.71, .75, .65)), ((.55, .55, .41), (.8, .75, .54))])
    if far: clump(p, V((0, 0, size * .5)), (size * .75, size * .75, size * .5), mix(green, (.3, .3, .24), .3), light, True); return p
    for k in range(5): t = TAU * k / 5 + r.random(); limb(p, (0, 0, -.05), (math.cos(t) * .8, math.sin(t) * .8, 1), size * .6, size * .035, False, lambda i, j: (.36, .31, .27), .5, 2, 3, .4)
    for k in range(190):
        t = r.uniform(0, TAU); f = math.sqrt(r.random()); a = V((math.cos(t) * f * .62, math.sin(t) * f * .62, .22 + .3 * (1 - f) + r.uniform(0, .3))) * size; d = V((math.cos(t) * f * .7, math.sin(t) * f * .7, 1 - f * .35)); long = size * r.uniform(.2, .42)
        p.blade(a, a + d.normalized() * long, long * .24, mix(green, (.33, .34, .26), clamp(.7 - a.z / size)), mix(green, light, r.uniform(.4, 1)), normal=(d + V((0, 0, .3))).normalized())
    return p

def grass(seed, size=.45, far=False):
    """Dry bunch grass."""
    p = Piece(seed); r = p.r; straw = r.choice([(.74, .63, .4), (.68, .6, .38), (.62, .6, .36)])
    for k in range(9 if far else 46): t = r.uniform(0, TAU); f = r.random(); a = V((math.cos(t), math.sin(t), 0)) * .12 * f * size; d = V((math.cos(t) * f * .8, math.sin(t) * f * .8, 1)).normalized(); long = size * r.uniform(.6, 1.15); p.blade(a, a + d * long, size * (.16 if far else .06), mix(straw, (.4, .33, .2), .4), straw, normal=(d + V((0, 0, .5))).normalized())
    return p

def yucca(seed, size=.7, stalk=False, far=False):
    """Narrow stiff leaves that all start in one place, dry ones below, sometimes with a stalk of seed pods."""
    p = Piece(seed); r = p.r; n = 16 if far else 74
    for k in range(n):
        f = (k + .5) / n; up = 1.45 * (1 - f) ** .8 - .12; t = k * 2.399963; d = V((math.cos(t) * math.cos(up), math.sin(t) * math.cos(up), math.sin(up))); long = size * r.uniform(.8, 1.1); w = size * (.075 if far else .04); side = V((-math.sin(t), math.cos(t), 0)); dry = f > .86; c = (.62, .52, .36) if dry else mix((.33, .42, .33), (.5, .57, .42), r.random()); a = d * .04 * size + V((0, 0, .1 * size)); m = a + d * long * .55 + V((0, 0, -.02 * size)); e = a + d * long + V((0, 0, -.1 * size * f)); up_ = (V((0, 0, 1)) + d * .3).normalized()
        if far: p.blade(a, e, w * 2, c, c, side, up_, 'plain'); continue
        fold = V((0, 0, w * .4)); p.face([a - side * w * .6 + fold, a, m, m - side * w + fold], c, 'plain', False, (up_ - side * .5).normalized()); p.face([a, a + side * w * .6 + fold, m + side * w + fold, m], mix(c, (.2, .25, .2), .2), 'plain', False, (up_ + side * .5).normalized()); p.face([m - side * w + fold, m, m + side * w + fold, e], [c, c, c, (.6, .55, .4)], 'plain', False, up_)
    if stalk:
        h = size * 2.3; p.tube([(0, 0, 0), (.03, 0, h * .5), (0, .04, h)], [.022, .018, .01], 3 if far else 5, (.6, .5, .32))
        for k in range(5 if far else 20): z = h * r.uniform(.5, 1); t = k * 2.4; q = V((.07 * math.cos(t), .07 * math.sin(t), z)); p.tube([q - V((0, 0, .06)), q, q + V((0, 0, .07))], [.012, .045, .01], 5, (.78, .7, .5)) if not far else p.blade(q, q + V((0, 0, .15)), .12, (.75, .68, .48), kind='plain')
    return p

def saguaro(seed, tall=6, arms=3, far=False):
    """Saguaro: deep upright folds with pale spines on their ridges; the arms leave at half its height, bend close to the trunk and stand up."""
    p = Piece(seed); r = p.r; n = 8 if far else 20; GREEN, SPINE = r.choice([(.27, .36, .2), (.3, .37, .21)]), (.62, .63, .47)
    def stem(path, rad, crown):
        path = [V(q) for q in path]; m = len(path); w = [rad * (.8 + .22 * math.sin(math.pi * clamp(.15 + .75 * i / m))) for i in range(m)]; d = (path[-1] - path[-2]).normalized(); path += [path[-1] + d * rad * .55, path[-1] + d * rad * .9]; w += [rad * .62, rad * .16]
        if far and m > 4: path = [path[0], path[m // 2], path[m - 1], path[-1]]; w = [w[0], w[m // 2], w[m - 1], w[-1]]
        p.tube(path, w, n, GREEN, 'plain', True, far, None if far else lambda i, j: 1 if j % 2 else .8, (lambda i, j: mix(GREEN, SPINE, .28)) if far else lambda i, j: mix(GREEN, SPINE, .62) if j % 2 else mix(GREEN, (.12, .16, .09), .45))
        if crown and not far:
            for k in range(11): t = TAU * k / 11; q = path[-2] + V((math.cos(t), math.sin(t), 0)) * rad * .5; e = q + V((math.cos(t) * .05, math.sin(t) * .05, .15)); p.tube([q, e, e + V((0, 0, .06))], [.035, .055, .02], 5, r.choice([(.42, .5, .25), (.95, .93, .85), (.72, .2, .22)]))
    w = tall * .05 + .02; bow = [r.uniform(-.06, .06) for _ in range(2)]; stem([(bow[0] * math.sin(k * .6), bow[1] * math.sin(k * .7), -.2 + (tall + .2) * k / 7) for k in range(8)], w, True); t0 = r.uniform(0, 6)
    for k in range(arms):
        t = t0 + TAU * k / max(arms, 1) + r.uniform(-.4, .4); d = V((math.cos(t), math.sin(t), 0)); z = tall * r.uniform(.36, .56); out = w * r.uniform(2.5, 3.2); up = (tall - z) * r.uniform(.35, .8); a = w * r.uniform(.62, .8)
        stem([d * w * .6 + V((0, 0, z)), d * out * .72 + V((0, 0, z - .03)), d * out * .98 + V((0, 0, z + a * .9)), d * out * 1.05 + V((0, 0, z + a * 2.2)), d * out * 1.05 + V((0, 0, z + a * 2.2 + up * .5)), d * out * 1.02 + V((0, 0, z + a * 2.2 + up))], a, r.random() < .6)
    p.rounds = [(0, 0, w * 1.3)]; return p

def pear(seed, size=.42, pads=3, far=False):
    """Prickly pear: flat pads on edge that grow from each other's rim, yellow flowers and red fruit."""
    p = Piece(seed); r = p.r; g = r.choice([(.4, .48, .33), (.44, .49, .36), (.45, .43, .37)])
    def pad(at_, yaw, lean, s, depth):
        m = Matrix.Translation(at_) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(lean, 4, 'X'); n = 6 if far else 10; c = p.shade(g, .1); o = lambda k, f, y: m @ V((s * .43 * f * math.sin(TAU * k / n) * (1 - .12 * math.cos(TAU * k / n)), y, s * .5 - s * .5 * f * math.cos(TAU * k / n))); rim = mix(c, (.72, .68, .45), .5)
        for y in (1, -1):
            for k in range(n): q = [o(k, 1, y * .02 * s), o(k + 1, 1, y * .02 * s), m @ V((0, y * .1 * s, s * .5))]; p.face(q[::y], [rim, rim, c][::y], 'plain', True)
            if not far:
                for k in range(5): u, v = r.uniform(-.28, .28) * s, r.uniform(.18, .82) * s; q = m @ V((u, y * .075 * s, v)); e = m @ V((u + r.gauss(0, .03) * s, y * .22 * s, v + r.uniform(0, .08) * s)); p.blade(q, e, .012 * s / .4, (.9, .86, .7), kind='plain')
        if not far: [p.face([o(k, 1, -.02 * s), o(k + 1, 1, -.02 * s), o(k + 1, 1, .02 * s), o(k, 1, .02 * s)], rim, 'plain') for k in range(n)]
        for f in (.33, .5, .67):
            k = f * n
            if depth and r.random() < (.95 if f == .5 else .62): pad(o(k, .93, 0), yaw + r.uniform(-1, 1), lean * .4 + r.uniform(-.4, .4), s * r.uniform(.72, .95), depth - 1)
            elif r.random() < .5 and not far: q = o(k, 1, 0); d = (q - m @ V((0, 0, s * .5))).normalized(); red = r.random() < .6; p.tube([q, q + d * .05, q + d * .09], [.018, .032, .022 if red else .045], 5, (.6, .14, .22) if red else (.95, .8, .16))
    for k in range(pads): t = TAU * k / pads; pad(V((math.cos(t) * size * .7, math.sin(t) * size * .7, -.05)), r.uniform(0, 6), r.uniform(-.55, .55), size * r.uniform(.85, 1.1), 2)
    return p

def barrel(seed, tall=.8, far=False):
    """Fishhook barrel cactus: fat, folded, covered in reddish spines, with a crown of yellow fruit."""
    p = Piece(seed); r = p.r; n = 8 if far else 30; w = tall * .36; ring = [(0, .7), (.18, .95), (.45, 1.05), (.72, .95), (.9, .66), (1, .28)]
    p.tube([(tall * .06 * z, 0, tall * z - .05) for z, _ in ring], [w * f for _, f in ring], n, (.33, .4, .22), 'plain', True, far, None if far else lambda i, j: 1 if j % 2 else .84, lambda i, j: mix((.36, .42, .24), (.68, .5, .36), .7 if j % 2 or far else 0))
    if not far:
        for k in range(120): t = TAU * (k % 15) / 15 + TAU / 30; z = .12 + .8 * (k // 15) / 8; f = .97 + .1 * math.sin(math.pi * z); q = V((w * f * math.cos(t) * (1 if z < .75 else .75), w * f * math.sin(t) * (1 if z < .75 else .75), tall * z)); d = V((math.cos(t), math.sin(t), r.uniform(-.2, .6))); p.blade(q, q + d.normalized() * w * .42, .02, (.75, .45, .32), (.85, .7, .5), kind='plain')
        for k in range(9): t = TAU * k / 9; q = V((tall * .06 + w * .4 * math.cos(t), w * .4 * math.sin(t), tall * .93)); p.tube([q, q + V((0, 0, .06)), q + V((0, 0, .11))], [.022, .034, .014], 6, (.9, .72, .14))
    p.rounds = [(0, 0, w)]; return p

def ocotillo(seed, tall=3.6, far=False):
    """Ocotillo: a bundle of thin whips from one foot, small leaves all along, red flowers at the tips."""
    p = Piece(seed); r = p.r; n = 7 if far else 15
    for k in range(n):
        t = TAU * k / n + r.uniform(-.2, .2); f = r.uniform(.12, .42); d = V((math.cos(t) * f, math.sin(t) * f, 1)); long = tall * r.uniform(.7, 1.05); path = [V((math.cos(t) * .06, math.sin(t) * .06, -.05))]; bend = V((math.cos(t), math.sin(t), 0)) * r.uniform(-.1, .12)
        for i in range(4): d = (d + bend + V((r.gauss(0, .06), r.gauss(0, .06), 0))).normalized(); path.append(path[-1] + d * long / 4)
        p.tube(path[::2] if far else path, [.045, .03, .015] if far else [.035, .03, .024, .018, .01], 3 if far else 4, (.4, .42, .28), 'plain', False, True)
        if far: continue
        for i in range(34): u = r.uniform(.3, 3.98); a = path[int(u)].lerp(path[int(u) + 1], u % 1); e = V((r.gauss(0, 1), r.gauss(0, 1), .7)).normalized(); p.blade(a, a + e * .1, .045, (.32, .45, .2), (.48, .58, .28), normal=(e + V((0, 0, .5))).normalized())
        for i in range(7): a = path[-1] + V((0, 0, -.02 + i * .03)); e = V((r.gauss(0, 1), r.gauss(0, 1), .4)).normalized(); p.blade(a, a + e * .09, .05, (.85, .22, .12), (.95, .35, .15), kind='plain')
    p.rounds = [(0, 0, .25)]; return p

def cholla(seed, tall=1.5, far=False):
    """Teddy-bear cholla: a dark trunk, short thick joints that glow pale yellow from their spines."""
    p = Piece(seed); r = p.r; p.tube([(0, 0, -.05), (.03, 0, tall * .3), (0, .03, tall * .6)], [.07, .065, .05], 4 if far else 7, (.2, .16, .12))
    for k in range(6 if far else 15):
        t = k * 2.4; z = tall * (.42 + .4 * r.random()); d = V((math.cos(t), math.sin(t), r.uniform(.5, 1.3))).normalized(); a = V((0, 0, z)); long = tall * r.uniform(.2, .32); b = a + d * long; c = (.72, .68, .44)
        p.tube([a, a.lerp(b, .5), b], [.05, .085 if not far else .11, .05], 4 if far else 6, None, tint=lambda i, j: mix((.46, .5, .3), c, .4 + .3 * i))
        if not far:
            for i in range(26): u = r.random(); q = a.lerp(b, u); e = (V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() + d * .3).normalized(); p.blade(q + e * .05, q + e * .15, .03, c, (.95, .92, .72), normal=e, kind='plain')
    return p

MAKE = {}
def add(name, f, *a, **k): MAKE[name] = lambda: f(*a, **k); MAKE[name + '.far'] = lambda: f(*a, far=True, **k)
for i, (s, h) in enumerate(((3, 3.6), (12, 2.8), (25, 4.3), (31, 3.2))): add(f'juniper-{i + 1}', juniper, s, h)
for i, (s, h) in enumerate(((8, 3.2), (19, 2.3))): add(f'snag-{i + 1}', juniper, s, h, dead=True)
for i, (s, h) in enumerate(((1, .8), (2, .6), (3, 1.05), (4, .7))): add(f'sage-{i + 1}', sage, s, h)
for i in range(3): add(f'grass-{i + 1}', grass, 5 + i, (.4, .5, .6)[i])
for i, (s, h, t) in enumerate(((1, .7, False), (2, .55, True), (3, .9, False))): add(f'yucca-{i + 1}', yucca, s, h, t)
for i, (s, h, a) in enumerate(((1, 3.4, 0), (2, 6.4, 2), (3, 7.6, 5), (4, 5.4, 3))): add(f'saguaro-{i + 1}', saguaro, s, h, a)
for i, (s, h, n) in enumerate(((2, .42, 3), (5, .36, 5), (9, .5, 2))): add(f'pear-{i + 1}', pear, s, h, n)
for i, (s, h) in enumerate(((1, .85), (2, .55))): add(f'barrel-{i + 1}', barrel, s, h)
for i, (s, h) in enumerate(((1, 3.6), (2, 2.7))): add(f'ocotillo-{i + 1}', ocotillo, s, h)
for i, (s, h) in enumerate(((1, 1.5), (2, 1.1))): add(f'cholla-{i + 1}', cholla, s, h)
