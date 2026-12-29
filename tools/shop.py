"""Makes the tuner shop behind GARAGE, SHOP and SETUP in Blender, with its light worked out beforehand (Cycles: real bounced light and shade).

    pip install bpy pillow                         # Blender 5.3 without its window, 430 MB
    python3 tools/shop.py [--quick] [--blend=f]    # writes app/data/shop.bin, .json, shop-light.webp and shop-signs.webp, about 8 minutes; --quick in one, with grain; --signs only the signs, 1 s

Lengths are metres, X is ahead of the car, Y to its left, Z up; the car stands in the middle, on Z = 0. Everything is made here: no models, pictures or names of other makers.
Each face has a colour, a kind (KINDS) and either a place on the picture of signs or none. How it is drawn: app/src/shop/room.js.
"""
import json
import math
import os
import random
import struct
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'app', 'data')
FONT = '/usr/share/fonts/opentype/inter/%s.otf'
KINDS = {'matt': 0, 'gloss': 1, 'metal': 2, 'glow': 3, 'floor': 4}
HALF = (10.0, 9.5)  # half of the room, along and across the car
HIGH = 5.2
BRIGHT = 4.0  # the brightest light that can be stored
OPEN = 1.6  # how far the camera's aperture is open: all light is multiplied by it
PICTURE = (2048, 1024)  # of the light on large faces; small ones have it in their corners
LARGE = 0.05  # square metres
random.seed(5)
rnd = random.random


def srgb(h):  # '#rrggbb' to light
    return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))


# ---------------------------------------------------------------- the signs, all on one picture
SHEET = (2048, 1024)
SIGN = {}
NAME = 'IT’S A CAR GAME'  # core/version.js


