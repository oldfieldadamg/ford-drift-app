"""Makes the spectators in Blender: six people in three levels of detail, one skeleton and its animations.

    pip install bpy                                          # Blender 5.3 without its window, 430 MB
    python3 tools/spectators.py [--blend=file.blend]         # writes app/data/spectators.json and .bin; --blend also saves them to open in Blender
    python3 tools/spectators.py --from=file.blend            # exports the people of a file that was changed by hand in Blender

In Blender a person looks along +X, their left is +Y, and lengths are metres. All shapes and movements are made here; nothing is taken from another game.
Meshes are named <person>.<0 near, 1 middle, 2 far>. Every point belongs to at most two bones. A material's name says what a face is (PARTS).
"""
import gzip
import json
import math
import os
import struct
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'app', 'data', 'spectators')
UNITS = 10.5  # game units in a metre
V = Vector

# What a face is made of: the first five take a colour that differs from person to person.
PARTS = ['skin', 'hair', 'top', 'legs', 'extra', 'shoes', 'dark', 'white']
SHOWN = [(.78, .57, .42), (.16, .1, .07), (.1, .3, .75), (.16, .19, .3), (.85, .12, .12), (.85, .85, .88), (.03, .03, .04), (.95, .95, .95)]
SKIN, HAIR, TOP, LEGS, EXTRA, SHOES, DARK, WHITE = range(8)

# The skeleton: name, parent, head and tail at rest.
def sided(name, parent, head, tail):
    return [(f'{name}.{s}', parent and (parent if parent in ('hips', 'spine') else f'{parent}.{s}'), V((head[0], k * head[1], head[2])), V((tail[0], k * tail[1], tail[2]))) for s, k in (('L', 1), ('R', -1))]

BONES = [('hips', None, V((0, 0, .93)), V((0, 0, 1.04))), ('spine', 'hips', V((0, 0, 1.04)), V((0, 0, 1.47))), ('head', 'spine', V((0, 0, 1.49)), V((0, 0, 1.76)))]
BONES += sided('arm', 'spine', (0, .19, 1.41), (-.01, .235, 1.135)) + sided('fore', 'arm', (-.01, .235, 1.135), (.03, .255, .88))
BONES += sided('thigh', 'hips', (0, .09, .92), (.012, .1, .49)) + sided('shin', 'thigh', (.012, .1, .49), (0, .1, .08)) + sided('foot', 'shin', (0, .1, .08), (.14, .1, .03))
BONES += [('phone', 'fore.R', V((.04, -.26, .82)), V((.04, -.26, .92))), ('flag', 'fore.R', V((.04, -.26, .82)), V((.04, -.26, .92)))]
NAMES = [b[0] for b in BONES]
REST = {name: (head, tail) for name, _, head, tail in BONES}


