"""The squirrel: one shape for everything it does. It comes from a found model that only sits (docs/wildlife.md); here its tail is cut free from its back, it gets a skeleton, and its movements are worked out. Used by make.py.

Centimetres, x forward, y up, z to its right. How it runs: the half-bound of squirrels, in which the hind feet push off together and the front feet land one after the other
(Hildebrand 1977, "Analysis of asymmetrical gaits"). The numbers of each movement are our own, set by eye against films. Needs Blender's module: pip install bpy."""
import numpy as np
from PIL import Image, ImageFilter

SIDES = {'L': -1, 'R': 1}
K, LOW = 16.5, -.788  # the file's units to cm, and where its ground is
# bone: (parent, where its joint is in the file's units, sitting)
JOINTS = {'hips': (None, (-.20, -.42, 0)), 'spine': ('hips', (-.12, -.16, 0)), 'chest': ('spine', (.10, .0, 0)), 'neck': ('chest', (.36, .07, 0)), 'head': ('neck', (.53, .10, 0)),
          'tail1': ('hips', (-.30, -.60, 0)), 'tail2': ('tail1', (-.52, -.44, 0)), 'tail3': ('tail2', (-.66, -.15, 0)), 'tail4': ('tail3', (-.70, .16, 0)), 'tail5': ('tail4', (-.58, .42, 0)), 'tail6': ('tail5', (-.32, .53, 0))}
ENDS = {'head': (.92, -.04, 0), 'tail6': (.12, .56, 0)}
for s, z in SIDES.items():
    JOINTS.update({f'arm{s}': ('chest', (.30, -.10, .20 * z)), f'fore{s}': (f'arm{s}', (.37, -.32, .20 * z)), f'hand{s}': (f'fore{s}', (.65, -.27, .13 * z)),
                   f'thigh{s}': ('hips', (-.10, -.36, .20 * z)), f'shin{s}': (f'thigh{s}', (.21, -.42, .28 * z)), f'foot{s}': (f'shin{s}', (-.08, -.735, .24 * z))})
    ENDS.update({f'hand{s}': (.86, -.31, .07 * z), f'foot{s}': (.36, -.77, .32 * z)})
BONES = {b: (p, (x * K, (y - LOW) * K, z * K)) for b, (p, (x, y, z)) in JOINTS.items()}
NAMES = list(BONES)
# Between tail and back, seen from the side: here the two have grown together in the file
GAP = np.array([(-.10, .27), (-.17, .20), (-.25, .105), (-.325, .01), (-.375, -.09), (-.402, -.2), (-.395, -.3), (-.372, -.38)])


# ---------------------------------------------------------------- its shape
def along(points, n):
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))]
    at = np.linspace(0, t[-1], n)
    return np.column_stack([np.interp(at, t, points[:, 0]), np.interp(at, t, points[:, 1])])