def signs():
    sheet = Image.new('RGB', SHEET, '#202226')

    def font(size, name='Inter-BlackItalic'):
        return ImageFont.truetype(FONT % name, size)

    def put(name, x, y, w, h, back):
        SIGN[name] = (x, y, w, h)
        im = Image.new('RGB', (w * 2, h * 2), back)  # drawn at twice the size
        return im, ImageDraw.Draw(im), lambda: sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y))

    def words(d, xy, s, f, fill, anchor='mm', **more):
        d.text(xy, s, font=f, fill=fill, anchor=anchor, **more)

    # the painting on the wall: the game's name over stripes, and a car going sideways in its own smoke
    im, d, done = put('mural', 0, 0, 1280, 480, '#15181d')
    for i, c in enumerate(['#1d5fd0', '#2f83ff', '#e8edf5']):
        d.polygon([(1480 + i * 150, 0), (1600 + i * 150, 0), (1040 + i * 150, 960), (920 + i * 150, 960)], fill=c)
    smoke = Image.new('L', im.size, 0)
    sd = ImageDraw.Draw(smoke)
    for i in range(130):
        t = rnd() ** 0.7
        r = 30 + 150 * t * rnd()
        x, y = 2060 + 480 * t + 60 * rnd(), 800 - 330 * t * rnd()
        sd.ellipse([x - r, y - r, x + r, y + r], fill=int(120 + 120 * rnd()))
    im.paste('#c9d3e2', mask=smoke.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.8)))
    k = 6.3  # the outline of a coupe from the side, 100 units long
    car = [(0, 24), (1, 17), (4, 13), (10, 11.5), (17, 9), (27, 3), (36, 0.5), (47, 0), (57, 2.5), (68, 9), (82, 11), (94, 14), (99, 18), (100, 26), (97, 29), (3, 29)]
    at = lambda p: (1290 + p[0] * k * 1.2, 575 + p[1] * k * 1.25)
    d.polygon([at(p) for p in car], fill='#0b0d10')
    d.polygon([at(p) for p in [(20, 9.6), (29, 4.6), (37, 2.4), (45, 2.2), (45, 10)]], fill='#46618c')
    d.polygon([at(p) for p in [(47, 2.2), (55.5, 4.4), (64, 9.6), (47, 10)]], fill='#46618c')
    d.line([at((3, 19)), at((97, 19))], fill='#2f83ff', width=10)
    for x in (18, 81):
        cx, cy = at((x, 28))
        for r, c in ((66, '#0b0d10'), (44, '#c4ccd8'), (36, '#1a1d22')):
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=c)
        for a in range(6):
            d.line([(cx, cy), (cx + 40 * math.cos(a * 1.047 + x), cy + 40 * math.sin(a * 1.047 + x))], fill='#c4ccd8', width=11)
    words(d, (90, 330), NAME, font(136), '#f3f6fb', 'lm')
    words(d, (98, 520), 'TUNING & SETUP', font(104), '#2f83ff', 'lm')
    words(d, (100, 640), 'DEARBORN, MICHIGAN', font(54, 'Inter-Bold'), '#8f9bb0', 'lm')
    done()

    # the board with the tools: each hangs on two hooks, with its shadow
    im, d, done = put('tools', 0, 480, 1280, 320, '#6f7883')
    for x in range(20, 2560, 32):
        for y in range(20, 640, 32):
            d.ellipse([x - 4, y - 4, x + 4, y + 4], fill='#3c434c')
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0))
    t = ImageDraw.Draw(layer)
    steel, red, black, blue, yellow = '#cfd6de', '#c4231c', '#17191c', '#1d5fd0', '#f0b51e'

    def spanner(x, y, n, w):
        t.rounded_rectangle([x - w / 2, y, x + w / 2, y + n], w / 2, fill=steel)
        for e, s in ((y, -1), (y + n, 1)):
            t.ellipse([x - w * 1.15, e - w * 1.15, x + w * 1.15, e + w * 1.15], fill=steel)
            t.ellipse([x - w * 0.55, e - w * 0.55 + s * w * 0.35, x + w * 0.55, e + w * 0.55 + s * w * 0.35], fill='#6f7883')

    for i in range(12):
        spanner(90 + i * 52, 80 + i * 2, 290 - i * 17, 26 - i)
    for i in range(8):  # screwdrivers
        x = 760 + i * 48
        t.rounded_rectangle([x - 13, 70, x + 13, 180], 12, fill=[red, yellow, blue][i % 3])
        t.rectangle([x - 4, 180, x + 4, 310 - i * 9], fill=steel)
    for i in range(4):  # ratchets
        x = 1190 + i * 80
        t.ellipse([x - 26, 60, x + 26, 112], fill=steel)
        t.rounded_rectangle([x - 9, 100, x + 9, 230], 8, fill=steel)
        t.rounded_rectangle([x - 14, 215, x + 14, 340 - i * 14], 12, fill=black)
    for i in range(3):  # hammers
        x = 1560 + i * 110
        t.rounded_rectangle([x - 11, 90, x + 11, 340], 9, fill=[yellow, red, '#8a5a2c'][i])
        t.rounded_rectangle([x - 48, 62, x + 48, 112], 10, fill=[steel, black, steel][i])
    for i in range(4):  # pliers
        x = 1890 + i * 92
        for s in (-1, 1):
            t.line([(x + s * 6, 130), (x + s * 26, 230), (x + s * 18, 330)], fill=[red, blue, yellow, black][i], width=20, joint='curve')
        t.polygon([(x - 14, 140), (x + 14, 140), (x + 7, 62), (x - 7, 62)], fill=steel)
    for i in range(16):  # sockets on a rail
        x, r = 110 + i * 52, 23 - i * 0.7
        t.rectangle([x - r, 470, x + r, 540], fill=steel)
        t.rectangle([x - r, 490, x + r, 496], fill='#8d959e')
    t.rectangle([80, 540, 930, 552], fill=black)
    t.rounded_rectangle([1010, 450, 1500, 474], 10, fill=steel)  # torque wrench, breaker bar
    t.rounded_rectangle([1010, 442, 1130, 482], 14, fill=black)
    t.rounded_rectangle([1010, 520, 1440, 540], 8, fill=steel)
    t.rounded_rectangle([1010, 512, 1110, 548], 12, fill=red)
    for i in range(3):  # rolls of tape, and gloves
        x = 1620 + i * 110
        t.ellipse([x - 46, 440, x + 46, 532], fill=[black, blue, yellow][i])
        t.ellipse([x - 22, 464, x + 22, 508], fill='#6f7883')
    t.rounded_rectangle([1980, 430, 2130, 560], 16, fill=red)
    words(t, (2055, 495), 'TORQUE', font(30), '#ffffff')
    t.rounded_rectangle([2180, 430, 2440, 560], 10, fill='#e9edf2')
    for y in range(452, 550, 18):
        t.line([(2200, y), (2420, y)], fill='#8d959e', width=4)
    shade = Image.new('RGBA', im.size, (0, 0, 0, 0))
    shade.paste((18, 22, 28, 190), (9, 14), layer.getchannel('A'))
    im.paste(shade.filter(ImageFilter.GaussianBlur(5)), (0, 0), shade.filter(ImageFilter.GaussianBlur(5)))
    im.paste(layer, (0, 0), layer)
    done()

    # the name again, in glowing tubes
    im, d, done = put('neon', 0, 800, 1280, 224, '#000000')
    f = font(226)
    glow = Image.new('RGB', im.size, '#000000')
    words(ImageDraw.Draw(glow), (1280, 218), NAME, f, '#0a3cff', stroke_width=16, stroke_fill='#1450ff')
    im.paste(glow.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * 0.5)))
    words(d, (1280, 218), NAME, f, '#000000', stroke_width=9, stroke_fill='#9fd0ff')
    words(d, (1280, 218), NAME, f, '#000814', stroke_width=0)
    done()

    im, d, done = put('screen', 1280, 0, 384, 240, '#0a1222')  # a power sheet, new against old
    for x in range(60, 760, 70):
        d.line([(x, 40), (x, 420)], fill='#22314f', width=2)
    for y in range(40, 430, 54):
        d.line([(60, y), (740, y)], fill='#22314f', width=2)
    curve = lambda top, bend: [(60 + 680 * u, 420 - top * math.sin(min(1, u * bend) * 1.571) ** 1.2 * (1 - 0.9 * max(0, u - 0.86))) for u in [i / 40 for i in range(41)]]
    d.line(curve(210, 1.05), fill='#5d6f92', width=6)
    d.line(curve(330, 1.1), fill='#ffb02e', width=9)
    d.line([(x, y * 0.5 + 170) for x, y in curve(300, 2.0)], fill='#3f8dff', width=9)
    words(d, (80, 24), 'POWER  TORQUE', font(26, 'Inter-Bold'), '#dbe6fa', 'lm')
    done()

    posters = [('#c81f1a', 'DRIFT\nNIGHT', 'SATURDAY  8 PM', 'DEARBORN DEPOT'), ('#f0b51e', 'DYNO\nDAY', 'THREE PULLS', 'BRING YOUR CAR'), ('#1d5fd0', 'TOUGE\nCLUB', 'HARUNA  IROHAZAKA', 'DRIVE LIKE A NEIGHBOUR'), ('#e9e4d6', 'MUD\nWEEK', 'BADLANDS PARK', '35 INCH TIRES WELCOME')]
    for i, (back, big, small, low) in enumerate(posters):
        im, d, done = put(f'poster{i}', 1280 + 192 * i, 240, 192, 272, back)
        ink = '#15181d' if i in (1, 3) else '#ffffff'
        d.rectangle([14, 14, 369, 529], outline=ink, width=4)
        d.multiline_text((192, 150), big, font=font(92), fill=ink, anchor='mm', align='center', spacing=2)
        if i == 0:
            d.arc([70, 280, 314, 524], 200, 340, fill=ink, width=26)
            d.arc([70, 330, 314, 574], 200, 340, fill='#15181d', width=16)
        if i == 1:
            d.line([(50 + 284 * u, 420 - 150 * math.sin(u * 1.6)) for u in [j / 20 for j in range(21)]], fill='#c81f1a', width=14)
        if i == 2:
            d.line([(90, 420), (150, 300), (210, 400), (250, 290), (310, 330)], fill=ink, width=22, joint='curve')
        if i == 3:
            for r, c in ((78, '#15181d'), (42, '#8a8f98'), (14, '#15181d')):
                d.ellipse([192 - r, 345 - r, 192 + r, 345 + r], fill=c)
        words(d, (192, 455), small, font(26, 'Inter-Bold'), ink)
        words(d, (192, 494), low, font(20, 'Inter-Bold'), ink)
        done()

    im, d, done = put('clock', 1664, 0, 160, 160, '#17191c')
    d.ellipse([10, 10, 310, 310], fill='#eef1f5')
    for a in range(12):
        c, s = math.cos(a * math.pi / 6), math.sin(a * math.pi / 6)
        d.line([(160 + 118 * c, 160 + 118 * s), (160 + 138 * c, 160 + 138 * s)], fill='#17191c', width=10)
    d.line([(160, 160), (112, 92)], fill='#17191c', width=14)
    d.line([(160, 160), (246, 110)], fill='#17191c', width=9)
    done()
    im, d, done = put('exit', 1824, 0, 224, 96, '#0c7a3d')
    words(d, (224, 98), 'EXIT', font(130, 'Inter-Bold'), '#eafff2')
    done()
    im, d, done = put('bay', 1824, 96, 224, 64, '#f0b51e')
    words(d, (224, 66), 'BAY 2', font(84), '#15181d')
    done()
    im, d, done = put('safety', 1664, 160, 384, 80, '#e9edf2')
    d.rectangle([0, 0, 150, 160], fill='#c81f1a')
    words(d, (75, 82), '!', font(130), '#ffffff')
    words(d, (180, 52), 'JACK STANDS FIRST.', font(50, 'Inter-Bold'), '#15181d', 'lm')
    words(d, (180, 112), 'THEN GO UNDER IT.', font(50, 'Inter-Bold'), '#15181d', 'lm')
    done()
    for i, (back, name) in enumerate([('#1d5fd0', NAME), ('#c81f1a', 'SIDEWAYS')]):  # tall cloth banners
        im, d, done = put(f'banner{i}', 1280 + 160 * i, 512, 160, 512, back)
        d.polygon([(0, 1024), (0, 830), (320, 640), (320, 1024)], fill='#15181d')
        side = Image.new('L', (900, 240), 0)
        ImageDraw.Draw(side).text((450, 120), name, font=font(150 if len(name) < 10 else 98), fill=255, anchor='mm')
        im.paste('#ffffff', (40, 60), side.rotate(90, expand=True))
        done()
    for i, (back, name) in enumerate([('#b98d5a', 'COILOVERS'), ('#b98d5a', 'BRAKE PADS'), ('#1f2329', 'CLUTCH KIT'), ('#e9edf2', 'PULLEY')]):
        im, d, done = put(f'box{i}', 1600 + 112 * i, 512, 112, 128, back)
        dark = i in (2,)
        d.rectangle([0, 112, 224, 140], fill='#d8c49a' if i < 2 else back)
        words(d, (112, 186), name, font(33), '#ffffff' if dark else '#15181d')
        done()
    im, d, done = put('chest', 1856, 640, 192, 256, '#b01c17')  # drawers of a tool chest
    for y0, y1 in ((16, 76), (88, 148), (160, 230), (242, 340), (352, 496)):
        d.rounded_rectangle([14, y0, 370, y1], 6, fill='#c4231c')
        d.rectangle([14, y0, 370, y0 + 14], fill='#cfd6de')
        d.rectangle([14, y0 + 14, 370, y0 + 19], fill='#5c0d0a')
    done()
    im, d, done = put('dial', 1600, 640, 256, 256, '#e9edf2')  # the gauge of the compressor
    d.ellipse([10, 10, 502, 502], fill='#17191c')
    d.ellipse([40, 40, 472, 472], fill='#eef1f5')
    d.arc([80, 80, 432, 432], 130, 340, fill='#17191c', width=24)
    d.arc([80, 80, 432, 432], 340, 410, fill='#c81f1a', width=24)
    d.line([(256, 256), (350, 130)], fill='#c81f1a', width=18)
    done()
    im, d, done = put('office', 1600, 896, 448, 128, '#e9c48c')  # what is seen through the glass
    for y in range(256):
        d.line([(0, y), (896, y)], fill=(int(250 - y * 0.35), int(214 - y * 0.42), int(160 - y * 0.42)))
    d.rectangle([0, 214, 896, 256], fill='#6b4a30')
    d.rectangle([40, 60, 250, 214], fill='#7a5637')  # shelves with cups and folders
    for y in (64, 112, 160):
        d.rectangle([50, y, 240, y + 42], fill='#4a3322')
        for i in range(11):
            h = 18 + int(20 * rnd())
            d.rectangle([56 + i * 16, y + 42 - h, 67 + i * 16, y + 42], fill=['#c4231c', '#1d5fd0', '#e9edf2', '#d9a92c', '#2b3038'][int(rnd() * 5)])
    d.rectangle([420, 150, 720, 162], fill='#3a2a1e')  # desk, screen, lamp, chair
    d.rectangle([436, 162, 448, 214], fill='#3a2a1e')
    d.rectangle([692, 162, 704, 214], fill='#3a2a1e')
    d.rectangle([500, 84, 610, 142], fill='#15181d')
    d.rectangle([506, 90, 604, 136], fill='#3f6fb5')
    d.line([(660, 150), (650, 104), (682, 84)], fill='#15181d', width=6)
    d.polygon([(664, 76), (704, 84), (690, 104)], fill='#fff3cf')
    d.rounded_rectangle([540, 128, 600, 200], 12, fill='#23272d')
    d.rectangle([330, 40, 390, 110], fill='#f6f2e8')
    d.line([(338, 98), (352, 70), (366, 84), (384, 52)], fill='#c4231c', width=5)
    d.rectangle([800, 160, 850, 214], fill='#b06a3a')  # a plant
    for a in range(9):
        d.line([(825, 160), (825 + 60 * math.cos(math.pi * (1 + a / 8)), 150 + 80 * math.sin(math.pi * (1 + a / 8)))], fill='#3f7a45', width=9)
    done()
    return sheet


# ---------------------------------------------------------------- shapes
faces = []  # (corners, normals, colour, kind, places on the picture of signs or None, glow)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def sub(a, b):
    return tuple(p - q for p, q in zip(a, b))


def unit(v):
    n = math.sqrt(sum(p * p for p in v)) or 1
    return tuple(p / n for p in v)


