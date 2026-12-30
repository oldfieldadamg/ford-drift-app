"""What people hold and wear, and the picture for all of it. Our own shapes. Each is given at the place where it is while its person stands at rest, so it moves with a bone like the person's own points."""
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw, ImageFilter

import moves as mv
from picture import HIGH, WIDE
from shape import BODY, CARDS, TOP

CLOTH = 6  # as "face" of a point: flag cloth, which hangs from its pole and trails behind it (person-shader.js)
FLAGS = ['yellow', 'green', 'blue', 'red', 'white', 'chequered', 'japan', 'britain', 'germany', 'netherlands', 'belgium', 'austria', 'usa', 'italy', 'france', 'spain', 'team1', 'team2', 'team3', 'team4', 'team5', 'michigan', 'europe', 'plain']
CELL = (128, 85)
# Places on the picture, in its pixels: [x, y, w, h]
SPOT = dict(black=(520, 8, 24, 24), dark=(552, 8, 24, 24), white=(584, 8, 24, 24), silver=(616, 8, 24, 24), red=(648, 8, 24, 24), glass=(680, 8, 24, 24), wood=(712, 8, 24, 24), pad=(744, 8, 24, 24),
            back=(520, 40, 64, 128), screen=(592, 40, 64, 128), cup=(664, 40, 192, 96), lid=(864, 40, 64, 64), camera=(520, 176, 160, 128), lens=(688, 176, 160, 160), cap=(520, 312, 160, 160), logo=(688, 344, 96, 64), front=(864, 112, 64, 64), radio=(936, 40, 48, 128))


def flag(name):
    """One flag, drawn four times as large."""
    w, h = CELL[0] * 4, CELL[1] * 4
    im = Image.new('RGB', (w, h), 'white')
    d = ImageDraw.Draw(im)
    bars = lambda colours, across=False: [d.rectangle([0, h * i / len(colours), w, h * (i + 1) / len(colours)] if not across else [w * i / len(colours), 0, w * (i + 1) / len(colours), h], fill=c) for i, c in enumerate(colours)]
    plain = dict(yellow='#ffd21a', green='#1f9d4b', blue='#1f63c9', red='#d42424', white='#f4f4f2', plain='#dddddd')
    if name in plain:
        d.rectangle([0, 0, w, h], fill=plain[name])
    elif name == 'chequered':
        for i in range(8):
            for j in range(6):
                d.rectangle([w * i / 8, h * j / 6, w * (i + 1) / 8, h * (j + 1) / 6], fill='#111' if (i + j) % 2 else '#f4f4f4')
    elif name == 'japan':
        d.ellipse([w / 2 - h * .3, h * .2, w / 2 + h * .3, h * .8], fill='#c8102e')
    elif name == 'britain':
        d.rectangle([0, 0, w, h], fill='#012169')
        for c, t in (('white', .2), ('#c8102e', .07)):
            for a, b in (((0, 0), (w, h)), ((0, h), (w, 0))):
                d.line([a, b], fill=c, width=int(h * t))
        for c, t in (('white', .33), ('#c8102e', .2)):
            d.rectangle([0, h * (.5 - t / 2), w, h * (.5 + t / 2)], fill=c)
            d.rectangle([w / 2 - h * t / 2, 0, w / 2 + h * t / 2, h], fill=c)
    elif name == 'usa':
        for i in range(13):
            d.rectangle([0, h * i / 13, w, h * (i + 1) / 13], fill='#b22234' if i % 2 == 0 else 'white')
        d.rectangle([0, 0, w * .4, h * 7 / 13], fill='#3c3b6e')
        for r in range(9):
            for c in range(6 if r % 2 == 0 else 5):
                x, y = w * .4 * (c + (.5 if r % 2 == 0 else 1)) / 6, h * 7 / 13 * (r + .8) / 9.6
                d.ellipse([x - 5, y - 5, x + 5, y + 5], fill='white')
    elif name == 'austria':
        bars(['#c8102e', 'white', '#c8102e'])
    elif name == 'germany':
        bars(['#111111', '#dd0000', '#ffce00'])
    elif name == 'netherlands':
        bars(['#ae1c28', 'white', '#21468b'])
    elif name == 'belgium':
        bars(['#111111', '#fae042', '#ed2939'], True)
    elif name == 'italy':
        bars(['#009246', 'white', '#ce2b37'], True)
    elif name == 'france':
        bars(['#0055a4', 'white', '#ef4135'], True)
    elif name == 'spain':
        d.rectangle([0, 0, w, h], fill='#aa151b')
        d.rectangle([0, h / 4, w, h * 3 / 4], fill='#f1bf00')
    elif name == 'michigan':
        d.rectangle([0, 0, w, h], fill='#0f3b8c')
        d.ellipse([w / 2 - h * .25, h * .25, w / 2 + h * .25, h * .75], fill='#e8e4d0')
    elif name == 'europe':
        d.rectangle([0, 0, w, h], fill='#003399')
        for i in range(12):
            a = i * np.pi / 6
            x, y = w / 2 + h * .32 * np.sin(a), h / 2 - h * .32 * np.cos(a)
            d.ellipse([x - 9, y - 9, x + 9, y + 9], fill='#ffcc00')
    else:  # clubs of our own
        a, b = {'team1': ('#0b3fb3', 'white'), 'team2': ('#d9281e', '#ffd21a'), 'team3': ('#f0720c', '#161616'), 'team4': ('#0f7f6d', 'white'), 'team5': ('#161616', '#e6b422')}[name]
        d.rectangle([0, 0, w, h], fill=a)
        d.polygon([(0, h * .62), (w, h * .2), (w, h * .48), (0, h * .9)], fill=b)
        d.ellipse([w * .1, h * .12, w * .1 + h * .34, h * .46], fill=b)
    return im.resize(CELL, Image.LANCZOS)