def cut(v, uv, f):
    """The tail freed from the back with a thin curved blade. Returns points, triangles, the place in the picture of each corner (-1 on the cut) and how much each bone moves each point."""
    import bpy, bmesh  # in this order
    to = lambda p: (p[0], -p[2], p[1])  # Blender's axes
    bpy.ops.wm.read_factory_settings(use_empty=True)
    here = bpy.context.scene.collection

    def add(name, points, faces, places):
        m = bpy.data.meshes.new(name)
        m.from_pydata([to(p) for p in points], [], faces)
        m.uv_layers.new(name='uv').data.foreach_set('uv', np.broadcast_to(places, (len(m.loops), 2)).astype('f').ravel())
        b = bmesh.new(); b.from_mesh(m); bmesh.ops.triangulate(b, faces=b.faces); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free()
        o = bpy.data.objects.new(name, m); here.objects.link(o)
        return o

    _, first, back = np.unique(np.round(v, 5), axis=0, return_index=True, return_inverse=True)
    whole = add('squirrel', v[first], back.ravel()[f].tolist(), uv[f].reshape(-1, 2))
    p = along(GAP, 28)
    d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True)
    side = np.column_stack([-d[:, 1], d[:, 0]]) * np.r_[np.full(27, .012), .004][:, None]
    ring = np.vstack([p + side, (p - side)[::-1]]); n = len(ring); deep = np.linspace(-.6, .6, 25)
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(24) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(24 * n, 25 * n))]
    blade = add('blade', [(x, y, z) for z in deep for x, y in ring], faces, (-1, -1))
    how = whole.modifiers.new('cut', 'BOOLEAN'); how.operation, how.object, how.solver = 'DIFFERENCE', blade, 'EXACT'
    m = bpy.data.meshes.new_from_object(whole.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.triangulate(b, faces=b.faces); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5)
    todo, parts = set(b.verts), []
    while todo:  # crumbs of the cut are left out
        part = [todo.pop()]
        for x in part:
            for e in x.link_edges:
                y = e.other_vert(x)
                if y in todo:
                    todo.remove(y); part.append(y)
        parts.append(part)
    parts.sort(key=len)
    bmesh.ops.delete(b, geom=[x for q in parts[:-1] for x in q], context='VERTS')
    b.to_mesh(m); b.free()
    o = bpy.data.objects.new('cut', m); here.objects.link(o)

    # The skeleton, and Blender's "bone heat": how much each bone moves each point
    rig = bpy.data.armatures.new('rig'); r = bpy.data.objects.new('rig', rig); here.objects.link(r)
    bpy.context.view_layer.objects.active = r; bpy.ops.object.mode_set(mode='EDIT')
    chain = dict(zip(['hips', 'spine', 'chest', 'neck'], ['spine', 'chest', 'neck', 'head']))
    for name, (_, at) in JOINTS.items():
        e = rig.edit_bones.new(name); kid = chain.get(name) or next((k for k, (up, _) in JOINTS.items() if up == name), None)
        e.head, e.tail = to(at), to(JOINTS[kid][1] if kid else ENDS[name])
    bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(True); r.select_set(True)
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    weights = np.zeros((len(m.vertices), len(NAMES))); bone = {g.index: NAMES.index(g.name) for g in o.vertex_groups}
    for i, x in enumerate(m.vertices):
        for g in x.groups:
            weights[i, bone[g.group]] = g.weight
    assert weights.sum(1).min() > 0, 'Blender found no weights: move the end of the blade (GAP) a little'
    at = np.empty(len(m.vertices) * 3, 'f'); m.vertices.foreach_get('co', at); at = at.reshape(-1, 3)
    corner = np.empty(len(m.loops), 'i'); m.loops.foreach_get('vertex_index', corner)
    place = np.empty(len(m.loops) * 2, 'f'); m.uv_layers['uv'].data.foreach_get('uv', place)
    v, f, uv, w = np.column_stack([at[:, 0], at[:, 2], -at[:, 1]]).astype(float), corner.reshape(-1, 3), place.reshape(-1, 3, 2).astype(float), weights / weights.sum(1, keepdims=True)
    # The two sides of the cut are flat: they are rounded, as tail and back are
    line = along(GAP, 60); d = np.gradient(line, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); out = np.column_stack([-d[:, 1], d[:, 0]])  # out: from the back to the tail or the other way round
    flat = np.ones(len(v), bool); flat[f[uv[:, :, 0] > -.5]] = False
    edge = np.zeros(len(v), bool); edge[f[(uv[:, :, 0] < -.5).any(1)]] = True; edge &= ~flat
    tail = w[:, [NAMES.index(b) for b in NAMES if b.startswith('tail')]].sum(1) > .5
    if np.dot(out[30], v[tail][:, :2].mean(0) - v[~tail][:, :2].mean(0)) < 0:
        out = -out
    k = ((v[:, None, :2] - line) ** 2).sum(-1).argmin(1)
    for part, high in ((tail, -.085), (~tail, .03)):
        for i in np.flatnonzero(flat & part):
            rim = v[edge & part]; far = np.linalg.norm(rim - v[i], axis=1).min()
            v[i, :2] += out[k[i]] * high * smooth(0, .16, far) * smooth(0, 14, 59 - k[i])
    return v, f, uv, w


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def paint(picture, v, f, uv, w):
    """The file's picture, with fur where the shadow between back and tail was painted, and a strip below it for the two sides of the cut. Returns the picture and the corners' places in it."""
    S = picture.size[0]; low = S // 8
    old = np.asarray(picture.convert('RGB')).astype(float) / 255
    soft = np.asarray(picture.convert('RGB').filter(ImageFilter.GaussianBlur(S / 90))).astype(float) / 255
    tail = w[:, [NAMES.index(b) for b in NAMES if b.startswith('tail')]].sum(1)
    edge = along(GAP, 60)
    new, is_cut = old.copy(), (uv[:, :, 0] < -.5).any(1)
    much = np.zeros((S, S))
    for t, q in zip(f[~is_cut], uv[~is_cut] * S):  # where on the animal is each spot of the picture?
        if tail[t].mean() > .5 or v[t][:, 0].min() > .2:
            continue
        x0, y0 = np.floor(q.min(0)).astype(int) - 1; x1, y1 = np.ceil(q.max(0)).astype(int) + 1
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(S - 1, x1), min(S - 1, y1)
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        a = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])
        if abs(a) < 1e-9:
            continue
        b1 = ((gx - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (gy - q[0, 1])) / a; b2 = ((q[1, 0] - q[0, 0]) * (gy - q[0, 1]) - (gx - q[0, 0]) * (q[1, 1] - q[0, 1])) / a
        near = 1.5 / np.sqrt(abs(a)); ok = (b1 > -near) & (b2 > -near) & (b1 + b2 < 1 + near)
        p = (1 - b1 - b2)[..., None] * v[t[0]] + b1[..., None] * v[t[1]] + b2[..., None] * v[t[2]]
        d = np.sqrt(((p[..., None, :2] - edge) ** 2).sum(-1)).min(-1)
        k = (1 - smooth(.12, .40, d)) * smooth(-.68, -.5, p[..., 1])
        part = much[y0:y1 + 1, x0:x1 + 1]; part[ok] = np.maximum(part[ok], k[ok])
    hair = np.clip(old / np.maximum(soft, .02), .86, 1.16)
    gray = np.array([.655, .615, .595]) * hair
    new += (np.where(old.mean(-1, keepdims=True) < gray.mean(-1, keepdims=True) + .06, gray, gray) - old) * much[..., None]
    fur = lambda x0, y0, x1, y1, colour: (lambda c: np.clip(c / np.asarray(Image.fromarray((c * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).clip(5) * 255, .75, 1.3) * colour)(np.asarray(picture.convert('RGB').crop([int(k * S) for k in (x0, y0, x1, y1)]).resize((S // 2, low), Image.LANCZOS)).astype(float) / 255)
    # Seen from above the tail is brown in the middle, darker beside it and silver along its rim, in fine hairs that run outwards and back
    n = S // 2; out_, back = np.abs((np.arange(n) + .5) / n - .5)[None] * 1.1 / .27, np.arange(low)[:, None] / low
    grain = np.random.default_rng(7).random((24, 160)); hairs = grain[((back * 9 + out_ * 2.2) * 3).astype(int) % 24, (out_ * 38 + back * 60).astype(int) % 160]
    rim = smooth(.62, 1.0, out_ + .22 * (hairs - .5)); dark = np.exp(-((out_ - .55) / .22) ** 2)
    tuft = (np.array([.47, .35, .26]) * (1 - .3 * dark[..., None]) * (1 - rim[..., None]) + np.array([.70, .65, .60]) * rim[..., None]) * (.86 + .28 * hairs[..., None])
    strip = np.hstack([fur(.745, .75, .855, .90, np.array([.655, .615, .595])), tuft + np.zeros((low, n, 3))])
    sheet = np.clip(np.vstack([new, strip]), 0, 1); high = S + low
    out = uv * [1, S / high]
    t = np.linalg.norm(np.diff(edge, axis=0), axis=1).sum()
    for i in np.flatnonzero(is_cut):
        p = v[f[i]]; k = ((p[:, None, :2] - edge) ** 2).sum(-1).argmin(1) / 59
        out[i] = np.column_stack([(.01 + .48 * np.clip(p[:, 2] / 1.1 + .5, 0, 1)) + .5 * (tail[f[i]].mean() > .5), (S + low * (.04 + .92 * k)) / high])
    return Image.fromarray((sheet * 255).astype(np.uint8)), out


# ---------------------------------------------------------------- how it moves
def about(axis, a):
    c, s = np.cos(a), np.sin(a)
    return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis])


REST = {b: np.array(at, float) for b, (_, at) in BONES.items()}
TRUNK, TAIL = ['hips', 'spine', 'chest', 'neck', 'head'], [f'tail{k + 1}' for k in range(6)]
slope = lambda a, b: np.arctan2(*(REST[b] - REST[a])[1::-1])


def reach(root, bend, end, target, forward):
    """Slopes of a leg of two bones, seen from the side, whose end comes to the target. forward: the way the joint points, 1 or -1."""
    a, b = np.linalg.norm((bend - root)[:2]), np.linalg.norm((end - bend)[:2])
    to = target[:2] - root[:2]
    far = np.clip(np.linalg.norm(to), abs(a - b) + .05, a + b - .02)
    way, wide = np.arctan2(to[1], to[0]), np.arccos(np.clip((a * a + far * far - b * b) / (2 * a * far), -1, 1))
    first = way + forward * wide
    knee = np.array([np.cos(first), np.sin(first)]) * a
    return first, np.arctan2(*(np.array([np.cos(way), np.sin(way)]) * far - knee)[::-1])


def posed(trunk, tail, lift=(0, 0), feet=None, hands=None, toes=0, palms=0, look=0, legs=()):
    """Seen from the side: trunk and tail, how far each of their bones is turned from its place when sitting, in the world, degrees (over 0: its front rises). lift: of the hips, cm.
    feet, hands: where heels and wrists are, { side: (x, y) } or one place for both; None: sitting on its heels; the arms as they hang. toes, palms: how far feet and hands are turned. look: the head to its left, radians. legs: { first bone of a leg: turns of its three bones, each relative to the one before } for legs in the air.
    Returns (place of the hips, { bone: matrix relative to its parent })."""
    turn = dict(zip(TRUNK + TAIL, np.radians([*trunk, *tail])))
    each = lambda x, s: x[s] if isinstance(x, dict) else x
    world, place = {}, {}
    for b in NAMES:
        up, s = BONES[b][0], b[-1]
        place[b] = REST[b] + [*lift, 0] if up is None else place[up] + world[up] @ (REST[b] - REST[up])
        if b in world:
            continue
        if b in turn:
            world[b] = about('z', turn[b])
            continue
        front = b.startswith('arm')
        low, end = (f'fore{s}', f'hand{s}') if front else (f'shin{s}', f'foot{s}')
        if b in legs:
            one, two, three = legs[b]
            world[b] = world[up] @ about('z', one); world[low] = world[b] @ about('z', two); world[end] = world[low] @ about('z', three)
            continue
        goal = each(hands if front else feet, s)
        if goal is None and front:
            world[b] = world[low] = world[end] = world[up]
            continue
        goal = REST[end] if goal is None else np.array([*goal, 0.])
        one, two = reach(place[b], place[b] + REST[low] - REST[b], place[b] + REST[end] - REST[b], goal, -1 if front else 1)
        world[b], world[low], world[end] = about('z', one - slope(b, low)), about('z', two - slope(low, end)), about('z', each(palms if front else toes, s))
    if look:
        world['neck'], world['head'] = about('y', look * .4) @ world['neck'], about('y', look) @ world['head']
    return place['hips'], {b: world[b] if BONES[b][0] is None else world[BONES[b][0]].T @ world[b] for b in NAMES}


TAU = 2 * np.pi
ease = lambda t: smooth(0, 1, t)
bump = lambda t, at, wide: np.exp(-((t - at) / wide) ** 2)
pulse = lambda t, a, b, c, d: smooth(a, b, t) * (1 - smooth(c, d, t))  # 0, up from a to b, down again from c to d


def path(p, down, share, first, last):
    """A foot over one stride: on the ground from phase down for a share of it, from first to last with the ground, then in the air. Returns its place, how far through its time on the ground, and how far through the air (one of the two is None)."""
    q = (p - down) % 1
    return (first + (last - first) * q / share, q / share, None) if q <= share else (None, None, (q - share) / (1 - share))


SOLE = np.array([5.4, -.45])  # from the heel to the ball of the foot


def on_ball(x, y, a):
    """Where the heel is when the ball of the foot is at x, y (over the ground) and the foot is turned by a."""
    c, s = np.cos(a), np.sin(a)
    return x - c * SOLE[0] + s * SOLE[1], .42 + y - s * SOLE[0] - c * SOLE[1]


def on_palm(x, a, y=0):
    """Where the wrist is when the hand, turned by a, touches the ground there."""
    return x, 2.0 + y + 3.3 * max(0, np.sin(-a))


HIND, FORE = (.33, 10.0, -10.4), (.16, 15.0, 5.1)   # share of the stride on the ground, where they come down and leave, cm: as far as the ground moves in that time


def bound(p, much=1.0, climb=0, air=True):
    """The half-bound, phase p: the hind feet push off together, the front feet land one after the other. The stride is 62 cm on the ground, so 10 strides a second are 6.2 m/s."""
    c = lambda at: np.cos(TAU * (p - at))
    g = c(.02) * much                               # 1: rounded, the hind feet beside the hands. -1: stretched out
    pitch = 9 * c(.30) * much                        # up when it takes off, down when it lands
    trunk = np.array([-24 + 11 * g, -36 - 3 * g, -44 - 14 * g, -30 - 4 * g, -14 - 2 * g]) + pitch * np.array([1, 1, 1, .7, .35])
    tail = np.array([42, 68, 84, 122, 156, 166]) - 9 * climb + much * np.array([6, 9, 12, 14, 16, 18]) * np.sin(TAU * (p - .10 - .09 * np.arange(6)))
    short = much if climb else 1
    feet, toes, hands, palms, legs = {}, {}, {}, {}, {}
    for s, z in SIDES.items():
        for part, down, (share, first, last), bend, late in ((f'thigh{s}', .97 + .02 * (z > 0), HIND, (34, -96, 42), 1.5), (f'arm{s}', .50 + .07 * (z > 0), FORE, (20, 10, -50), .7)):
            x, on, u = path(p, down, share, first * short, last * short)
            if on is None:
                if air:  # from how it left the ground to how it will land, folded on the way
                    a, b = (LEG(bound(at % 1, much, climb, False)[1], part) for at in (down + share, down))
                    legs[part] = a + (b - a) * ease(u) + np.radians(bend) * (1 - .45 * climb) * np.sin(np.pi * u ** late) ** 1.3
                    continue
                x, on = (last, 1) if u < .5 else (first, 0)
                x *= short
            if part[0] == 't':
                toes[s] = -1.2 * ease((on - .3) / .7); feet[s] = on_ball(x + 1.5, 0, toes[s])
            else:
                palms[s] = -.15 - .95 * ease((on - .45) / .55); hands[s] = on_palm(x + .8 + 2.1 * climb, palms[s])
    for s in SIDES:
        feet.setdefault(s, (0, 0)); hands.setdefault(s, (10, 1)); toes.setdefault(s, 0); palms.setdefault(s, 0)
    return posed(trunk, tail, (0, (1.9 + 1.7 * c(.38) * much) * (1 - .75 * climb) - .4 * climb), feet, hands, toes, palms, legs=legs)


def LEG(m, first):
    """How the three bones of a leg are turned, radians."""
    s = first[-1]
    return np.array([np.arctan2(m[b][1, 0], m[b][0, 0]) for b in ((first, f'shin{s}', f'foot{s}') if first[0] == 't' else (first, f'fore{s}', f'hand{s}'))])


FLAT = -.12
FOUR = {'L': on_palm(9.6, FLAT), 'R': on_palm(11.0, FLAT)}         # where its hands are when it stands
SAT = np.zeros(6)


def eating(t):
    """Sitting up with something in its hands: it nibbles, then holds still, chews and looks, and the tail jerks."""
    rest = pulse(t, .60, .65, .93, .985)
    nib = np.sin(TAU * t * 20) * (1 - rest)
    chew = np.sin(TAU * t * 26) * pulse(t, .64, .67, .80, .84)
    breath = np.sin(TAU * t * 8)
    jerk = bump(t, .74, .012) + .8 * bump(t, .775, .012) + .7 * bump(t, .90, .012)
    trunk = np.array([0, 1, 2, -3, -11]) + rest * np.array([2, 4, 5, 7, 12]) + breath * np.array([0, .5, .7, 0, 0]) + np.array([0, 0, 0, .6, 1.6]) * nib + np.array([0, 0, 0, 0, .8]) * chew
    tail = SAT + np.array([0, 1, 2, 3, 4, 5]) * np.sin(TAU * t) + jerk * np.array([0, -4, -9, -16, -24, -30])
    hands = (10.9 - 1.0 * rest + .10 * nib, 10.0 - 1.6 * rest + .18 * np.sin(TAU * t * 20 + 1) * (1 - rest))
    return posed(trunk, tail, (0, 0), None, hands, 0, .45 - .25 * rest + .06 * nib, look=.35 * pulse(t, .66, .68, .76, .78) - .3 * pulse(t, .82, .84, .90, .92))


def watching(t):
    """It has heard something: upright and stiff, hands at its chest, the head in small quick turns."""
    breath = np.sin(TAU * t * 5)
    jerk = bump(t, .30, .02) + .8 * bump(t, .38, .02) + bump(t, .78, .02)
    trunk = np.array([8, 14, 19, 14, 4]) + breath * np.array([0, .6, .9, 0, 0])
    return posed(trunk, SAT + np.array([0, 3, 5, 6, 8, 8]) + jerk * np.array([0, -5, -10, -18, -26, -32]), (0, .15), None, (8.6, 9.6 + .06 * breath), 0, -.75, look=.32 * pulse(t, .12, .15, .46, .49) - .22 * pulse(t, .62, .65, .86, .89))


def standing(t, alert=0.0):
    """On all fours. alert: the head high, stiff, the tail over its back."""
    breath = np.sin(TAU * t * 4)
    jerk = alert * (bump(t, .34, .025) + .8 * bump(t, .43, .025))
    trunk = np.array([-28, -33, -30, -12, -6]) + alert * np.array([3, 5, 9, 16, 5]) + breath * np.array([0, .4, .5, 0, 0])
    tail = np.array([20, 14, 6, -8, -34, -58]) * (1 - .55 * alert) + 3 * np.sin(TAU * (t - .08 * np.arange(6))) + jerk * np.array([0, -6, -12, -20, -28, -34])
    return posed(trunk, tail, (0, .5), None, FOUR, 0, FLAT, look=.28 * alert * (pulse(t, .5, .54, .74, .78)))


def nosing(t):
    """Searching the ground: the head low, small quick moves of it, one hand digging."""
    n = np.sin(TAU * t * 6) * (1 - pulse(t, .55, .6, .95, 1))
    dig = np.sin(TAU * t * 9) * pulse(t, .58, .62, .90, .95)
    trunk = np.array([-31, -40, -46, -44, -36]) + np.array([0, 0, 0, 2.5, 4]) * n
    hands = {'L': (FOUR['L'][0] + .9 * dig, FOUR['L'][1] + .5 * abs(dig)), 'R': (FOUR['R'][0] - .9 * dig, FOUR['L'][1] + .5 * abs(dig))}
    return posed(trunk, np.array([24, 24, 18, 4, -20, -40]) + 4 * np.sin(TAU * (t - .1 * np.arange(6))), (0, .8), None, hands, 0, FLAT, look=.35 * np.sin(TAU * t))


def clinging(t):
    """On a trunk, pressed to it, the tail jerking. The trunk is the ground here."""
    jerk = bump(t, .30, .035) + .8 * bump(t, .42, .035)
    trunk = np.array([-27, -36, -38, -20, -6]) + np.sin(TAU * t * 4) * np.array([0, .5, .6, 0, 0])
    feet = {'L': on_ball(4.0, 0, -.25), 'R': on_ball(2.6, 0, -.25)}
    return posed(trunk, np.array([40, 60, 72, 108, 140, 150]) + jerk * np.array([-4, -12, -20, -30, -40, -46]), (-.5, -1.2), feet, {'L': (13.0, 1.2), 'R': (14.6, 1.2)}, -.25, -.2, look=.25 * np.sin(TAU * t))


CLIPS = {  # name: (what, pictures, seconds, metres it goes in that time)
    'bound': (bound, 24, .1, .62), 'climb': (lambda p: bound(p, .6, 1), 20, .16, .34), 'eat': (eating, 144, 6, 0), 'watch': (watching, 60, 3, 0),
    'stand': (standing, 24, 2.4, 0), 'alert': (lambda t: standing(t, 1), 48, 2.4, 0), 'nose': (nosing, 60, 2.6, 0), 'cling': (clinging, 40, 2, 0),
}