class Turn:
    """Where the next shapes go: moved, and turned about the upright (degrees), after an optional tilt about X."""

    def __init__(self, x=0, y=0, z=0, turn=0, tilt=0):
        self.o, self.t, self.b = (x, y, z), math.radians(turn), math.radians(tilt)

    def d(self, v):
        x, y, z = v
        c, s = math.cos(self.b), math.sin(self.b)
        y, z = y * c - z * s, y * s + z * c
        c, s = math.cos(self.t), math.sin(self.t)
        return (x * c - y * s, x * s + y * c, z)

    def p(self, v):
        return tuple(a + b for a, b in zip(self.d(v), self.o))


at = Turn()


def face(corners, colour, kind='matt', normals=None, sign=None, glow=0, part=(0, 1)):
    """corners: seen from its front, against the clock, from the lower left. part: from where to where of the sign, from left to right."""
    n = unit(cross(sub(corners[1], corners[0]), sub(corners[2], corners[0])))
    place = None
    if sign:
        x, y, w, h = SIGN[sign]
        x, y, w, h = x + 1 + part[0] * (w - 2), y + 1, (part[1] - part[0]) * (w - 2), h - 2
        place = [(x / SHEET[0], (y + h) / SHEET[1]), ((x + w) / SHEET[0], (y + h) / SHEET[1]), ((x + w) / SHEET[0], y / SHEET[1]), (x / SHEET[0], y / SHEET[1])]
    faces.append(([at.p(c) for c in corners], [at.d(v) for v in (normals or [n] * len(corners))], srgb(colour) if isinstance(colour, str) else colour, KINDS[kind], place, glow))


def box(x, y, z, a, b, c, colour, kind='matt', edge=0.0, skip='', signs={}, glow=0):
    """Middle of the bottom, and length, width, height. edge: how much of each edge is cut off. signs: { side: name }. Sides: x X y Y z Z, small below zero."""
    hx, hy, e = a / 2, b / 2, min(edge, a / 3, b / 3, c / 3)
    sides = {'X': ((1, 0, 0), (0, 1, 0), (0, 0, 1), hx, hy, c / 2), 'x': ((-1, 0, 0), (0, -1, 0), (0, 0, 1), hx, hy, c / 2), 'Y': ((0, 1, 0), (-1, 0, 0), (0, 0, 1), hy, hx, c / 2), 'y': ((0, -1, 0), (1, 0, 0), (0, 0, 1), hy, hx, c / 2), 'Z': ((0, 0, 1), (1, 0, 0), (0, 1, 0), c / 2, hx, hy), 'z': ((0, 0, -1), (-1, 0, 0), (0, 1, 0), c / 2, hx, hy)}
    mid = (x, y, z + c / 2)
    for k, (n, u, v, d, w, h) in sides.items():
        if k in skip:
            continue
        q = lambda su, sv: tuple(mid[i] + n[i] * d + u[i] * su * (w - e) + v[i] * sv * (h - e) for i in range(3))
        face([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], colour, kind, sign=signs.get(k), glow=glow)
    if e:
        half = (hx, hy, c / 2)
        for i in range(3):
            j, k = (i + 1) % 3, (i + 2) % 3
            for sj in (-1, 1):
                for sk in (-1, 1):
                    if ('xyz'[j] if sj < 0 else 'XYZ'[j]) in skip or ('xyz'[k] if sk < 0 else 'XYZ'[k]) in skip:
                        continue
                    def corner(si, onto):
                        v = [0, 0, 0]
                        v[i] = si * (half[i] - e)
                        v[j] = sj * (half[j] - (0 if onto == j else e))
                        v[k] = sk * (half[k] - (0 if onto == k else e))
                        return tuple(m + w for m, w in zip(mid, v))
                    ring = [corner(-1, j), corner(1, j), corner(1, k), corner(-1, k)]
                    if sj * sk < 0:
                        ring.reverse()
                    face(ring, colour, kind)


def tube(points, r, colour, kind='metal', sides=8, caps=True, glow=0):
    """A round pipe along points; r: one radius, or one for each point."""
    rs = r if isinstance(r, (list, tuple)) else [r] * len(points)
    rings, last = [], None
    for i, p in enumerate(points):
        a, b = points[max(0, i - 1)], points[min(len(points) - 1, i + 1)]
        w = unit(sub(b, a))
        u = last if last and abs(sum(s * t for s, t in zip(last, w))) < 0.9 else ((0, 0, 1) if abs(w[2]) < 0.9 else (1, 0, 0))
        v = unit(cross(w, u))
        u = unit(cross(v, w))
        last = u
        rings.append([(tuple(p[k] + rs[i] * (u[k] * math.cos(t) + v[k] * math.sin(t)) for k in range(3)), tuple(u[k] * math.cos(t) + v[k] * math.sin(t) for k in range(3))) for t in [2 * math.pi * j / sides for j in range(sides)]])
    for a, b in zip(rings, rings[1:]):
        for j in range(sides):
            q = [a[j], a[(j + 1) % sides], b[(j + 1) % sides], b[j]]
            face([c for c, _ in q], colour, kind, [n for _, n in q], glow=glow)
    if caps:
        face([c for c, _ in reversed(rings[0])], colour, kind, glow=glow)
        face([c for c, _ in rings[-1]], colour, kind, glow=glow)


def rod(a, b, r, colour, kind='metal', sides=8, **more):
    tube([a, b], r, colour, kind, sides, **more)


def lathe(profile, x, y, z, colour, kind='matt', sides=20, axis='z', colours=None):
    """profile: [(radius, along the axis)], from one end to the other; creases where two pieces meet at more than 40 degrees."""
    turn = {'z': lambda r, h, c, s: (r * c, r * s, h), 'y': lambda r, h, c, s: (r * s, h, r * c), 'x': lambda r, h, c, s: (h, r * c, r * s)}[axis]
    flat = [unit((q[1] - p[1], -(q[0] - p[0]), 0))[:2] for p, q in zip(profile, profile[1:])]
    def soft(i, k):
        if 0 <= k < len(flat) and flat[i][0] * flat[k][0] + flat[i][1] * flat[k][1] > 0.77:
            return unit((flat[i][0] + flat[k][0], flat[i][1] + flat[k][1], 0))[:2]
        return flat[i]
    for i, (p, q) in enumerate(zip(profile, profile[1:])):
        n0, n1 = soft(i, i - 1), soft(i, i + 1)
        for j in range(sides):
            a, b = 2 * math.pi * j / sides, 2 * math.pi * (j + 1) / sides
            ring = [(p, n0, a), (p, n0, b), (q, n1, b), (q, n1, a)]
            corners = [tuple(m + v for m, v in zip((x, y, z), turn(r, h, math.cos(t), math.sin(t)))) for (r, h), _, t in ring]
            normals = [turn(n[0], n[1], math.cos(t), math.sin(t)) for _, n, t in ring]
            if p[0] < 1e-6:
                corners, normals = corners[1:], normals[1:]
            elif q[0] < 1e-6:
                corners, normals = corners[:3], normals[:3]
            face(corners, (colours or {}).get(i, colour), kind, normals)


def tyre(x, y, z, r=0.33, w=0.24, axis='z', rim=None):
    """Lying (axis z, on its side) or standing. rim: colour of its wheel."""
    h = w / 2
    lathe([(r * 0.7, -h * 0.8), (r * 0.93, -h), (r, -h * 0.7), (r, h * 0.7), (r * 0.93, h), (r * 0.7, h * 0.8), (r * 0.7, -h * 0.8)], x, y, z, '#1b1c1e', sides=18, axis=axis)
    if rim:
        lathe([(0, h * 0.35), (r * 0.16, h * 0.35), (r * 0.18, h * 0.15), (r * 0.6, h * 0.45), (r * 0.62, h * 0.95), (r * 0.72, h * 0.95)], x, y, z, rim, 'gloss', 18, axis)
        ring = {'x': lambda a, b, c: (c, a, b), 'y': lambda a, b, c: (b, c, a), 'z': lambda a, b, c: (a, b, c)}[axis]
        for k in range(5):  # openings between the spokes
            t = 2 * math.pi * k / 5
            q = [(r * 0.26, t - 0.2), (r * 0.56, t - 0.4), (r * 0.56, t + 0.4), (r * 0.26, t + 0.2)]
            face([tuple(m + v for m, v in zip((x, y, z), ring(p * math.cos(b), p * math.sin(b), h * (0.24 + 0.24 * p / r) + 0.006))) for p, b in q], '#0b0c0e')


# ---------------------------------------------------------------- the shop
def wall(side, holes=()):
    """One wall in rows: dark paint below, a line of blue, light above. side: x X y Y. holes: [(from, to, height)] for doors."""
    X, Y = HALF
    long, turn, off = {'x': (Y, 90, (-X, 0)), 'X': (Y, -90, (X, 0)), 'y': (X, 180, (0, -Y)), 'Y': (X, 0, (0, Y))}[side]
    global at
    at = Turn(off[0], off[1], 0, turn)  # now it runs along X and looks towards -Y
    edges = sorted({-long, long, *[v for h in holes for v in h[:2]]})
    for a, b in zip(edges, edges[1:]):
        open_to = max([h[2] for h in holes if h[0] <= a and b <= h[1]] or [0])
        for z0, z1, c in ((0, 0.14, '#0f1114'), (0.14, 1.25, '#343a43'), (1.25, 1.31, '#2f7dff'), (1.31, HIGH, '#aeb4bb')):
            z0 = max(z0, open_to)
            if z1 > z0:
                n = max(1, round((b - a) / 2.5))
                for k in range(n):
                    p, q = a + (b - a) * k / n, a + (b - a) * (k + 1) / n
                    face([(p, 0, z0), (q, 0, z0), (q, 0, z1), (p, 0, z1)], c, 'gloss' if z1 < 1.3 else 'matt')
    return at