def picture():
    """[HIGH, WIDE, 4]: flags on the left, everything else on the right. The fourth channel says what takes a person's colour (caps), as in dye.py."""
    k = 4
    im = Image.new('RGB', (WIDE, HIGH), '#777777')
    for i, name in enumerate(FLAGS):
        im.paste(flag(name), (i % 4 * CELL[0], i // 4 * CELL[1]))
    rng = np.random.default_rng(4)
    for name, (x, y, w, h) in SPOT.items():
        c = Image.new('RGB', (w * k, h * k))
        d = ImageDraw.Draw(c)
        W, H = w * k, h * k
        plain = dict(black='#141416', dark='#2c2d31', white='#e9e8e4', silver='#a9acb0', red='#c3271d', wood='#b98d56', pad='#1b1b1d')
        if name in plain:
            d.rectangle([0, 0, W, H], fill=plain[name])
        elif name == 'glass':  # of sunglasses: darker at the top, with the bright sky in it
            for i in range(H):
                g = i / H
                d.line([(0, i), (W, i)], fill=tuple(int(a + (b - a) * g) for a, b in zip((17, 20, 27), (62, 58, 56))))
            d.polygon([(W * .12, H * .42), (W * .3, H * .16), (W * .52, H * .16), (W * .26, H * .5)], fill='#8fa3b8')
            c = c.filter(ImageFilter.GaussianBlur(5))
        elif name == 'back':  # a phone from behind: three lenses
            d.rectangle([0, 0, W, H], fill='#23262c')
            d.rounded_rectangle([W * .08, H * .03, W * .5, H * .24], 24, fill='#15171b')
            for a, b in ((.18, .08), (.18, .17), (.36, .125)):
                d.ellipse([W * a - 22, H * b - 22, W * a + 22, H * b + 22], fill='#050608', outline='#555b66', width=4)
        elif name == 'screen':  # and from the front: the track in the viewfinder
            d.rectangle([0, 0, W, H], fill='#0a0b0d')
            d.rectangle([W * .05, H * .06, W * .95, H * .45], fill='#8fb7dc')
            d.rectangle([W * .05, H * .45, W * .95, H * .82], fill='#6b6f73')
            d.polygon([(W * .05, H * .45), (W * .95, H * .4), (W * .95, H * .52), (W * .05, H * .56)], fill='#4f7a45')
            d.rectangle([W * .35, H * .55, W * .7, H * .64], fill='#c3271d')
            d.ellipse([W * .4, H * .86, W * .6, H * .96], fill='#e33')
        elif name == 'cup':
            d.rectangle([0, 0, W, H], fill='#f1efe9')
            d.rectangle([0, H * .3, W, H * .72], fill='#c9331f')
            for i in range(8):
                d.polygon([(W * i / 8, H * .72), (W * (i + .5) / 8, H * .3), (W * (i + .7) / 8, H * .3), (W * (i + .2) / 8, H * .72)], fill='#f3c33c')
        elif name == 'lid':
            d.rectangle([0, 0, W, H], fill='#f6f5f0')
            d.ellipse([W * .1, H * .1, W * .9, H * .9], outline='#cfcdc6', width=10)
        elif name == 'camera':
            d.rectangle([0, 0, W, H], fill='#17181a')
            d.rounded_rectangle([W * .12, H * .2, W * .7, H * .85], 20, fill='#2a3440')
            d.rectangle([W * .78, H * .3, W * .92, H * .5], fill='#3a3c40')
            d.ellipse([W * .79, H * .6, W * .93, H * .77], fill='#0c0c0e', outline='#444')
        elif name == 'lens':  # along the lens from bottom to top: rings on a light grey tube
            d.rectangle([0, 0, W, H], fill='#d9d8d2')
            for a, b, col in ((0, .1, '#1a1a1c'), (.18, .2, '#c3271d'), (.3, .42, '#1f1f22'), (.55, .57, '#8d8c86'), (.66, .78, '#1f1f22'), (.9, 1, '#1a1a1c')):
                d.rectangle([0, H * a, W, H * b], fill=col)
        elif name == 'cap':
            d.rectangle([0, 0, W, H], fill='#d8d8d8')
            for i in range(7):  # seams of the six panels
                d.line([(W * i / 6, 0), (W * i / 6, H)], fill='#a8a8a8', width=6)
            for i in range(4):
                d.line([(0, H * (.7 + .08 * i)), (W, H * (.7 + .08 * i))], fill='#bcbcbc', width=3)
            c = c.filter(ImageFilter.GaussianBlur(3))
        elif name == 'logo':
            d.rectangle([0, 0, W, H], fill='#f4f4f0')
            d.polygon([(W * .1, H * .75), (W * .45, H * .2), (W * .62, H * .2), (W * .3, H * .75)], fill='#16181c')
            d.polygon([(W * .4, H * .75), (W * .75, H * .2), (W * .92, H * .2), (W * .6, H * .75)], fill='#c3271d')
        elif name == 'front':  # the glass of a lens
            d.rectangle([0, 0, W, H], fill='#111')
            for r, col in ((.46, '#26262a'), (.38, '#0d1020'), (.26, '#2b2d5a'), (.13, '#5b6ab0')):
                d.ellipse([W * (.5 - r), H * (.5 - r), W * (.5 + r), H * (.5 + r)], fill=col)
        elif name == 'radio':
            d.rectangle([0, 0, W, H], fill='#1b1c1f')
            d.rectangle([W * .15, H * .1, W * .85, H * .3], fill='#6f8a5c')
            for i in range(5):
                d.line([(W * .2, H * (.45 + .07 * i)), (W * .8, H * (.45 + .07 * i))], fill='#050505', width=8)
        im.paste(c.resize((w, h), Image.LANCZOS), (x, y))
        # colour goes on beside each piece
        for g in range(1, 5):
            edge = im.crop((x, y, x + w, y + h))
            im.paste(edge.crop((0, 0, 1, h)), (x - g, y)), im.paste(edge.crop((w - 1, 0, w, h)), (x + w - 1 + g, y))
            im.paste(edge.crop((0, 0, w, 1)), (x, y - g)), im.paste(edge.crop((0, h - 1, w, h)), (x, y + h - 1 + g))
    out = np.dstack([np.asarray(im), np.zeros((HIGH, WIDE), np.uint8)])
    x, y, w, h = SPOT['cap']
    out[y - 4:y + h + 4, x - 4:x + w + 4, 3] = 255
    out[..., :3] = np.clip(out[..., :3] + rng.normal(0, 1.5, out.shape[:2])[..., None], 0, 255)
    return out


class Shape:
    """Collects points and triangles."""
    def __init__(self):
        self.at, self.normal, self.uv, self.tri, self.more = [], [], [], [], []

    def sheet(self, at, spot, normal=None, back=False, part=0, face=0, much=None):
        """A net of points [rows, columns, 3] with a piece of the picture on it."""
        at = np.asarray(at, float)
        r, c = at.shape[:2]
        x, y, w, h = SPOT[spot] if isinstance(spot, str) else spot
        v, u = np.meshgrid(np.linspace(0, 1, r), np.linspace(0, 1, c), indexing='ij')
        uv = np.stack([(x + u * w) / WIDE, (y + v * h) / HIGH], -1)
        if normal is None:
            du, dv = np.gradient(at, axis=1), np.gradient(at, axis=0)
            normal = np.cross(dv, du)
            normal = normal / (np.linalg.norm(normal, axis=-1, keepdims=True) + 1e-9)
        normal = np.broadcast_to(normal, at.shape)
        n = len(self.at)
        self.at += list(at.reshape(-1, 3)); self.normal += list(normal.reshape(-1, 3)); self.uv += list(uv.reshape(-1, 2))
        self.more += [(part, face, m) for m in (np.zeros(r * c) if much is None else np.asarray(much, float).reshape(-1))]
        for j in range(r - 1):
            for i in range(c - 1):
                a, b, d, e = n + j * c + i, n + j * c + i + 1, n + (j + 1) * c + i, n + (j + 1) * c + i + 1
                self.tri += [a, d, b, b, d, e]

    def box(self, middle, axes, size, spots):
        """axes: three unit vectors; size: whole lengths; spots: for +x, -x, +y, -y, +z, -z."""
        X = np.asarray(axes, float)
        for k in range(3):
            for s, spot in ((1, spots[k * 2]), (-1, spots[k * 2 + 1])):
                a, b = X[(k + 1) % 3] * size[(k + 1) % 3] / 2, X[(k + 2) % 3] * size[(k + 2) % 3] / 2
                m = np.asarray(middle, float) + X[k] * s * size[k] / 2
                self.sheet([[m - a + b, m + a + b], [m - a - b, m + a - b]], spot, X[k] * s)

    def tube(self, ends, radii, spot, sides=8, caps=(None, None), first=None):
        """Around a line from ends[0] to ends[-1]; radii: one for each point of it."""
        ends = np.asarray(ends, float)
        a = ends[-1] - ends[0]
        a /= np.linalg.norm(a)
        u = np.cross(a, [0, 1, 0] if first is None and abs(a[1]) < .9 else [1, 0, 0] if first is None else first)
        u /= np.linalg.norm(u)
        v = np.cross(a, u)
        t = np.linspace(0, 2 * np.pi, sides + 1)
        way = np.cos(t)[:, None] * u + np.sin(t)[:, None] * v
        self.sheet([m + way * r for m, r in zip(ends, radii)], spot, np.array([way] * len(ends)))
        for m, r, s, sp in ((ends[0], radii[0], -1, caps[0]), (ends[-1], radii[-1], 1, caps[1])):
            if sp:
                x, y, w, h = SPOT[sp]
                n = len(self.at)
                self.at += [m, *(m + way[:-1] * r)]; self.normal += [a * s] * (sides + 1); self.more += [(0, 0, 0)] * (sides + 1)
                self.uv += [((x + w / 2) / WIDE, (y + h / 2) / HIGH)] + [((x + w / 2 + np.cos(q) * w * .48) / WIDE, (y + h / 2 + np.sin(q) * h * .48) / HIGH) for q in t[:-1]]
                for i in range(sides):
                    self.tri += [n, n + 1 + i, n + 1 + (i + 1) % sides]

    def done(self, bone, back=None):
        """Points like those of shape.points(). back: brings points and directions back to the person at rest."""
        n = len(self.at)
        at, normal = np.array(self.at), np.array(self.normal)
        if back:
            at, normal = back(at), back(normal, True)
        part, face, much = (np.array([m[k] for m in self.more]) for k in range(3))
        return dict(at=at, normal=normal, uv=np.array(self.uv), bones=np.tile([BODY.index(bone), 0, 0], (n, 1)), share=np.tile([1., 0, 0], (n, 1)), part=part.astype(int), face=face.astype(int), much=much), np.array(self.tri)


def unposed(move, i, joints, bone):
    """The way back from picture i of a movement to the person at rest, for what moves with this bone."""
    b = BODY.index(bone)
    q, place = mv.back(move.turn[i, b]), move.joints(joints)[i, b]
    return lambda v, way=False: mv.turned(q, v) if way else mv.turned(q, v - place) + joints[b]


unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)


def held(moves, joints):
    """{ name: [near, far] } of what hands hold. moves: of moves.moves(). joints: of this skeleton at rest. The camera of a photographer, phones, a cup, a radio, flags."""
    place = lambda m, i: dict(zip(BODY, m.joints(joints)[i]))
    out = {}
    size = joints[BODY.index('head')][1] / 1.587

    def hold(name, move, i, make, bone='hand.R'):
        out[name] = []
        for fine in (True, False):
            s = Shape()
            make(s, place(move, i), fine)
            out[name].append(s.done(bone, unposed(move, i, joints, bone)))

    def look(at):  # where the eyes are, and the way from there to what is held
        return at['head'] + np.array([.075, .1, 0]) * size

    def phone(s, at, fine):
        middle = (at['fingers.R'] + at['fingers.L']) / 2 + np.array([.03, .035, 0])
        x = unit(middle - look(at))
        z = unit(np.cross(x, [0, 1, 0]))
        y = np.cross(z, x)
        # held across: long side from hand to hand
        s.box(middle, [x, z, y], [.009, .155, .074], ['back', 'screen', 'dark', 'dark', 'dark', 'dark'])
    hold('phone', moves['film'][0], 3, phone)

    def text(s, at, fine):
        middle = at['fingers.R'] + (at['tips.R'] - at['fingers.R']) * .4 + unit(look(at) - at['fingers.R']) * .025
        x = unit(middle - look(at))
        up = at['fingers.R'] - at['hand.R']
        y = unit(up - x * (up @ x))
        s.box(middle + y * .02, [x, y, np.cross(x, y)], [.009, .15, .072], ['back', 'screen', 'dark', 'dark', 'dark', 'dark'])
    hold('texting', moves['text'][0], 40, text)

    def camera(s, at, fine):
        middle = look(at) + np.array([.085, -.005, 0])
        x = unit([1, -.03, 0])
        y, z = np.array([0, 1., 0]), np.array([0, 0, 1.])
        s.box(middle, [x, y, z], [.075, .1, .15], ['black', 'camera', 'black', 'black', 'black', 'black'])
        s.box(middle + y * .065, [x, y, z], [.06, .035, .05], ['black'] * 6)
        n = 14 if fine else 6
        s.tube([middle + x * a for a in (.035, .12, .16, .3, .37)], [.036, .036, .043, .046, .058], 'lens', n, (None, 'front'))
        if fine:
            s.tube([middle + x * .37, middle + x * .41], [.06, .062], 'black', n)
            s.box(middle + x * .17 - y * .065, [x, y, z], [.03, .03, .02], ['black'] * 6)
    hold('camera', moves['film'][0], 3, camera)

    def cup(s, at, fine):
        g, across, palm, along = mv.grip(joints, 'R')
        move, i = moves['drink'][0], len(moves['drink'][0].turn) - 6
        q = move.turn[i, BODY.index('hand.R')]
        up = unit(mv.turned(q, across))
        middle = mv.turned(q, g - joints[BODY.index('hand.R')]) + at['hand.R'] + mv.turned(q, palm) * .012
        s.tube([middle - up * .05, middle + up * .065], [.029, .04], 'cup', 12 if fine else 6, ('white', 'lid'))
        if fine:
            s.tube([middle + up * .06, middle + up * .13], [.004, .004], 'red', 4)
    hold('cup', moves['drink'][0], len(moves['drink'][0].turn) - 6, cup)

    if 'radio' in moves:
        def radio(s, at, fine):
            mouth = at['head'] + np.array([.14, .015, -.0]) * size
            middle = at['fingers.R'] * .6 + at['hand.R'] * .4 + unit(mouth - at['fingers.R']) * .03
            x, up = unit(mouth - middle), np.array([0, 1., 0])
            y = unit(up - x * (up @ x))
            s.box(middle, [x, y, np.cross(x, y)], [.034, .13, .058], ['radio', 'black', 'black', 'black', 'black', 'black'])
            if fine:
                s.tube([middle + y * .06 + np.cross(x, y) * .02, middle + y * .2 + np.cross(x, y) * .02], [.007, .004], 'black', 5)
        hold('radio', moves['radio'][0], 60, radio)

    for name, long, wide, high, nets in (('flag', .95, .72, .6, (9, 5)), ('bigflag', 1.5, 1.05, .74, (10, 6))):
        g, across, palm, along = mv.grip(joints, 'R')
        g = g - along * .03
        out[name] = []
        for c, r in (nets, (5, 3)):
            s = Shape()
            s.tube([g - across * .16, g + across * long], [.009, .008], 'wood' if name == 'flag' else 'white', 5 if c > 5 else 3)
            top = g + across * long
            pole = np.array([[top - across * high * j / (r - 1)] * c for j in range(r)])  # every point of the cloth starts at the pole; the shader puts it where it hangs
            s.sheet(pole, (1.5, 1.5, CELL[0] - 3, CELL[1] - 3), across, face=CLOTH, much=np.tile(np.linspace(0, wide, c), (r, 1)))
            out[name].append(s.done('hand.R'))

    g, across, palm, along = mv.grip(joints, 'R')
    side, top = np.cross(across, along), g + across * .75
    way = lambda a: along * np.cos(a) + side * np.sin(a)
    for name in ('brolly', 'brolly2'):  # an umbrella with eight panels, on the second one every other is white
        out[name] = []
        for fine in (True, False):
            s = Shape()
            s.tube([g - across * .09, g + across * .05], [.014, .014], 'black', 6 if fine else 3)
            s.tube([g + across * .05, top + across * .05], [.006, .005], 'silver', 5 if fine else 3)
            for k in range(8):
                a, b = k * np.pi / 4, (k + 1) * np.pi / 4
                rim = lambda r, down, hang: [top + way(a) * r - across * down, top + (way(a) + way(b)) / 2 * r * hang - across * down * 1.02, top + way(b) * r - across * down]
                rows = [[top] * 3, rim(.28, .045, 1.02), rim(.53, .175, .93)]
                white = name == 'brolly2' and k % 2
                x, y, w, h = SPOT['white' if white else 'cap']
                at = np.array(rows if fine else [[r[0], r[2]] for r in (rows[0], rows[2])])
                s.sheet(at, (x + w * .02, y + h * .05, w * .13, h * .5), part=0 if white else 1)
            out[name].append(s.done('hand.R'))
    return out


def worn(q, tri, eyes, cap):
    """{ name: [near, far] } of what one person wears on the head, made to fit it: a cap, ear defenders, sunglasses. q, tri: the person's points and finest triangles."""
    head = BODY.index('head')
    mine = tri.reshape(-1, 3)[(q['bones'][tri.reshape(-1, 3), 0] == head).all(1)]
    at = q['at'][np.unique(mine)]
    tree = BVHTree.FromPolygons([tuple(x) for x in q['at']], [tuple(int(k) for k in x) for x in mine])
    eye = eyes.mean(0)
    side = lambda y, x: max((tree.ray_cast(Vector((x, y, s * .2)), Vector((0, 0, -s)), .2)[0] or Vector((0, 0, s * .07))).z * s for s in (1, -1))
    out = {}
    front, back, top = at[(at[:, 1] > eye[1] + .03), 0].max(), at[(at[:, 1] > eye[1] + .03), 0].min(), at[:, 1].max()
    middle = np.array([(front + back) / 2, eye[1] + .034, 0])
    if cap:  # it lies on the head and the hair: how far out the head goes in every direction, smoothed as cloth does it
        A, B = np.linspace(-np.pi, np.pi, 33), np.linspace(0, np.pi / 2, 12)
        def way(a, b):  # lower at the back
            return np.stack([np.cos(b) * np.cos(a), np.sin(b) + .16 * np.cos(b) ** 2 * np.cos(a), np.cos(b) * np.sin(a)], -1)
        W, V = np.meshgrid(A, B, indexing='xy')
        hit = np.zeros(W.shape)
        for j, i in np.ndindex(*W.shape):
            d = way(W[j, i], V[j, i])
            far = tree.ray_cast(Vector(middle + d * .3), Vector(-d), .3)[0]
            hit[j, i] = np.linalg.norm(np.array(far) - middle) / np.linalg.norm(d) if far else np.nan
        hit[np.isnan(hit)] = np.nanmedian(hit)
        hit[-1] = hit[-1].mean()
        soft = hit.copy()
        for _ in range(6):
            around = np.concatenate([soft[:, -2:-1], soft, soft[:, 1:2]], 1)
            soft = (around[:, :-2] + 2 * soft + around[:, 2:]) / 4
            soft[1:-1] = (soft[:-2] + 2 * soft[1:-1] + soft[2:]) / 4
            soft = np.maximum(soft, hit + .002)
        soft += .004 + .009 * np.clip(np.cos(W), 0, 1) ** 2 * np.sin(2 * V) ** 2  # the stiff panel in front
        def out_to(a, b, more=0):
            i = np.clip((a + np.pi) / (2 * np.pi) * 32, 0, 31.999); j = np.clip(b / (np.pi / 2) * 11, 0, 10.999)
            i0, j0 = i.astype(int), j.astype(int); u, v = i - i0, j - j0
            r = (soft[j0, i0] * (1 - u) + soft[j0, i0 + 1] * u) * (1 - v) + (soft[j0 + 1, i0] * (1 - u) + soft[j0 + 1, i0 + 1] * u) * v
            return middle + way(a, b) * (r + more)[..., None]
        out['cap'] = []
        for n, m in ((18, 6), (8, 3)):
            s = Shape()
            a, b = np.meshgrid(np.linspace(np.pi, -np.pi, n + 1), np.linspace(np.pi / 2, 0, m), indexing='xy')
            normal = np.stack([np.cos(b) * np.cos(a), np.sin(b), np.cos(b) * np.sin(a)], -1)
            s.sheet(out_to(a, b), 'cap', normal, part=TOP)
            # the peak: out to the front and a little down, bent over the forehead
            w, d = np.meshgrid(np.linspace(-1.12, 1.12, 9 if n > 8 else 4), np.linspace(0, 1, 4 if n > 8 else 2), indexing='xy')
            reach = .068 * np.sqrt(np.clip(1 - (w / 1.2) ** 2, 0, 1))
            peak = out_to(w, w * 0, -.004) + np.stack([d * reach, -d * reach * .22 - .012 * d * (w / 1.1) ** 2, 0 * d], -1)
            x, y, W, H = SPOT['cap']
            s.sheet(peak, (x, y + H * .7, W, H * .28), [.15, .98, 0], part=TOP)
            if n > 8:
                s.sheet(peak - [0, .003, 0], 'dark', [0, -1, 0])
                a, b = np.meshgrid(np.linspace(.36, -.36, 5), np.linspace(.62, .28, 4), indexing='xy')
                s.sheet(out_to(a, b, .0022), 'logo', np.stack([np.cos(b) * np.cos(a), np.sin(b), np.cos(b) * np.sin(a)], -1))
                t = np.linspace(0, 2 * np.pi, 7)  # the button on top
                knob = out_to(np.array([0.]), np.array([np.pi / 2]))[0]
                s.sheet([[knob + [0, .004, 0]] * 7, [knob + [.006 * np.cos(k), .001, -.006 * np.sin(k)] for k in t]], 'cap', [0, 1, 0], part=TOP)
            out['cap'].append(s.done('head'))
    ear = np.array([eye[0] - .085 * eye[1] / 1.69, eye[1] - .012, 0])
    wide = max(side(ear[1], ear[0]), side(ear[1] + .02, ear[0])) - .008
    out['ears'] = []
    for n in (10, 5):
        s = Shape()
        for k in (1, -1):
            m = ear + [0, 0, k * wide]
            s.tube([m + [0, 0, k * z] for z in (0, .012, .034, .04)], [.034, .038, .036, .026], 'pad' if n < 10 else 'red', n, (None, 'red'), [1, 0, 0])
        high = top - ear[1] + (.014 if cap else .009)
        t = np.linspace(0, np.pi, 11 if n > 5 else 6)
        band = [[ear + [w, high * np.sin(a) ** .75, (wide + .026) * np.cos(a)] for a in t] for w in (-.012, .012)]
        s.sheet(band, 'black', np.array([[[0, np.sin(a), np.cos(a)] for a in t]] * 2))
        out['ears'].append(s.done('head'))
    out['shades'] = []
    gx, gy, gw, gh = SPOT['glass']
    for n in (14, 6):
        s = Shape()
        t = np.linspace(0, 2 * np.pi, n + 1)
        round_ = lambda v: np.sign(v) * np.abs(v) ** .72
        shape_u, shape_v = .0262 * round_(np.cos(t)), .0192 * round_(np.sin(t))
        shape_v = shape_v + .12 * shape_u * (shape_v > 0)  # the outer corner is higher, and it gets narrower towards the cheek
        shape_u = shape_u * (1 + 5 * np.minimum(shape_v, 0)) + .0015
        for c in eyes:
            k = np.sign(c[2])
            def on(size, out_=0):  # an outline of the lens on the bend around the face
                u, v = shape_u * size, shape_v * size - .001
                z = np.abs(c[2]) + u
                return np.stack([c[0] + .031 + out_ - 4 * z ** 2, c[1] + v, k * z], -1)[::1 if k > 0 else -1]
            def add(rows, spot, normal):
                s.sheet(rows, spot, normal)
            way = np.stack([0 * t + 1, 14 * shape_v, k * 16 * shape_u], -1)[::1 if k > 0 else -1]
            way = way / np.linalg.norm(way, axis=-1, keepdims=True)
            add([on(0), on(1)], 'glass', np.array([[[1, 0, 0]] * (n + 1), way]))
            u, v = np.stack([0 * t, shape_u]) / .058 + .5, .5 - np.stack([0 * t, shape_v]) / .044
            s.uv[-2 * (n + 1):] = [((gx + a * gw) / WIDE, (gy + b * gh) / HIGH) for a, b in zip((u[:, ::1 if k > 0 else -1]).ravel(), (v[:, ::1 if k > 0 else -1]).ravel())]
            if n > 6:  # the frame
                add([on(.97, .0006), on(1.02, .0022), on(1.12, .0016), on(1.14, -.002)], 'black', np.array([way * [1, -1, -1], [[1, 0, 0]] * (n + 1), way, way * [0, 1, 1]]))
            z = np.abs(c[2]) + .0295
            hinge = np.array([c[0] + .031 - 4 * z ** 2, c[1] + .013, k * z])
            far = min(wide + .004, z + .014)  # under long hair, not around it
            temple = np.array([ear[0] + .012, ear[1] + .024, k * far])
            tip = np.array([ear[0] - .012, ear[1] + .006, k * (far - .002)])
            line = [hinge, temple, tip] if n > 6 else [hinge, temple]
            s.sheet([line, [p - [0, w, 0] for p, w in zip(line, (.009, .005, .004))]], 'black', [0, 0, k])
        a = eyes[0]
        nose = np.array([[a[0] + .033 - .0002 * abs(q), a[1] + .009 - .0012 * abs(q), q * .0042] for q in (-2, -1, 0, 1, 2)])
        s.sheet([nose, nose - [0, .0055, 0]], 'black', [1, 0, 0])
        out['shades'].append(s.done('head'))
    return out