# ---------- shapes ----------
class Shape:
    """Points with their bones, and faces with what they are made of."""
    def __init__(self):
        self.points, self.bones, self.faces, self.made = [], [], [], []

    def point(self, at, bones):
        self.points.append(V(at))
        self.bones.append({bones: 1.0} if isinstance(bones, str) else bones)
        return len(self.points) - 1

    def face(self, corners, made):
        if len(set(corners)) > 2:
            self.faces.append(corners)
            self.made.append(made)

    def loft(self, rings, sides, made, turn=0.0, ends=(True, True)):
        """rings: (middle, x radius, y radius, bones[, axis]). made: a part, or a function of (ring, angle in degrees from straight ahead). An axis that points down means the rings go from the top to the bottom."""
        rows, down = [], len(rings[0]) > 4 and rings[0][4].z < 0
        for r in rings:
            at, rx, ry, bones = r[:4]
            q = V((0, 0, 1)).rotation_difference(V(r[4]).normalized() * (-1 if down else 1)) if len(r) > 4 else Quaternion()
            if max(rx, ry) < 1e-4:
                rows.append([self.point(at, bones)] * sides)
                continue
            around = [math.tau * (k + turn) / sides for k in range(sides)]
            rows.append([self.point(V(at) + q @ V((rx * math.cos(a), ry * math.sin(a), 0)), bones) for a in around])
        for i, (low, high) in enumerate(zip(rows, rows[1:])):
            for k in range(sides):
                n, angle = (k + 1) % sides, (math.degrees(math.tau * (k + .5 + turn) / sides) + 180) % 360 - 180
                corners = [low[k], low[n], high[n], high[k]][::-1 if down else 1]
                self.face([c for j, c in enumerate(corners) if c not in corners[:j]], made(i, angle) if callable(made) else made)
        part = made if not callable(made) else None
        if ends[0]:
            self.face(rows[0][::1 if down else -1], part if part is not None else made(0, 0))
        if ends[1]:
            self.face(rows[-1][::-1 if down else 1], part if part is not None else made(len(rings) - 2, 0))

    def box(self, at, size, bones, made):
        x, y, z = (s / 2 for s in size)
        p = [self.point(V(at) + V((sx * x, sy * y, sz * z)), bones) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            self.face([p[i] for i in f], made)


def mix(a, b, t=.5):
    return {a: 1 - t, b: t}


# wide: girth. chest, hip: shape of the body. sleeve and leg: where cloth ends, as a share of the limb.
PEOPLE = {
    'tee':      dict(wide=1.0, chest=1.0, hip=.95, sleeve=.45, leg=1, hair='short', tall=1.0),
    'cap':      dict(wide=1.04, chest=1.05, hip=.95, sleeve=.45, leg=1, hair='short', hat='cap', glasses=True, band=True, tall=1.03),
    'jacket':   dict(wide=.9, chest=.9, hip=1.04, sleeve=1, leg=1, hair='long', open=True, bust=True, tall=.95),
    'ponytail': dict(wide=.88, chest=.88, hip=1.04, sleeve=.2, leg=.42, hair='tail', bust=True, glasses=True, tall=.94),
    'big':      dict(wide=1.24, chest=1.08, hip=1.12, belly=1.22, sleeve=.5, leg=.5, hair='short', beard=True, hat='bucket', tall=1.01),
    'kid':      dict(wide=.92, chest=.84, hip=.92, sleeve=.5, leg=.5, hair='short', hat='cap', head=1.36, tall=.72),
}


def person(o, level):
    s, w = Shape(), o['wide']
    round_, limb, skull = ((10, 6, 10), (6, 4, 6), (4, 3, 4))[level]
    chest, hip, belly = .152 * o['chest'], .152 * o['hip'], o.get('belly', 1)
    # trunk: legs' cloth up to the belt, then the top, then the neck
    trunk = [((0, 0, .84), .1 * w, .148 * o['hip'] * w, 'hips', 0), ((0, 0, .93), .112 * w, hip * w, 'hips', 2), ((0, 0, 1.0), .108 * w * belly, hip * .97 * w, 'hips', 0),
             ((.005 * belly, 0, 1.1), .1 * w * belly ** 2, .132 * w * belly, mix('hips', 'spine', .6), 1), ((.02 if o.get('bust') else .008, 0, 1.27), (.125 if o.get('bust') else .112) * w, chest * w, 'spine', 0),
             ((-.005, 0, 1.4), .09 * w, .165 * w * o['chest'], 'spine', 1), ((-.01, 0, 1.465), .058, .075 * w, 'spine', 0), ((0, 0, 1.49), .05, .052, mix('spine', 'head'), 1), ((.01, 0, 1.56), .047, .05, 'head', 0)]
    trunk = [r for r in trunk if r[4] < (3, 2, 1)[level]] if level else trunk
    def cloth(i, angle):
        low, high = trunk[i][0][2], trunk[i + 1][0][2]
        if high > 1.48: return SKIN
        if high <= 1.0: return LEGS
        if o.get('open') and abs(angle) < 30 and level < 2: return EXTRA
        if o.get('band') and low >= 1.09 and high <= 1.28 and level < 2: return EXTRA
        return TOP
    s.loft([r[:4] for r in trunk], round_, cloth, turn=.5)

    for side, k in (('L', 1), ('R', -1)):
        arm, fore, thigh, shin, sole = (f'{b}.{side}' for b in ('arm', 'fore', 'thigh', 'shin', 'foot'))
        def along(bone, t):
            return REST[bone][0].lerp(REST[bone][1], t)
        # arm
        g = .5 + .5 * w
        cut, down = o['sleeve'], REST[arm][1] - REST[arm][0]
        low = REST[fore][1] - REST[fore][0]
        rings = [(V((-.005, k * .135 * w, 1.425)), .055 * g, .055 * g, 'spine', down, 0), (along(arm, .08) + V((0, k * .008, 0)), .056 * g, .056 * g, mix('spine', arm, .7), down, 1)]
        if cut < 1 and level < 2:
            rings += [(along(arm, cut), .053 * g, .053 * g, arm, down, 0), (along(arm, cut + .02), .042 * g, .042 * g, arm, down, 1)]
        rings += [(along(arm, 1), .04 * g, .04 * g, mix(arm, fore), down + low, 0), (along(fore, .3), .04 * g, .04 * g, fore, low, 2), (along(fore, .95), .028, .03, fore, low, 0)]
        rings = [r for r in rings if r[5] < (3, 2, 1)[level]]
        bare = next((i for i, r in enumerate(rings) if r[0].z < along(arm, min(cut, .99) + .01).z), 99) if cut < 1 and level < 2 else 2
        s.loft([r[:5] for r in rings], limb, lambda i, a: TOP if i < bare - 1 or cut >= 1 else SKIN, ends=(False, False))
        hand = along(fore, .95)
        if level < 2:
            s.loft([(hand, .026, .024, fore, low), *([(hand + V((.012, 0, -.055)), .042, .02, fore, low)] if level == 0 else []), (hand + V((.018, 0, -.15)), .024, .012, fore, low)], (5, 3)[level], SKIN, turn=.5)
        # leg
        down, low = REST[thigh][1] - REST[thigh][0], REST[shin][1] - REST[shin][0]
        g, cut = .45 + .55 * w * (o['hip'] ** .5), o['leg']
        rings = [(along(thigh, .02), .082 * g, .072 * g, mix('hips', thigh, .55), down, 0), (along(thigh, .4), .078 * g, .076 * g, thigh, down, 2)]
        if cut < 1 and level < 2:
            rings += [(along(thigh, 2 * cut - .1), .078 * g, .077 * g, thigh, down, 0), (along(thigh, 2 * cut - .08), .057 * g, .057 * g, thigh, down, 1)] if 2 * cut < 1.05 else []
        rings += [(along(shin, 0), .057 * g, .056 * g, mix(thigh, shin), down + low, 0), (along(shin, .3) + V((-.012, 0, 0)), .056 * g, .052 * g, shin, low, 2), (along(shin, .93), .043 * (g if cut >= 1 else .8), .042 * (g if cut >= 1 else .8), shin, low, 0)]
        rings = [r for r in rings if r[5] < (3, 2, 1)[level]]
        bare = next((i for i, r in enumerate(rings) if r[0].z < along(thigh, 2 * cut - .09).z), 99) if cut < 1 and level < 2 else 2
        s.loft([r[:5] for r in rings], limb, lambda i, a: LEGS if i < bare - 1 or cut >= 1 else SKIN, ends=(False, False))
        foot = k * .1
        if level == 0:
            s.loft([((.04, foot, 0), .135, .047, sole), ((.04, foot, .035), .135, .05, sole), ((.005, foot, .1), .06, .044, sole)], 7, SHOES)
        elif level == 1:
            s.loft([((.04, foot, 0), .135, .05, sole), ((.01, foot, .1), .06, .044, sole)], 4, SHOES, ends=(False, True))

    # head, from the chin up
    big, neck = o.get('head', 1.12), V((0, 0, 1.5))
    H = lambda x, y, z: neck + (V((x, y, z)) - neck) * big - V((0, 0, .045))
    skull_rings = [((.022, 0, 1.515), .04, .035, 0), ((.02, 0, 1.55), .078, .058, 1), ((.008, 0, 1.6), .092, .072, 2), ((0, 0, 1.655), .096, .077, 0), ((-.004, 0, 1.71), .086, .07, 1), ((-.008, 0, 1.745), .056, .047, 0), ((-.01, 0, 1.762), 0, 0, 0)]
    kept = [r for r in skull_rings if r[3] < (3, 2, 1)[level]]
    hatted = o.get('hat')
    def face(i, angle):
        low, high, back = kept[i][0][2], kept[i + 1][0][2], abs(angle) > 75
        if o.get('beard') and high < 1.61 and not back: return HAIR
        if low >= 1.7: return HAIR
        if level == 2: return HAIR if back else SKIN
        if back and (low >= 1.59 or o['hair'] != 'short'): return HAIR
        return SKIN
    s.loft([(H(*c), rx * big, ry * big, 'head') for c, rx, ry, _ in kept], skull, face, turn=.5)
    if level < 2:  # hair stands a little off the head
        top = [((-.018, 0, 1.635), .1, .087), ((-.012, 0, 1.70), .104, .085), ((-.012, 0, 1.76), .07, .058), ((-.012, 0, 1.78), 0, 0)]
        if not hatted:
            n = len(s.faces)
            s.loft([(H(*c), rx * big, ry * big, 'head') for c, rx, ry in top], skull, HAIR, turn=.5, ends=(False, False))
            keep = [i for i in range(len(s.faces)) if i < n or not (max(s.points[p].z for p in s.faces[i]) < H(0, 0, 1.705).z and sum(s.points[p].x for p in s.faces[i]) / len(s.faces[i]) > .03)]
            s.faces, s.made = [s.faces[i] for i in keep], [s.made[i] for i in keep]  # the forehead is free
        if o['hair'] == 'long':
            s.loft([(H(-.05, 0, 1.72), .055 * big, .078 * big, 'head'), (H(-.066, 0, 1.6), .05 * big, .09 * big, 'head'), (H(-.085, 0, 1.47), .036 * big, .088 * big, mix('head', 'spine')), (H(-.1, 0, 1.36), .016 * big, .06 * big, 'spine')], limb + 1, HAIR)
        if o['hair'] == 'tail':
            s.loft([(H(-.09, 0, 1.70), .02 * big, .02 * big, 'head'), (H(-.135, 0, 1.67), .034 * big, .034 * big, 'head'), (H(-.14, 0, 1.57), .03 * big, .036 * big, 'head'), (H(-.125, 0, 1.46), .006 * big, .01 * big, 'head')], limb, HAIR)
    elif o['hair'] in ('long', 'tail'):
        s.loft([(H(-.07, 0, 1.7), .04 * big, .07 * big, 'head'), (H(-.1, 0, 1.42), .02 * big, .06 * big, mix('head', 'spine'))], 3, HAIR, ends=(False, False))
    if hatted == 'cap':
        s.loft([(H(0, 0, 1.68), .106 * big, .088 * big, 'head'), *([(H(-.004, 0, 1.735), .094 * big, .078 * big, 'head')] if level < 2 else []), (H(-.008, 0, 1.785), .03 * big, .03 * big, 'head')], skull, EXTRA, turn=.5, ends=(False, True))
        if level < 2:
            s.loft([(H(.12, 0, 1.678), .085 * big, .07 * big, 'head'), (H(.115, 0, 1.692), .08 * big, .068 * big, 'head')], limb + 1, EXTRA)
    if hatted == 'bucket':
        s.loft([(H(0, 0, 1.665), .15 * big, .135 * big, 'head'), (H(0, 0, 1.7), .104 * big, .09 * big, 'head'), (H(-.004, 0, 1.79), .078 * big, .068 * big, 'head')], skull, EXTRA, turn=.5, ends=(False, True))
    if level == 0:
        s.loft([(H(.092, 0, 1.655), .008, .007, 'head'), (H(.106, 0, 1.612), .014, .015, 'head'), (H(.092, 0, 1.6), .008, .01, 'head')], 4, SKIN)  # nose
        if o.get('glasses'):
            s.box(H(.088, 0, 1.655), (.02, .125, .032), 'head', DARK)
        else:
            for k in (1, -1):
                s.box(H(.086, k * .032, 1.654), (.014, .02, .014), 'head', DARK)
        for k in (1, -1):
            s.box(H(-.002, k * .08, 1.635), (.03, .014, .045), 'head', SKIN)  # ears
    if level < 2:
        # In the right hand, and without size while it is not used. The phone lies across, its screen towards the face.
        s.box(REST['phone'][0] + V((.02, .05, .02)), (.012, .16, .08), 'phone', DARK)
        at = REST['flag'][0]
        s.loft([(at + V((0, 0, -.12)), .008, .008, 'flag'), (at + V((0, 0, .72)), .008, .008, 'flag')], 3, WHITE, ends=(False, False))
        for n in range(3 if level == 0 else 1):
            step = .52 / (3 if level == 0 else 1)
            a, b = -.01 - n * step, -.01 - (n + 1) * step
            bend = lambda y: .05 * math.sin((y + .01) * 11)
            s.face([s.point(at + V((bend(y), y, z)), 'flag') for y, z in ((a, .36), (b, .36), (b, .7), (a, .7))], EXTRA if n % 2 == 0 else WHITE)
    return s


# ---------- movements ----------
def two(root, target, l1, l2, pole):
    """Directions of the two bones of a limb whose end reaches for the target; the joint between bends towards the pole."""
    d = target - root
    n = max(abs(l1 - l2) + .01, min(l1 + l2 - .002, d.length))
    d = d.normalized()
    side = (V(pole) - d * V(pole).dot(d)).normalized()
    c = (l1 * l1 + n * n - l2 * l2) / (2 * l1 * n)
    mid = root + d * (l1 * c) + side * (l1 * math.sqrt(max(0, 1 - c * c)))
    end = root + d * n
    return mid, end


def pose(rig, frame, *, hips=(0, 0, 0), lean=0, side=0, twist=0, head=(0, 0), left=(.05, .27, .9), right=(.05, -.27, .9), feet=((0, .1), (0, -.1)), lift=0, poles=((-.5, .5, -.6), (-.5, -.5, -.6)), legs=((1, .12, 0), (1, -.12, 0)), phone=False, flag=None):
    """One key of a movement. Lengths in metres, angles in degrees. hips: moved by. left, right: the wrists, seen from the chest. head: (turned to the left, bowed). flag: the way its pole points."""
    rad, world = math.radians, {}
    rest = {name: Matrix.LocRotScale(rig.data.bones[name].head_local, rig.data.bones[name].matrix_local.to_quaternion(), None) for name in NAMES}
    def put(name, at, turn, size=1):
        world[name] = Matrix.LocRotScale(at, turn @ rest[name].to_quaternion(), V((size,) * 3))
    def aim(name, a, b):
        put(name, a, (REST[name][1] - REST[name][0]).rotation_difference(b - a))
    move = V(hips) + V((0, 0, lift))
    root = REST['hips'][0] + move
    tilt = Matrix.Rotation(rad(lean) * .35, 3, 'Y').to_quaternion()
    put('hips', root, tilt)
    turn = (Matrix.Rotation(rad(twist), 3, 'Z') @ Matrix.Rotation(rad(lean), 3, 'Y') @ Matrix.Rotation(rad(side), 3, 'X')).to_quaternion()
    pivot = root + tilt @ (REST['spine'][0] - REST['hips'][0])
    chest = lambda p: pivot + turn @ (V(p) - REST['spine'][0])
    put('spine', pivot, turn)
    put('head', chest(REST['head'][0]), turn @ (Matrix.Rotation(rad(head[0]), 3, 'Z') @ Matrix.Rotation(rad(head[1]), 3, 'Y')).to_quaternion())
    for s, target, pole, foot, knee in (('L', left, poles[0], feet[0], legs[0]), ('R', right, poles[1], feet[1], legs[1])):
        a = chest(REST[f'arm.{s}'][0])
        size = lambda b: (REST[b][1] - REST[b][0]).length
        mid, end = two(a, chest(target), size(f'arm.{s}'), size(f'fore.{s}'), turn @ V(pole))
        aim(f'arm.{s}', a, mid)
        aim(f'fore.{s}', mid, end)
        if s == 'R':
            hand = end + (end - mid).normalized() * .07
        a = root + tilt @ (REST[f'thigh.{s}'][0] - REST['hips'][0])
        mid, end = two(a, V((foot[0], foot[1], .08 + (foot[2] if len(foot) > 2 else 0) + lift)), size(f'thigh.{s}'), size(f'shin.{s}'), knee)
        aim(f'thigh.{s}', a, mid)
        aim(f'shin.{s}', mid, end)
        put(f'foot.{s}', end, Matrix.Rotation(lift * 3, 3, 'Y').to_quaternion())  # flat on the ground, toes down in a jump
    put('phone', hand, Quaternion(), 1 if phone else 1e-3)
    put('flag', hand, V((0, 0, 1)).rotation_difference(V(flag or (0, 0, 1)).normalized()), 1 if flag else 1e-3)
    for name, parent, _, _ in BONES:
        b = rig.pose.bones[name]
        b.matrix_basis = (world[parent] @ rest[parent].inverted() @ rest[name] if parent else rest[name]).inverted() @ world[name]
        for path in ('location', 'rotation_quaternion', 'scale'):
            b.keyframe_insert(path, frame=frame)


SEAT = dict(hips=(-.1, 0, -.42), feet=((.3, .12), (.3, -.12)), legs=((1, .1, .6), (1, -.1, .6)))
ON_KNEES = dict(left=(.3, .17, 1.12), right=(.3, -.17, 1.12))
wave = lambda t, n=1, by=0: math.sin(math.tau * (n * t + by))
HOLD = dict(left=(.33, .1, 1.44), right=(.33, -.1, 1.44), poles=((0, .6, -1), (0, -.6, -1)), phone=True)

# name: (seconds, pictures a second, keys, the key at share t of the loop)
CLIPS = {
    'stand': (6, 6, 12, lambda t: dict(hips=(0, .025 * wave(t), -.012), side=2 * wave(t), lean=1.5 + wave(t, 2), head=(14 * wave(t, 1, .2), 3 * wave(t, 2)), left=(.05 + .02 * wave(t), .26, .91), right=(.04, -.26, .91 + .015 * wave(t, 2)))),
    'folded': (6, 6, 12, lambda t: dict(hips=(0, -.03 * wave(t), -.012), side=-2 * wave(t), lean=-1 + wave(t, 2), head=(12 * wave(t, 1, .4), 3 + 3 * wave(t, 2)), left=(.19, -.06, 1.24), right=(.215, .05, 1.2), poles=((0, 1, -.5), (0, -1, -.5)))),
    'clap': (1.6, 15, 16, lambda t: dict(hips=(0, .015 * wave(t), -.02 - .012 * wave(t, 4)), lean=5, side=1.5 * wave(t), head=(8 * wave(t), 2), left=(.27, .095 + .075 * wave(t, 4), 1.27), right=(.27, -.095 - .075 * wave(t, 4), 1.27), poles=((-.2, .8, -1), (-.2, -.8, -1)))),
    'cheer': (1.4, 15, 14, lambda t: dict(lift=max(0, .17 * wave(t, 2)), hips=(-.02, 0, -.02 - max(0, -.13 * wave(t, 2))), lean=-3 + 5 * max(0, -wave(t, 2)), side=4 * wave(t), head=(10 * wave(t), -10), left=(.1 + .06 * wave(t, 2), .27, 1.8 + .1 * wave(t, 2)), right=(.1 - .05 * wave(t, 2), -.27, 1.8 + .1 * wave(t, 2, .1)), poles=((.2, 1, 0), (.2, -1, 0)))),
    'wave': (1.6, 12, 12, lambda t: dict(hips=(0, -.02 + .015 * wave(t), -.012), lean=1, side=-4 + 3 * wave(t, 2), head=(6, -3), left=(.06, .27, .92), right=(.14, -.3 - .17 * wave(t, 2), 1.84), poles=((-.5, .5, -.6), (.1, -1, 0)))),
    'film': (5, 6, 10, lambda t: dict(hips=(0, .012 * wave(t), -.015), lean=-1, twist=5 * wave(t), head=(0, 3), **HOLD)),
    'flag': (2, 12, 16, lambda t: dict(hips=(0, -.03 * wave(t), -.02 - .012 * wave(t, 2)), lean=2, side=-5 * wave(t), twist=8 * wave(t), head=(8 * wave(t), -5), left=(.1, .27, 1.05), right=(.2 + .05 * wave(t, 2), -.24 + .24 * wave(t), 1.88 - .04 * wave(t, 2)), poles=((-.5, .5, -.6), (.2, -1, -.2)), flag=(.15 + .25 * wave(t, 2), .85 * wave(t, 1, -.06), 1))),
    'sit': (7, 5, 14, lambda t: dict(**SEAT, **ON_KNEES, lean=9 + 1.5 * wave(t, 2), side=1.5 * wave(t), head=(16 * wave(t, 1, .1), -5 + 3 * wave(t, 2)))),
    'sitclap': (1.6, 15, 16, lambda t: dict(**SEAT, lean=4, side=1.5 * wave(t), head=(7 * wave(t), -3), left=(.28, .095 + .075 * wave(t, 4), 1.27), right=(.28, -.095 - .075 * wave(t, 4), 1.27), poles=((-.2, .8, -1), (-.2, -.8, -1)))),
    'sitfilm': (5, 6, 10, lambda t: dict(**SEAT, lean=1, twist=5 * wave(t), head=(0, 2), **HOLD)),
    'sittalk': (6, 8, 24, lambda t: dict(**SEAT, lean=6 + 2 * wave(t), twist=10, side=2 * wave(t, 2), head=(38 + 6 * wave(t, 2), 4 * wave(t, 4)), left=(.3, .17, 1.12), right=(.3 + .04 * wave(t, 3), -.12 + .08 * wave(t, 2), 1.2 + .07 * wave(t, 3)))),
}
RATE = 30


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = RATE
    kinds = []
    for name, c in zip(PARTS, SHOWN):
        m = bpy.data.materials.new(name)
        m.diffuse_color = (*c, 1)
        kinds.append(m)
        m.use_fake_user = True
    bones = bpy.data.armatures.new('skeleton')
    rigs = [bpy.data.objects.new('skeleton' if not n else f'skeleton {n}', bones) for n in range(len(PEOPLE))]  # one per person, side by side, all with the same movement
    rig = rigs[0]
    for one in rigs:
        scene.collection.objects.link(one)
        one.location.y = rigs.index(one)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for name, parent, head, tail in BONES:
        b = bones.edit_bones.new(name)
        b.head, b.tail = head, tail
        if parent:
            b.parent = bones.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    for level in range(3):
        for n, (name, o) in enumerate(PEOPLE.items()):
            s = person(o, level)
            mesh = bpy.data.meshes.new(f'{name}.{level}')
            mesh.from_pydata(s.points, [], s.faces)
            for m in kinds:
                mesh.materials.append(m)
            for f, made in zip(mesh.polygons, s.made):
                f.material_index, f.use_smooth = made, True
            ob = bpy.data.objects.new(mesh.name, mesh)
            ob['tall'] = o['tall']
            scene.collection.objects.link(ob)
            groups = {b: ob.vertex_groups.new(name=b) for b in NAMES}
            for i, w in enumerate(s.bones):
                for b, v in w.items():
                    groups[b].add([i], v, 'REPLACE')
            ob.parent = rigs[n]
            ob.modifiers.new('skeleton', 'ARMATURE').object = rigs[n]
            ob.hide_viewport = ob.hide_render = level > 0  # the simple ones are there, but hidden
    rig.animation_data_create()
    for name, (seconds, rate, keys, f) in CLIPS.items():
        act = bpy.data.actions.new(name)
        act.use_fake_user = True
        rig.animation_data.action = act
        act['rate'] = rate
        act['seconds'] = seconds
        for b in rig.pose.bones:
            b.rotation_mode = 'QUATERNION'
        for k in range(keys + 1):
            pose(rig, k / keys * seconds * RATE, **f(k / keys % 1))
    return rig


# ---------- export ----------
def export(rig):
    scene, turn = bpy.context.scene, lambda v: (v.x, v.z, -v.y)  # Blender to the game: up is Y
    out, places = bytearray(), {}
    meshes = sorted((o for o in bpy.data.objects if o.type == 'MESH' and '.' in o.name), key=lambda o: o.name)
    people = {}
    for ob in meshes:
        name, level = ob.name.rsplit('.', 1)
        mesh = ob.data
        mesh.calc_loop_triangles()
        order, index, points = {}, [], []
        for t in mesh.loop_triangles:
            made = PARTS.index(mesh.materials[t.material_index].name)
            for c in t.vertices:
                if (c, made) not in order:
                    order[c, made] = len(points)
                    v = mesh.vertices[c]
                    w = sorted(((g.weight, NAMES.index(ob.vertex_groups[g.group].name)) for g in v.groups if g.weight > 0), reverse=True)[:2]
                    w += [(0, w[0][1])] * (2 - len(w))
                    p, n = turn(v.co), turn(v.normal)
                    points.append(struct.pack('<3hBB3bbBBBB', *(round(x * 10000) for x in p), w[0][1], w[1][1], *(round(x * 127) for x in n), 0, round(255 * w[0][0] / (w[0][0] + w[1][0])), made, 0, 0))
                index.append(order[c, made])
        people.setdefault(name, {'tall': ob['tall'], 'levels': [None] * 3})['levels'][int(level)] = [len(points), len(index)]
        places[name, int(level)] = b''.join(points) + struct.pack(f'<{len(index)}H', *index)
        print(f'{ob.name}: {len(points)} points, {len(index) // 3} triangles')
    for name, p in people.items():
        for level in range(3):
            data = places[name, level]
            p['levels'][level].append(len(out))
            out += data + b'\0' * (-len(data) % 4)
    clips, first, frames = {}, 0, []
    rest = {b.name: b.matrix_local.to_quaternion() for b in rig.data.bones}
    for name in CLIPS if set(CLIPS) <= set(bpy.data.actions.keys()) else bpy.data.actions.keys():
        act = bpy.data.actions[name]
        rig.animation_data.action = act
        if not rig.animation_data.action_slot:
            rig.animation_data.action_slot = act.slots[0]
        count, last = round(act['rate'] * act['seconds']), {}
        for i in range(count):
            at = i / count * act['seconds'] * RATE
            scene.frame_set(int(at), subframe=at % 1)
            for b in NAMES:
                m = rig.pose.bones[b].matrix
                size = m.to_scale().x
                size = 1 if size > .5 else 0
                q = m.to_quaternion() @ rest[b].inverted() if size else Quaternion()
                if q.dot(last.get(b, Quaternion())) < 0:
                    q.negate()
                last[b] = q
                x, y, z = turn(q)
                frames += [round(v * 32767) for v in (x, y, z, q.w)] + [round(v * 10000) for v in turn(m.translation)] + [size * 10000]
        clips[name] = [first, count, act['rate']]
        first += count
    motion = len(out)
    out += struct.pack(f'<{len(frames)}h', *frames)
    joints = [[round(v, 4) for v in turn(rig.data.bones[b].head_local)] for b in NAMES]
    with open(OUT + '.json', 'w') as f:
        json.dump({'units': UNITS, 'parts': PARTS, 'bones': NAMES, 'joints': joints, 'clips': clips, 'frames': first, 'motion': motion, 'people': people}, f, indent=1)
        f.write('\n')
    with gzip.open(OUT + '.bin', 'wb', 9, mtime=0) as f:  # 135 KB less in the start download
        f.write(out)
    print(f'{len(out):,} bytes, {first} pictures of movement')


options = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--'))
if 'from' in options:
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(options['from']))
    skeleton = bpy.data.objects['skeleton']
else:
    skeleton = build()
export(skeleton)
if 'blend' in options:
    for one in (o for o in bpy.data.objects if o.type == 'ARMATURE'):
        one.animation_data_create()
        one.animation_data.action = bpy.data.actions['cheer']
        one.animation_data.action_slot = bpy.data.actions['cheer'].slots[0]
        for b in one.pose.bones:
            b.rotation_mode = 'QUATERNION'
    bpy.context.scene.frame_end = 42
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(options['blend']), compress=True)