def shutter(x0, x1, high):
    """A roll-up door: slats, a row of windows with the evening behind, rails and drum."""
    n = round(high / 0.12)
    for i in range(n):
        z0, z1 = high * i / n, high * (i + 1) / n
        if 13 <= i <= 17:  # windows
            if i == 13:
                m = 5
                for k in range(m):
                    a, b = x0 + (x1 - x0) * (k + 0.08) / m, x0 + (x1 - x0) * (k + 0.92) / m
                    face([(a, 0.07, z0), (b, 0.07, z0), (b, 0.07, high * 18 / n), (a, 0.07, high * 18 / n)], '#27497f', 'glow', glow=0.9)
                    box(a - 0.035, 0.05, z0, 0.07 + (x1 - x0) * 0.08 / m, 0.06, high * 5 / n, '#c9ced5', 'gloss')
                box(x1 - 0.03, 0.05, z0, 0.07, 0.06, high * 5 / n, '#c9ced5', 'gloss')
            continue
        m = (z0 + z1) / 2
        face([(x0, 0.03, z0), (x1, 0.03, z0), (x1, 0, m), (x0, 0, m)], '#c9ced5', 'gloss')
        face([(x0, 0, m), (x1, 0, m), (x1, 0.03, z1), (x0, 0.03, z1)], '#c9ced5', 'gloss')
    box((x0 + x1) / 2, 0.02, 0, x1 - x0, 0.07, 0.09, '#17191c')
    for x in (x0 - 0.06, x1 + 0.06):
        box(x, -0.03, 0, 0.14, 0.12, high + 0.1, '#f0b51e', 'gloss', 0.01)
    box((x0 + x1) / 2, -0.16, high, x1 - x0 + 0.5, 0.42, 0.42, '#4a525d', 'gloss', 0.03)


def chest(x, y, high=0.95, wide=0.72, top=True, colour='#b01c17'):
    box(x, y, 0.12, wide, 0.5, high - 0.12, colour, 'gloss', 0.012, signs={'y': 'chest'})
    for sx in (-1, 1):
        for sy in (-1, 1):
            lathe([(0, -0.02), (0.055, -0.02), (0.055, 0.02), (0, 0.02)], x + sx * (wide / 2 - 0.09), y + sy * 0.17, 0.055, '#17191c', sides=12, axis='x')
    if top:
        box(x, y, high, wide, 0.48, 0.03, '#17191c')
        box(x, y + 0.04, high + 0.03, wide * 0.94, 0.38, 0.36, colour, 'gloss', 0.012, signs={'y': 'chest'})


def bench(x0, x1, y):
    w = x1 - x0
    box((x0 + x1) / 2, y, 0.88, w, 0.74, 0.07, '#8a5f38', 'gloss', 0.01)
    n = round(w / 1.45)
    for i in range(n):
        x = x0 + w * (i + 0.5) / n
        if i % 2 == 0:
            box(x, y + 0.05, 0.1, w / n - 0.08, 0.58, 0.78, '#262b33', 'gloss', 0.01)
            for z in (0.16, 0.38, 0.6):
                box(x, y - 0.25, z, w / n - 0.16, 0.03, 0.2, '#343b45', 'gloss', 0.008)
                box(x, y - 0.275, z + 0.14, 0.34, 0.03, 0.022, '#cfd6de', 'metal')
        else:
            box(x, y + 0.06, 0.22, w / n - 0.08, 0.56, 0.03, '#4a525d', 'metal')
            box(x - 0.3, y + 0.02, 0.25, 0.42, 0.36, 0.26, '#b98d5a', signs={'y': 'box0'})
            box(x + 0.25, y + 0.05, 0.25, 0.36, 0.34, 0.34, '#1f2329', signs={'y': 'box2'})
    for i in range(n + 1):
        for yy in (y - 0.31, y + 0.31):
            box(x0 + 0.04 + (w - 0.08) * i / n, yy, 0, 0.06, 0.06, 0.88, '#17191c', 'gloss')


def engine(x, y, turn):
    """A V8 with a supercharger on a stand."""
    global at
    at = Turn(x, y, 0, turn)
    blue = '#1d5fd0'
    box(-0.05, -0.36, 0.09, 1.15, 0.07, 0.07, blue, 'gloss', 0.01)
    box(-0.05, 0.36, 0.09, 1.15, 0.07, 0.07, blue, 'gloss', 0.01)
    box(-0.58, 0, 0.09, 0.07, 0.8, 0.07, blue, 'gloss', 0.01)
    box(-0.56, 0, 0.12, 0.09, 0.09, 0.82, blue, 'gloss', 0.01)
    rod((-0.56, 0, 0.45), (-0.12, 0, 0.12), 0.028, blue, 'gloss')
    for px, py in ((-0.58, -0.36), (-0.58, 0.36), (0.5, -0.36), (0.5, 0.36)):
        lathe([(0, -0.025), (0.045, -0.025), (0.045, 0.025), (0, 0.025)], px, py, 0.045, '#17191c', sides=12, axis='y')
    rod((-0.56, 0, 0.86), (-0.36, 0, 0.86), 0.05, '#cfd6de')
    box(-0.37, 0, 0.7, 0.03, 0.34, 0.32, '#4a525d', 'metal')
    box(0, 0, 0.62, 0.62, 0.3, 0.34, '#8d949c', 'metal', 0.03)  # block
    box(0.02, 0, 0.5, 0.5, 0.24, 0.13, '#23272d', 'gloss', 0.03)  # sump
    for s in (-1, 1):
        keep, at = at, Turn(x, y, 0, turn)
        def lean(px, py, pz):  # onto the bank of cylinders, 45 degrees to its side
            c = math.sqrt(0.5)
            return (px, s * (py * c + pz * c) + s * 0.02, 0.8 + (pz * c - py * c))
        def slab(a, b, z0, z1, px, colour, kind):
            q = [lean(px + sx * a / 2, sy * b / 2, z) for z in (z0, z1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            for ring in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)):
                r = ring if s > 0 else ring[::-1]
                r = r[::-1]
                face([q[i] for i in r], colour, kind)
        slab(0.58, 0.2, 0.02, 0.24, 0, '#9aa1a9', 'metal')
        slab(0.56, 0.17, 0.24, 0.33, 0, '#c4231c', 'gloss')
        for i in range(4):  # exhaust pipes into one
            a = lean(-0.21 + i * 0.14, 0.11, 0.13)
            tube([a, (a[0], a[1] + s * 0.07, a[2] - 0.02), (a[0] * 0.75 - 0.05, a[1] + s * 0.09, a[2] - 0.13), (-0.22, s * 0.27, 0.56)], 0.022, '#b08a5c', 'metal', 6)
        rod((-0.2, s * 0.27, 0.57), (-0.34, s * 0.27, 0.5), 0.035, '#b08a5c', 'metal')
        at = keep
    box(-0.02, 0, 1.0, 0.46, 0.22, 0.17, '#cfd6de', 'metal', 0.03)  # supercharger
    for i in range(7):
        box(-0.2 + i * 0.06, 0, 1.17, 0.018, 0.2, 0.022, '#aab2ba', 'metal')
    box(-0.3, 0, 1.03, 0.14, 0.18, 0.12, '#23272d', 'gloss', 0.02)
    for py, pz, r in ((0, 0.72, 0.1), (0, 1.09, 0.055), (0.17, 0.88, 0.06), (-0.17, 0.9, 0.05), (0.16, 0.66, 0.055)):  # pulleys and belt
        lathe([(0, 0.4), (r * 0.5, 0.4), (r * 0.55, 0.375), (r * 0.85, 0.375), (r, 0.4), (r, 0.345), (0, 0.345)], 0, py, pz, '#cfd6de' if r < 0.08 else '#3a4048', 'metal', 16, 'x')
    belt = [(0.38, 0.17, 0.94), (0.38, 0.05, 1.12), (0.38, -0.05, 1.12), (0.38, -0.21, 0.92), (0.38, -0.09, 0.66), (0.38, 0.08, 0.63), (0.38, 0.2, 0.64), (0.38, 0.22, 0.84), (0.38, 0.17, 0.94)]
    tube(belt, 0.011, '#0f1012', 'matt', 5, caps=False)


def lift(x, y, turn):
    """Two posts, 3.6 m high, with their arms folded at the height of a raised car."""
    global at
    at = Turn(x, y, 0, turn)
    blue = '#1b55b8'
    for s in (-1, 1):
        box(s * 1.65, 0, 0, 0.5, 0.62, 0.03, '#3a4048', 'metal')
        box(s * 1.65, 0, 0.03, 0.26, 0.34, 3.6, blue, 'gloss', 0.02)
        box(s * 1.5, 0, 1.62, 0.06, 0.24, 0.9, '#17191c', 'gloss', 0.01)
        for e in (-1, 1):
            tube([(s * 1.46, e * 0.1, 1.74), (s * 0.62, e * 0.95, 1.74)], 0.055, '#f0b51e', 'gloss', 6)
            rod((s * 0.62, e * 0.95, 1.74), (s * 0.62, e * 0.95, 1.86), 0.06, '#17191c', 'matt', 10)
        rod((s * 1.42, 0.12, 0.05), (s * 1.42, 0.12, 3.5), 0.012, '#cfd6de')
    box(0, 0, 3.63, 3.6, 0.2, 0.14, blue, 'gloss', 0.02)
    box(1.9, 0, 1.25, 0.24, 0.24, 0.42, '#2b3038', 'gloss', 0.02)
    lathe([(0, 0.3), (0.08, 0.3), (0.09, 0.26), (0.09, 0), (0, 0)], 1.9, 0, 1.67, '#4a525d', 'gloss', 14)
    face([(1.3, -0.111, 3.65), (-1.3, -0.111, 3.65), (-1.3, -0.111, 3.75), (1.3, -0.111, 3.75)][::-1], '#f0b51e')


def shelves(x, y, wide, turn, load):
    """Steel racking with what it carries: load(row, x) puts something on it."""
    global at
    at = Turn(x, y, 0, turn)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(sx * wide / 2, sy * 0.27, 0, 0.05, 0.05, 2.3, '#1d5fd0', 'gloss')
    for i, z in enumerate((0.15, 0.85, 1.55, 2.25)):
        box(0, 0, z, wide, 0.58, 0.035, '#d8dde3', 'gloss')
        box(0, -0.28, z - 0.05, wide, 0.03, 0.09, '#e07a1c', 'gloss')
        load(i, z + 0.035)


def shop():
    global at
    X, Y = HALF
    # floor, in squares, so that each has a place on the picture of light; ceiling
    for i in range(8):
        for j in range(8):
            a, b, c, d = -X + X * i / 4, -X + X * (i + 1) / 4, -Y + Y * j / 4, -Y + Y * (j + 1) / 4
            face([(a, c, 0), (b, c, 0), (b, d, 0), (a, d, 0)], '#5b6067', 'floor')
            face([(a, c, HIGH), (a, d, HIGH), (b, d, HIGH), (b, c, HIGH)], '#23262b')
    edge = lambda x, y, a, b, c: box(x, y, 0.001, a, b, 0.004, c, 'floor', skip='xXyYz')
    for s in (-1, 1):  # the bay of the car: lines in two colours, and drains
        edge(0, s * 2.1, 7.0, 0.1, '#f0b51e')
        edge(s * 3.45, 0, 0.1, 4.1, '#f0b51e')
        for k in range(14):
            u = -3.35 + k * 0.5
            face([(u, s * 2.34 - 0.09, 0.006), (u + 0.25, s * 2.34 - 0.09, 0.006), (u + 0.43, s * 2.34 + 0.09, 0.006), (u + 0.18, s * 2.34 + 0.09, 0.006)], '#e6e9ee', 'floor')
        box(0, s * 5.7, 0.001, 9.5, 0.26, 0.004, '#17191c', skip='z')
        for k in range(38):
            box(-4.6 + k * 0.25, s * 5.7, 0.004, 0.03, 0.24, 0.008, '#8d949c', 'metal', skip='z')

    # left of the car: the painting, and the bench with its tools
    at = wall('Y')
    mw, mh, mz = 5.6, 2.1, 2.75
    box(0, -0.05, mz, mw + 0.12, 0.06, mh + 0.12, '#0f1114', 'gloss', 0.01, skip='Y')
    face([(-mw / 2, -0.085, mz + 0.06), (mw / 2, -0.085, mz + 0.06), (mw / 2, -0.085, mz + mh + 0.06), (-mw / 2, -0.085, mz + mh + 0.06)], '#ffffff', 'matt', sign='mural')
    bench(-4.35, 4.35, -0.42)
    for x in (-2.25, 2.25):
        box(x, -0.03, 1.36, 4.3, 0.04, 1.075, '#3a4048', skip='Y')
        face([(x - 2.12, -0.053, 1.37), (x + 2.12, -0.053, 1.37), (x + 2.12, -0.053, 2.43), (x - 2.12, -0.053, 2.43)], '#ffffff', sign='tools')
    for x in (-2.9, 0, 2.9):  # lamps over the bench
        box(x, -0.36, 2.58, 1.5, 0.16, 0.06, '#d8dde3', 'gloss')
        box(x, -0.36, 2.56, 1.42, 0.1, 0.02, '#fff0d8', 'glow', glow=20)
    # on the bench: a vice, a screen, a cylinder head, tins, springs
    box(-3.3, -0.62, 0.95, 0.2, 0.16, 0.1, '#1d5fd0', 'gloss', 0.02)
    box(-3.3, -0.74, 1.03, 0.17, 0.09, 0.12, '#1d5fd0', 'gloss', 0.015)
    box(-3.3, -0.56, 1.03, 0.17, 0.09, 0.12, '#1d5fd0', 'gloss', 0.015)
    rod((-3.3, -0.95, 1.05), (-3.3, -0.78, 1.05), 0.016, '#cfd6de')
    rod((-3.42, -0.94, 1.05), (-3.18, -0.94, 1.05), 0.01, '#cfd6de')
    box(-0.55, -0.42, 0.95, 0.3, 0.2, 0.015, '#17191c', 'gloss')
    box(-0.55, -0.38, 0.96, 0.05, 0.04, 0.2, '#17191c', 'gloss')
    box(-0.55, -0.4, 1.12, 0.74, 0.04, 0.46, '#0f1114', 'gloss', 0.008)
    face([(-0.9, -0.423, 1.14), (-0.2, -0.423, 1.14), (-0.2, -0.423, 1.56), (-0.9, -0.423, 1.56)], '#ffffff', 'glow', sign='screen', glow=1.6)
    box(-0.5, -0.66, 0.95, 0.46, 0.16, 0.02, '#23272d')
    box(1.0, -0.45, 0.95, 0.55, 0.22, 0.13, '#a9b0b8', 'metal', 0.01)
    for i in range(4):
        lathe([(0, 0.004), (0.045, 0.004), (0.05, 0)], 0.8 + i * 0.133, -0.45, 1.08, '#23272d', sides=14)
    for i in range(3):  # coilovers standing up
        x = 1.75 + i * 0.24
        rod((x, -0.4, 0.95), (x, -0.4, 1.36), 0.022, '#cfd6de', sides=10)
        rod((x, -0.4, 0.95), (x, -0.4, 1.12), 0.036, '#f0b51e', 'gloss', 12)
        tube([(x + 0.052 * math.cos(t * 0.9), -0.4 + 0.052 * math.sin(t * 0.9), 1.1 + t * 0.0063) for t in range(36)], 0.009, '#1d5fd0', 'gloss', 5)
        lathe([(0, 0.02), (0.05, 0.02), (0.06, 0), (0, 0)], x, -0.4, 1.34, '#23272d', 'gloss', 14)
    for i, c in enumerate(('#c4231c', '#e9edf2', '#f0b51e', '#1d5fd0', '#23272d')):
        lathe([(0.018, 0.21), (0.018, 0.185), (0.036, 0.165), (0.036, 0), (0, 0)], 2.75 + i * 0.1, -0.3 - 0.06 * (i % 2), 0.95, c, 'gloss', 12)
    box(3.7, -0.42, 0.95, 0.4, 0.3, 0.2, '#c4231c', 'gloss', 0.015)
    chest(5.35, -0.36)
    chest(6.15, -0.36, top=False)
    lathe([(0.0, 0.6), (0.12, 0.6), (0.24, 0.52), (0.26, 0.05), (0.2, 0), (0, 0)], 6.15, -0.36, 0.98, '#e9edf2', 'gloss', 18)
    lathe([(0, 0.89), (0.27, 0.89), (0.285, 0.875), (0.275, 0.6), (0.285, 0.59), (0.275, 0.3), (0.285, 0.29), (0.285, 0.0), (0, 0)], 7.4, -0.4, 0, '#1d5fd0', 'gloss', 24)
    lathe([(0, 0.89), (0.27, 0.89), (0.285, 0.875), (0.275, 0.6), (0.285, 0.59), (0.275, 0.3), (0.285, 0.29), (0.285, 0.0), (0, 0)], 8.05, -0.45, 0, '#23272d', 'gloss', 24)
    chest(-5.35, -0.36)
    for i in range(4):  # tyres in two piles
        tyre(-6.4, -0.5, 0.125 + i * 0.25, 0.34, 0.245)
        if i < 3:
            tyre(-7.2, -0.55, 0.145 + i * 0.285, 0.35, 0.28)
    face([(-5.9, -0.012, 1.7), (-5.0, -0.012, 1.7), (-5.0, -0.012, 2.95), (-5.9, -0.012, 2.95)], '#ffffff', sign='poster0')
    face([(-7.1, -0.012, 1.7), (-6.2, -0.012, 1.7), (-6.2, -0.012, 2.95), (-7.1, -0.012, 2.95)], '#ffffff', sign='poster2')
    face([(5.0, -0.012, 1.95), (5.9, -0.012, 1.95), (5.9, -0.012, 3.2), (5.0, -0.012, 3.2)], '#ffffff', sign='poster1')
    face([(6.3, -0.012, 2.35), (6.95, -0.012, 2.35), (6.95, -0.012, 3.0), (6.3, -0.012, 3.0)], '#ffffff', sign='clock')
    box(-8.35, -0.1, 0, 1.15, 0.1, 2.15, '#3a4048', 'gloss', 0.01)
    rod((-8.75, -0.2, 1.02), (-8.62, -0.2, 1.02), 0.018, '#cfd6de')
    box(-8.35, -0.1, 2.28, 0.62, 0.07, 0.27, '#0c7a3d')
    face([(-8.65, -0.137, 2.29), (-8.05, -0.137, 2.29), (-8.05, -0.137, 2.54), (-8.65, -0.137, 2.54)], '#ffffff', 'glow', sign='exit', glow=1.3)
    lathe([(0, 0.52), (0.03, 0.52), (0.04, 0.44), (0.08, 0.4), (0.085, 0), (0, 0)], -7.62, -0.14, 0.95, '#c81f1a', 'gloss', 14)

    # behind the car: two doors to roll up, the tyre rack between them
    at = wall('x', [(-7.6, -3.7, 3.6), (3.7, 7.6, 3.6)])
    keep = at
    shutter(-7.6, -3.7, 3.6)
    shutter(3.7, 7.6, 3.6)
    for z in (0.45, 1.25, 2.05):  # tyres and wheels on two rails a row
        for yy in (-0.16, -0.46):
            rod((-2.5, yy, z), (2.5, yy, z), 0.022, '#d8dde3', 'gloss')
        for i in range(8 if z > 1 else 7):
            w = 0.24 + 0.05 * (z < 1)
            x = -2.25 + i * (0.64 if z > 1 else 0.74)
            tyre(x, -0.31, z + 0.29, 0.33, w * 0.9, 'x') if (i + round(z)) % 3 else tyre(x, -0.31, z + 0.29, 0.33, w, 'x', rim=['#c9a04a', '#e9edf2', '#4a525d'][i % 3])
    for x in (-2.5, 0, 2.5):
        for yy in (-0.05, -0.57):
            box(x, yy, 0, 0.05, 0.05, 2.5, '#1d5fd0', 'gloss')
        box(x, -0.31, 2.45, 0.05, 0.55, 0.05, '#1d5fd0', 'gloss')
    bw, bz = 5.0, 3.35
    box(0, -0.05, bz, bw + 0.2, 0.08, 0.95, '#0b0c0e', 'gloss', 0.01, skip='Y')
    face([(-bw / 2, -0.095, bz + 0.04), (bw / 2, -0.095, bz + 0.04), (bw / 2, -0.095, bz + 0.915), (-bw / 2, -0.095, bz + 0.915)], '#ffffff', 'glow', sign='neon', glow=2.6)
    lathe([(0, 1.35), (0.16, 1.3), (0.2, 1.2), (0.2, 0.2), (0.16, 0.1), (0, 0.05)], 8.35, -0.5, 0, '#c4231c', 'gloss', 18)  # compressor
    box(8.35, -0.5, 1.33, 0.34, 0.26, 0.24, '#23272d', 'gloss', 0.03)
    face([(8.28, -0.705, 1.0), (8.42, -0.705, 1.0), (8.42, -0.705, 1.14), (8.28, -0.705, 1.14)], '#ffffff', sign='dial')
    tube([(8.35, -0.3, 1.2), (8.6, -0.12, 1.5), (8.6, -0.06, 3.4), (0, -0.06, 4.6)], 0.015, '#d8dde3', 'metal', 6)
    box(-8.5, -0.35, 0, 0.9, 0.6, 1.95, '#4a525d', 'gloss', 0.015)  # lockers
    for i in range(3):
        box(-8.8 + i * 0.3, -0.655, 0.08, 0.27, 0.015, 1.8, '#5d6672', 'gloss', 0.005)

    # right of the car: the lift with the second bay, cloth banners, parts
    at = wall('y')
    for i, x in enumerate((-1.6, 1.6)):
        face([(x - 0.42, -0.05, 1.75), (x + 0.42, -0.05, 1.75), (x + 0.42, -0.05, 4.45), (x - 0.42, -0.05, 4.45)], '#ffffff', sign=f'banner{i}')
        rod((x - 0.48, -0.05, 4.48), (x + 0.48, -0.05, 4.48), 0.018, '#cfd6de')
    face([(-0.75, -0.012, 1.95), (0.75, -0.012, 1.95), (0.75, -0.012, 2.27), (-0.75, -0.012, 2.27)], '#ffffff', sign='safety')
    chest(-0.95, -0.36, colour='#23272d')
    chest(-0.15, -0.36)
    box(0.95, -0.4, 0, 0.62, 0.5, 0.86, '#d8dde3', 'gloss', 0.02)  # wheel balancer
    rod((0.95, -0.62, 1.0), (0.95, -0.3, 1.0), 0.03, '#cfd6de')
    box(0.95, -0.25, 0.86, 0.5, 0.16, 0.42, '#1d5fd0', 'gloss', 0.02)
    tyre(0.95, -0.72, 1.0, 0.31, 0.22, 'y', '#e9edf2')
    face([(3.4, -0.012, 3.0), (5.2, -0.012, 3.0), (5.2, -0.012, 3.51), (3.4, -0.012, 3.51)], '#ffffff', sign='bay')

    def boxes(i, z):
        x = -1.25
        while x < 1.2:
            w, h, k = 0.26 + 0.2 * rnd(), 0.18 + 0.3 * rnd(), int(rnd() * 4)
            if x + w > 1.27:
                break
            box(x + w / 2, -0.02 + 0.06 * rnd(), z, w, 0.4, h, ('#b98d5a', '#b98d5a', '#1f2329', '#e9edf2')[k], signs={'y': f'box{k}'})
            x += w + 0.03 + 0.12 * rnd() ** 2
    place = at
    for u in (-4.2, -6.95):
        o = place.p((u, -0.36, 0))
        shelves(o[0], o[1], 2.6, 180, boxes)
    lift(6.6, -6.3, 90)
    lift(-6.7, -5.9, 90)  # and one before each door, so that one is seen behind the car from most sides
    lift(-6.7, 5.9, 90)
    at = Turn()

    # in front of the car: glass office, more posters, the engine on its stand
    at = wall('X')
    box(-4.6, -0.04, 1.0, 5.6, 0.1, 2.3, '#17191c', 'gloss', 0.01, skip='Y')
    for i in range(4):
        a = -7.3 + i * 1.36
        face([(a, -0.095, 1.1), (a + 1.26, -0.095, 1.1), (a + 1.26, -0.095, 3.2), (a, -0.095, 3.2)], '#ffffff', 'glow', sign='office', part=(i / 4, (i + 0.93) / 4), glow=1.1)
        for k in range(7):  # blinds, half drawn
            box(a + 0.63, -0.105, 3.12 - k * 0.12 - 0.0, 1.24, 0.012, 0.075, '#cfc7b8')
    for i, (p, x) in enumerate((('poster3', 0.1), ('poster0', 1.3), ('poster1', 2.5))):
        face([(x - 0.5, -0.012, 1.75), (x + 0.5, -0.012, 1.75), (x + 0.5, -0.012, 3.15), (x - 0.5, -0.012, 3.15)], '#ffffff', sign=p)
    box(0.7, -0.38, 0.42, 1.9, 0.62, 0.14, '#23272d', 'matt', 0.03)  # a bench seat of the waiting corner
    box(0.7, -0.1, 0.56, 1.9, 0.14, 0.5, '#23272d', 'matt', 0.03)
    for x in (-0.15, 1.55):
        box(x, -0.38, 0, 0.06, 0.56, 0.42, '#cfd6de', 'metal')
    for i in range(4):  # wheels on hooks
        tyre(4.15 + i * 0.95, -0.2, 2.5, 0.34, 0.24, 'y', ['#c9a04a', '#e9edf2', '#23272d', '#b06a3a'][i])
        rod((4.15 + i * 0.95, 0, 2.62), (4.15 + i * 0.95, -0.36, 2.66), 0.016, '#cfd6de')
    chest(4.4, -0.36)
    chest(5.2, -0.36, top=False)
    box(6.7, -0.42, 0, 1.5, 0.66, 0.9, '#262b33', 'gloss', 0.015)
    box(6.7, -0.42, 0.9, 1.56, 0.72, 0.05, '#a9b0b8', 'metal', 0.008)
    box(6.4, -0.4, 0.95, 0.4, 0.34, 0.3, '#b98d5a', signs={'y': 'box1'})
    lathe([(0.05, 0.13), (0.1, 0.12), (0.13, 0.05), (0.13, -0.05), (0.09, -0.12), (0.05, -0.14)], 7.05, -0.4, 1.09, '#a9b0b8', 'metal', 18, 'y')  # a turbo
    lathe([(0, -0.13), (0.05, -0.14), (0.055, -0.22), (0.045, -0.22)], 7.05, -0.4, 1.09, '#23272d', 'metal', 14, 'y')
    engine(7.6, 5.4, 205)

    # on the floor: jack, stands, a creeper, a tool trolley, a hose
    at = Turn(-6.9, 5.6, 0, 35)
    box(0, 0, 0.07, 0.72, 0.3, 0.09, '#c4231c', 'gloss', 0.02)
    tube([(-0.1, 0, 0.16), (0.32, 0, 0.2)], 0.045, '#c4231c', 'gloss', 8)
    lathe([(0, 0.05), (0.07, 0.05), (0.075, 0), (0, 0)], 0.32, 0, 0.23, '#17191c', sides=14)
    rod((-0.3, 0, 0.14), (-0.95, 0, 0.95), 0.018, '#cfd6de')
    rod((-0.95, -0.12, 0.95), (-0.95, 0.12, 0.95), 0.02, '#17191c', 'matt')
    for px, py in ((-0.28, -0.17), (-0.28, 0.17), (0.28, -0.17), (0.28, 0.17)):
        lathe([(0, -0.02), (0.05, -0.02), (0.05, 0.02), (0, 0.02)], px, py, 0.05, '#23272d', 'metal', 12, 'y')
    for x, y in ((-6.0, 6.6), (-5.65, 6.75), (7.3, -2.2), (7.6, -2.5)):
        at = Turn(x, y, 0, rnd() * 90)
        for a in range(4):
            c, s = math.cos(a * 1.571 + 0.785), math.sin(a * 1.571 + 0.785)
            rod((0.17 * c, 0.17 * s, 0), (0.03 * c, 0.03 * s, 0.3), 0.014, '#c4231c', 'gloss', 5)
        rod((0, 0, 0.24), (0, 0, 0.42), 0.022, '#cfd6de', sides=8)
        box(0, 0, 0.42, 0.11, 0.05, 0.03, '#cfd6de', 'metal')
    at = Turn(-7.3, -2.5, 0, 62)
    box(0, 0, 0.07, 1.0, 0.4, 0.035, '#1d5fd0', 'gloss', 0.01)
    box(0.4, 0, 0.105, 0.2, 0.34, 0.06, '#17191c', 'matt', 0.02)
    at = Turn(7.9, 1.6, 0, 100)
    box(0, 0, 0.78, 0.72, 0.42, 0.05, '#c4231c', 'gloss', 0.01)
    box(0, 0, 0.3, 0.72, 0.42, 0.04, '#c4231c', 'gloss', 0.01)
    for sx in (-1, 1):
        for sy in (-1, 1):
            rod((sx * 0.33, sy * 0.18, 0.08), (sx * 0.33, sy * 0.18, 0.92), 0.013, '#cfd6de', sides=6)
            lathe([(0, -0.018), (0.045, -0.018), (0.045, 0.018), (0, 0.018)], sx * 0.33, sy * 0.18, 0.045, '#17191c', sides=10, axis='y')
    box(-0.15, 0, 0.83, 0.26, 0.2, 0.09, '#23272d', 'gloss', 0.01)
    lathe([(0.02, 0.24), (0.02, 0.2), (0.04, 0.17), (0.04, 0), (0, 0)], 0.15, 0.05, 0.83, '#e9edf2', 'gloss', 12)
    lathe([(0, 0.03), (0.13, 0.03), (0.14, 0), (0, 0)], 0.1, 0, 0.34, '#8d949c', 'metal', 18)
    at = Turn()
    tube([(5.2 + 0.05 * k + (0.34 + 0.012 * k) * math.cos(k * 0.5), 6.9 + (0.34 + 0.01 * k) * math.sin(k * 0.5), 0.02 + 0.0015 * k) for k in range(46)], 0.016, '#e07a1c', 'gloss', 6)

    # overhead: steel, air duct, and the lamps. Six-sided cells over the car, long tubes over the rest
    for x in (-7.5, -2.5, 2.5, 7.5):
        box(x, 0, HIGH - 0.34, 0.16, 2 * Y, 0.05, '#3a4048')
        box(x, 0, HIGH - 0.06, 0.16, 2 * Y, 0.05, '#3a4048')
        box(x, 0, HIGH - 0.3, 0.03, 2 * Y, 0.26, '#3a4048')
    for y in (-6.4, 6.4):
        rod((-X, y, HIGH - 0.75), (X, y, HIGH - 0.75), 0.24, '#8d949c', 'metal', 16, caps=False)
        for x in (-7.2, -3.6, 0, 3.6, 7.2):
            lathe([(0.255, -0.03), (0.255, 0.03)], x, y, HIGH - 0.75, '#aab2ba', 'metal', 16, 'x')
    rod((-X, -3.4, HIGH - 0.5), (X, -3.4, HIGH - 0.5), 0.035, '#c4231c', 'gloss', 8, caps=False)
    size, z = 0.72, 3.95
    seen = set()
    for i in range(-2, 3):
        for j in range(-2, 3):
            cx, cy = i * size * 1.5, (j + (i % 2) * 0.5) * size * math.sqrt(3)
            if abs(cy) > 1.9:
                continue
            ring = [(round(cx + size * math.cos(a * math.pi / 3), 3), round(cy + size * math.sin(a * math.pi / 3), 3)) for a in range(6)]
            for p, q in zip(ring, ring[1:] + ring[:1]):
                key = tuple(sorted((p, q)))
                near = [k for k in seen if abs(k[0][0] - key[0][0]) + abs(k[0][1] - key[0][1]) + abs(k[1][0] - key[1][0]) + abs(k[1][1] - key[1][1]) < 0.02]
                if near:
                    continue
                seen.add(key)
                rod((*p, z), (*q, z), 0.024, '#eef4ff', 'glow', 6, caps=False, glow=18)
    for x in (-2.16, 0, 2.16):
        for y in (-1.25, 1.25):
            rod((x, y, z), (x, y, HIGH), 0.006, '#8d949c', sides=4, caps=False)
    for y in (-7.4, 7.4):
        for x in (-6.4, 0, 6.4):
            box(x, y, 4.2, 2.5, 0.2, 0.07, '#d8dde3', 'gloss')
            box(x, y, 4.17, 2.4, 0.12, 0.03, '#f3f6ff', 'glow', glow=18)
    for x in (-8.3, 8.3):
        box(x, 0, 4.2, 0.2, 2.5, 0.07, '#d8dde3', 'gloss')
        box(x, 0, 4.17, 0.12, 2.4, 0.03, '#f3f6ff', 'glow', glow=16)


# ---------------------------------------------------------------- where the large faces lie on the picture of light
def spread():
    """For each face None, or the place of its corners on the picture in points. A corner lies in the middle of a point, so that neighbours meet without a seam."""
    X, Y = HALF
    todo, places = [], [None] * len(faces)
    for i, (corners, _, _, kind, _, _) in enumerate(faces):
        u, w = unit(sub(corners[1], corners[0])), sub(corners[2], corners[0])
        n = unit(cross(u, w))
        v = cross(n, u)
        flat = [(sum(a * b for a, b in zip(sub(c, corners[0]), u)), sum(a * b for a, b in zip(sub(c, corners[0]), v))) for c in corners]
        area = abs(sum(flat[j - 1][0] * flat[j][1] - flat[j][0] * flat[j - 1][1] for j in range(len(flat)))) / 2
        if area < LARGE or kind == KINDS['glow']:
            continue
        mid = [sum(c[k] for c in corners) / len(corners) for k in range(3)]
        fine = 10 if mid[2] > HIGH - 0.8 else 40 if mid[2] < 0.02 and max(abs(mid[0]) - 6, abs(mid[1]) - 6) < 2 else 26 if max(abs(mid[0]) - X, abs(mid[1]) - Y) > -0.001 or mid[2] < 0.02 else 34  # points in a metre
        x0, y0 = min(p[0] for p in flat), min(p[1] for p in flat)
        a, b = [max(6 if area > 0.2 else 1, round((max(p[k] for p in flat) - o) * fine)) for k, o in ((0, x0), (1, y0))]
        sx, sy = a / max(1e-6, max(p[0] for p in flat) - x0), b / max(1e-6, max(p[1] for p in flat) - y0)
        flat = [((p[0] - x0) * sx, (p[1] - y0) * sy) for p in flat]
        if b > a:
            flat, a, b = [(q, p) for p, q in flat], b, a
        todo.append((b, a, i, flat))
    x = y = row = 0
    for b, a, i, flat in sorted(todo, reverse=True):
        if x + a + 3 > PICTURE[0]:
            x, y, row = 0, y + row, 0
        row = max(row, b + 3)
        if y + row > PICTURE[1]:
            raise SystemExit('the picture of light is too small')
        places[i] = [(x + 1.5 + p, y + 1.5 + q) for p, q in flat]
        x += a + 3
    print(len(todo), 'large faces, picture used to row', y + row)
    return places


# ---------------------------------------------------------------- Blender works out the light
def smooth(px):
    """Takes the grain out of a picture of light (height x width x 3): photographed by Cycles, whose own denoiser (OIDN) does it."""
    import bpy
    import numpy as np
    high, wide = px.shape[:2]
    scene = bpy.data.scenes.new('smooth')
    image = bpy.data.images.new('grain', wide, high, float_buffer=True)
    image.colorspace_settings.name = 'Non-Color'
    image.pixels.foreach_set(np.concatenate([px[::-1], np.ones((high, wide, 1), np.float32)], 2).ravel())
    mesh = bpy.data.meshes.new('sheet')
    k = high / wide
    mesh.from_pydata([(-0.5, -k / 2, 0), (0.5, -k / 2, 0), (0.5, k / 2, 0), (-0.5, k / 2, 0)], [], [(0, 1, 2, 3)])
    mesh.uv_layers.new().data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1])
    m = bpy.data.materials.new('sheet')
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    n.clear()
    out, shade, img = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeEmission'), n.new('ShaderNodeTexImage')
    img.image, img.interpolation = image, 'Closest'
    link(img.outputs[0], shade.inputs['Color'])
    link(shade.outputs[0], out.inputs['Surface'])
    mesh.materials.append(m)
    camera = bpy.data.cameras.new('above')
    camera.type, camera.ortho_scale = 'ORTHO', 1
    scene.camera = bpy.data.objects.new('above', camera)
    scene.camera.location.z = 1
    scene.collection.objects.link(scene.camera)
    scene.collection.objects.link(bpy.data.objects.new('sheet', mesh))
    r = scene.render
    r.engine, r.resolution_x, r.resolution_y, r.filepath = 'CYCLES', wide, high, os.path.join(tempfile.gettempdir(), 'shop-light.exr')
    r.image_settings.file_format, r.image_settings.color_depth = 'OPEN_EXR', '32'
    scene.view_settings.view_transform = 'Raw'
    cy = scene.cycles
    cy.samples, cy.pixel_filter_type, cy.use_denoising, cy.denoiser, cy.denoising_input_passes = 1, 'BOX', True, 'OPENIMAGEDENOISE', 'RGB'
    bpy.ops.render.render(write_still=True, scene=scene.name)
    done = bpy.data.images.load(r.filepath)
    done.colorspace_settings.name = 'Non-Color'
    out = np.empty(wide * high * 4, np.float32)
    done.pixels.foreach_get(out)
    os.remove(r.filepath)
    return out.reshape(high, wide, 4)[::-1, :, :3]


def bake(sheet_file, places, quick, blend):
    import bpy
    import numpy as np
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    verts, polys = [], []
    for corners, *_ in faces:
        polys.append(list(range(len(verts), len(verts) + len(corners))))
        verts += corners
    mesh = bpy.data.meshes.new('shop')
    mesh.from_pydata(verts, [], polys)
    mesh.normals_split_custom_set([n for f in faces for n in f[1]])
    ob = bpy.data.objects.new('shop', mesh)
    scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    colour = mesh.color_attributes.new('colour', 'FLOAT_COLOR', 'CORNER')
    mesh.color_attributes.new('lit', 'FLOAT_COLOR', 'CORNER')
    sign, light = mesh.uv_layers.new(name='sign'), mesh.uv_layers.new(name='light')
    k = 0
    for i, (corners, _, c, _, place, _) in enumerate(faces):
        for j in range(len(corners)):
            colour.data[k].color = (*c, 1 if place else 0)
            sign.data[k].uv = (place[j][0], 1 - place[j][1]) if place else (0, 0)
            light.data[k].uv = (places[i][j][0] / PICTURE[0], 1 - places[i][j][1] / PICTURE[1]) if places[i] else (-1, -1)
            k += 1
    # materials: one for all that is lit, and one for each strength of lamp, as only constant ones are aimed at when light is gathered
    image = bpy.data.images.load(sheet_file)

    def material(name, strength):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        n, link = m.node_tree.nodes, m.node_tree.links.new
        n.clear()
        out, shade, col, img, uv, mix = [n.new(t) for t in ('ShaderNodeOutputMaterial', 'ShaderNodeEmission' if strength else 'ShaderNodeBsdfDiffuse', 'ShaderNodeVertexColor', 'ShaderNodeTexImage', 'ShaderNodeUVMap', 'ShaderNodeMix')]
        col.layer_name, uv.uv_map, img.image, mix.data_type = 'colour', 'sign', image, 'RGBA'
        link(uv.outputs[0], img.inputs[0])
        link(col.outputs['Alpha'], mix.inputs['Factor'])
        link(col.outputs['Color'], mix.inputs[6])
        link(img.outputs['Color'], mix.inputs[7])
        link(mix.outputs[2], shade.inputs['Color'])
        if strength:
            shade.inputs['Strength'].default_value = strength
            m.cycles.emission_sampling = 'FRONT_BACK'
        link(shade.outputs[0], out.inputs['Surface'])
        mesh.materials.append(m)
        return n

    strengths = [0, *sorted({f[5] for f in faces if f[5]})]
    all_nodes = [material(f'light {g}' if g else 'all', g) for g in strengths]
    for i, f in enumerate(faces):
        mesh.polygons[i].material_index = strengths.index(f[5])
    mesh.uv_layers.active = mesh.uv_layers['light']
    mesh.color_attributes.active_color = mesh.color_attributes['lit']
    target = bpy.data.images.new('light', *PICTURE, float_buffer=True)
    for n in all_nodes:
        node = n.new('ShaderNodeTexImage')
        node.image = target
        n.active = node
    scene.render.engine = 'CYCLES'
    cy = scene.cycles
    cy.device, cy.use_light_tree, cy.max_bounces, cy.diffuse_bounces, cy.sample_clamp_indirect = 'CPU', True, 6, 5, 4
    scene.world = bpy.data.worlds.new('w')
    scene.world.color = (0, 0, 0)
    what = dict(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
    cy.samples = 24 if quick else 160
    bpy.ops.object.bake(**what, margin=2, use_clear=True)
    px = np.empty(PICTURE[0] * PICTURE[1] * 4, np.float32)
    target.pixels.foreach_get(px)
    cy.samples = 50 if quick else 260
    bpy.ops.object.bake(**what, target='VERTEX_COLORS')
    own = np.empty(len(mesh.loops) * 4, np.float32)
    mesh.color_attributes['lit'].data.foreach_get('color', own)
    if blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
    return smooth(px.reshape(PICTURE[1], PICTURE[0], 4)[::-1, :, :3]), own.reshape(-1, 4)[:, :3]


def main():
    import numpy as np
    quick, blend = '--quick' in sys.argv, next((a[8:] for a in sys.argv if a.startswith('--blend=')), None)
    sheet = signs()
    file = '/tmp/shop-signs.png'
    sheet.save(file)
    sheet.save(os.path.join(DATA, 'shop-signs.webp'), quality=80, method=6)
    if '--signs' in sys.argv:  # only other words on them: room and light stay
        return
    shop()
    places = spread()
    px, own = [v * OPEN for v in bake(file, places, quick, blend)]
    print('light: middle', float(np.median(px[px.sum(2) > 0])), 'nearly the most', float(np.percentile(px, 99)))
    stored = lambda v: np.clip(v / BRIGHT, 0, 1) ** (1 / 2.2) * 255 + 0.5
    Image.fromarray(stored(px).astype(np.uint8)).save(os.path.join(DATA, 'shop-light.webp'), quality=82, method=6)
    # corners of small faces that share place and direction share their light
    shared, k = {}, 0
    for i, (points, normals, *_) in enumerate(faces):
        for p, n in zip(points, normals):
            shared.setdefault((*[round(v * 1000) for v in p], *[round(v * 20) for v in n]), []).append(own[k])
            k += 1
    # corners that are alike in everything are kept once. 24 bytes: place in mm, direction and glow, colour and kind, light, place on the signs
    corners, index, known = [], [], {}
    for i, (points, normals, c, kind, sign, g) in enumerate(faces):
        ids = []
        for j, (p, n) in enumerate(zip(points, normals)):
            rgb = [round(255 * min(1, x) ** (1 / 2.2)) for x in c]
            if places[i]:
                lit = struct.pack('<2H', round(places[i][j][0] / PICTURE[0] * 65535), round(places[i][j][1] / PICTURE[1] * 65535))
            else:
                key = (*[round(v * 1000) for v in p], *[round(v * 20) for v in n])
                lit = struct.pack('<4B', *[int(v) // 3 * 3 for v in stored(np.mean(shared[key], axis=0))], 0) if kind != KINDS['glow'] else bytes(4)
            s = sign[j] if sign else (0, 0)
            row = struct.pack('<3hxx4b4B', round(p[0] * 1000), round(p[2] * 1000), round(-p[1] * 1000), round(127 * n[0]), round(127 * n[2]), round(-127 * n[1]), round(g * 6), *rgb, kind + (8 if sign else 0) + (0 if places[i] else 16)) + lit + struct.pack('<2H', round(s[0] * 65535), round(s[1] * 65535))
            if row not in known:
                known[row] = len(corners)
                corners.append(row)
            ids.append(known[row])
        for j in range(1, len(ids) - 1):
            index += [ids[0], ids[j], ids[j + 1]]
    wide = len(corners) > 65535
    with open(os.path.join(DATA, 'shop.bin'), 'wb') as out:
        out.write(b''.join(corners))
        out.write(struct.pack(f'<{len(index)}{"I" if wide else "H"}', *index))
    with open(os.path.join(DATA, 'shop.json'), 'w') as out:
        json.dump({'corners': len(corners), 'index': len(index), 'wide': wide, 'half': HALF, 'high': HIGH, 'bright': BRIGHT}, out)
        out.write('\n')
    print(len(corners), 'corners,', len(index) // 3, 'triangles;', *[f'{f} {os.path.getsize(os.path.join(DATA, f)) // 1000} KB' for f in ('shop.bin', 'shop-light.webp', 'shop-signs.webp')])


if __name__ == '__main__':
    main()
