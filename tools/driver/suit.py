"""The race suit: cut from the body's skin, sewn a little too large and let fall on the driver by Blender's cloth simulation, once at the wheel and once standing. Both share one layout, so a paint design fits both.

build(body) returns the suit for make.py, which writes the pictures beside it as well."""
import bpy
import numpy as np

import gloves
import pose
import rig
import shape as S

MM = .001
WHEEL = (.50, 0, -.29)  # m from the eyes to the middle of the wheel, forward, left, up
BELT = 1.045  # m, height of the belt
COLLAR = .014  # m, how far it goes up from the root of the neck


def cut(body):
    """The skin under the suit, without head, hands and feet, smooth as a dummy and as finely divided as the cloth. Returns places, quads, weights."""
    p, q, w, names, joints = body['points'], body['quads'], body['weights'], body['names'], body['joints']
    of = lambda *parts: w[:, [i for i, n in enumerate(names) if any(x in n for x in parts)]].sum(1)
    gone = (of('Hand', 'Finger') > .5) | (of('Foot', 'Toe') > .5) | (of('Head') > .5)
    for s in 'lr':
        for a, b, its, stop in (('elbow', 'hand', ('Fore', 'Hand'), .9), ('knee', 'ankle', ('Calf', 'Foot'), .93)):
            u = joints[f'{s}-{b}'] - joints[f'{s}-{a}']
            gone |= ((p - joints[f'{s}-{a}']) @ u / (u @ u) > stop) & (np.sign(p[:, 1]) == (1 if s == 'l' else -1)) & (of(*its) > .5)
    neck = joints['neck']
    gone |= (p - neck) @ np.array([.28, 0, 1]) > COLLAR
    p, q, (w,), _ = S.pick(p, q, ~gone[q].any(1), w)
    A, q = S.subdivide(len(p), q)
    p, w = A @ p, A @ w
    return p, q, w / w.sum(1, keepdims=True)


def pattern(p, q, w, names):
    """The suit as it is sewn, on the bare body: wide sleeves and legs, close at the collar, the cuffs and under the belt. Returns places, directions outward, and how much the belt holds each point."""
    of = lambda *parts: w[:, [i for i, n in enumerate(names) if any(x in n for x in parts)]].sum(1)
    smooth = S.smooth(p, q, 60)
    n = S.normals(smooth, q)
    e, times = S.edges(q)
    rim = np.zeros(len(p)); rim[e[times == 1]] = 1
    for _ in range(14): rim = np.maximum(rim, S.average(len(p), q) @ rim)
    waist = S.band(p[:, 2], BELT - .02, BELT + .02, .012) * (1 - of('Arm', 'Fore'))
    wide = 14 + 5 * of('UpperArm') + 8 * of('Fore') + 8 * of('Thigh') + 15 * of('Calf') - 6 * of('Clavicle')
    wide = wide + (7 - wide) * np.maximum(S.ramp(rim, .0, .75), S.band(p[:, 2], BELT - .02, BELT + .02, .09) * (1 - of('Arm', 'Fore')))
    for _ in range(10): wide = S.average(len(p), q) @ wide
    return smooth + n * wide[:, None] * MM, n, waist


def drape(body, driver, cloth, frames=44):
    """Lets the cloth fall. Returns its places in the pose."""
    p, q, w = cloth
    names = body['names']
    m = driver.matrices(names)
    chest = np.clip(body['weights'][:, [i for i, n in enumerate(names) if 'Spine' in n or 'Clavicle' in n or 'Pelvis' in n]].sum(1), 0, 1)
    bare = S.smooth(body['points'], body['quads'], 60, chest)  # padding underneath hides the muscles
    bare += S.normals(bare, body['quads']) * chest[:, None] * 5 * MM
    skin, _ = pose.follow(bare, bare * 0, body['weights'], m)
    dummy = S.thing('dummy', skin, body['quads'])
    c = dummy.modifiers.new('c', 'COLLISION')
    dummy.collision.thickness_outer, dummy.collision.cloth_friction = .004, 8
    rest, n, waist = pattern(p, q, w, names)
    now, _ = pose.follow(rest, n, w, m)
    now = S.smooth(now, q, 8)
    o = S.thing('suit', rest, q)
    o.shape_key_add(name='rest')
    k = o.shape_key_add(name='now'); k.data.foreach_set('co', now.ravel()); k.value = 1
    e, times = S.edges(q)
    rim = np.zeros(len(p)); rim[e[times == 1]] = 1
    pin = np.maximum(rim, 0)
    for _ in range(2): pin = np.maximum(pin, .6 * (S.average(len(p), q) @ pin))
    pin = np.maximum(pin, waist * .7)
    g = o.vertex_groups.new(name='pin')
    for i in np.nonzero(pin > .02)[0]: g.add([int(i)], float(pin[i]), 'REPLACE')
    mod = o.modifiers.new('cloth', 'CLOTH')
    s = mod.settings
    s.quality, s.mass, s.air_damping = 5, .3, 3
    s.tension_stiffness = s.compression_stiffness = 25
    s.shear_stiffness, s.bending_stiffness = 12, 1.4
    s.tension_damping = s.compression_damping = s.shear_damping = 10
    s.bending_damping = .5
    s.vertex_group_mass, s.pin_stiffness = 'pin', 1
    s.rest_shape_key = o.data.shape_keys.key_blocks['rest']
    s.shrink_min = -.055
    mod.collision_settings.distance_min, mod.collision_settings.collision_quality = .004, 2
    mod.collision_settings.use_self_collision = False
    mod.point_cache.frame_start, mod.point_cache.frame_end = 1, frames
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, frames
    for f in range(1, frames + 1): sc.frame_set(f)
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    out = np.zeros(len(p) * 3); m.vertices.foreach_get('co', out)
    for x in (o, dummy): bpy.data.objects.remove(x)
    return out.reshape(-1, 3), skin


# --- what is drawn on it, all by places on the bare body, so that it is the same in both poses ---

def places(p, w, names, joints):
    """Where each point is on the body: which part, how far down an arm or leg, and the angle around it (0 outside, +-180 where the seam is, plus to the front)."""
    of = lambda *parts: w[:, [i for i, n in enumerate(names) if any(x in n for x in parts)]].sum(1)
    m = p * [1, 1, 1]; m[:, 1] = np.abs(m[:, 1])
    out = dict(x=p[:, 0], y=p[:, 1], z=p[:, 2], m=m, arm=of('UpperArm', 'Fore', 'Hand', 'Finger'), left=p[:, 1] > 0)
    for part, line, outer in (('sleeve', ('shoulder', 'elbow', 'hand'), np.array([0, .76, .65])), ('leg', ('upper-leg', 'knee', 'ankle'), np.array([0, 1., 0]))):
        a, b, c = (joints[f'l-{n}'] for n in line)
        best, start = np.full(len(p), 1e9), 0
        out[part], out[part + ' angle'], out[part + ' far'] = np.zeros(len(p)), np.zeros(len(p)), np.zeros(len(p))
        for i, (h, t) in enumerate(((a, b), (b, c))):
            long = np.linalg.norm(t - h); u = (t - h) / long
            o = pose.unit(outer - u * (outer @ u)); side = np.cross(u, o)
            side *= np.sign(side[0]) or 1
            d = m - h
            s = d @ u
            k = np.clip(s, None if i == 0 else 0, long if i == 0 else None)
            r = d - np.outer(k, u)
            far = np.linalg.norm(r, axis=1)
            near = far < best
            out[part] = np.where(near, start + k, out[part])
            out[part + ' angle'] = np.where(near, np.degrees(np.arctan2(r @ side, r @ o)), out[part + ' angle'])
            out[part + ' far'] = np.where(near, far, out[part + ' far'])
            best = np.minimum(best, far); start += long
    return out


def middle(at, inside):
    """x of the side seam at each height: halfway between chest and back."""
    z, x = at['z'][inside], at['x'][inside]
    levels = np.linspace(z.min(), z.max(), 40)
    half = [(x[np.abs(z - h) < .02].min() + x[np.abs(z - h) < .02].max()) / 2 if (np.abs(z - h) < .02).any() else 0 for h in levels]
    return np.interp(at['z'], levels, np.convolve(np.pad(half, 3, 'edge'), np.ones(7) / 7, 'valid'))


DESIGNS = ('plain', 'yoke', 'stripes', 'sash', 'blocks', 'chevron')


def design(name, at, front, panel):
    """Shares of the second and third color for a design."""
    x, y, z, leg, arm = at['x'], at['y'], at['z'], at['leg'], at['sleeve']
    la, aa = at['leg angle'], at['sleeve angle']
    b = lambda v, lo, hi: S.band(v, lo, hi, .0012)
    sleeve, trousers = at['arm'] > .5, (at['arm'] <= .5) & (z < BELT)
    torso = ~sleeve & ~trousers
    two = three = np.zeros(len(x))
    around = lambda a, r: np.abs(a) * np.pi / 180 * r  # m from the outside of a limb
    if name == 'yoke':
        edge = z - (1.335 - .05 * np.abs(y) / .2 + .01 * (x < 0))
        two = np.where(torso, S.ramp(edge, 0, .0015), np.where(sleeve, 1 - S.ramp(arm, .134, .1355), 0))
        three = np.where(torso, b(edge, -.009, -.002), np.where(sleeve, b(arm, .137, .144), 0))
        two = np.maximum(two, sleeve * b(arm, .335, .385)); three = np.maximum(three, sleeve * np.maximum(b(arm, .325, .331), b(arm, .389, .395)))
        two = np.maximum(two, trousers * b(around(la, .075), -1, .022) * S.ramp(leg, .10, .102)); three = np.maximum(three, trousers * b(around(la, .075), .026, .031) * S.ramp(leg, .10, .102))
    if name == 'stripes':
        top = torso * b(np.abs(x - .02 - .10 * (1.42 - z)), -1, .026) * S.ramp(z, 1.30, 1.302)
        a = np.where(sleeve, b(around(aa, .055), -1, .024), np.where(trousers, b(around(la, .078), -1, .027), top))
        c = np.where(sleeve, b(around(aa, .055), .029, .035), np.where(trousers, b(around(la, .078), .033, .040), torso * b(np.abs(x - .02 - .10 * (1.42 - z)), .031, .037) * S.ramp(z, 1.30, 1.302)))
        two, three = a, c
    if name == 'sash':
        d = (z - 1.19) * .80 + y * .60
        two = torso * b(d, -.055, .055); three = torso * np.maximum(b(d, .064, .074), b(d, -.074, -.064))
        two = np.maximum(two, sleeve * at['left'] * b(arm + around(aa, .05) * .6, .27, .36)); three = np.maximum(three, sleeve * at['left'] * np.maximum(b(arm + around(aa, .05) * .6, .368, .376), b(arm + around(aa, .05) * .6, .254, .262)))
        two = np.maximum(two, sleeve * ~at['left'] * (1 - S.ramp(arm + around(aa, .05) * .6, .20, .2012))); three = np.maximum(three, sleeve * ~at['left'] * b(arm + around(aa, .05) * .6, .208, .216))
        two = np.maximum(two, trousers * ~at['left'] * b(leg + around(la, .07) * .6, .34, .50)); three = np.maximum(three, trousers * ~at['left'] * np.maximum(b(leg + around(la, .07) * .6, .32, .33), b(leg + around(la, .07) * .6, .51, .52)))
    if name == 'blocks':
        two = np.where(trousers, 1, np.where(torso, 1 - S.ramp(z - .35 * np.maximum(np.abs(y) - .09, 0), 1.13, 1.1315), S.ramp(arm, .235, .2365)))
        three = np.where(torso, b(z - .35 * np.maximum(np.abs(y) - .09, 0), 1.134, 1.143), np.where(sleeve, b(arm, .222, .231), 0))
        three = np.maximum(three, trousers * b(around(la, .078), -1, .006)); two = two * (1 - three)
    if name == 'chevron':
        v = z - .62 * np.abs(y)
        for lo, hi, where in ((1.135, 1.20, 2), (1.215, 1.227, 3), (1.108, 1.120, 3)):
            k = torso * b(v, lo, hi)
            if where == 2: two = np.maximum(two, k)
            else: three = np.maximum(three, k)
        s = arm - around(aa, .05) * .75
        two = np.maximum(two, sleeve * b(s, .30, .345)); three = np.maximum(three, sleeve * np.maximum(b(s, .285, .293), b(s, .352, .360)))
        s = leg - around(la, .075) * .75
        two = np.maximum(two, trousers * b(s, .50, .57)); three = np.maximum(three, trousers * np.maximum(b(s, .48, .489), b(s, .581, .590)))
    return two, three


def draw(points, quads, p, w, names, joints):
    """Height in mm, how black each point is, and the paint of every design, for the fine mesh."""
    at = places(p, w, names, joints)
    x, y, z, leg, arm, la, aa = (at[k] for k in ('x', 'y', 'z', 'leg', 'sleeve', 'leg angle', 'sleeve angle'))
    sleeve = at['arm'] > .5
    trousers, torso = ~sleeve & (z < BELT), ~sleeve & (z >= BELT)
    half = middle(at, torso)
    front = x > half
    mm = p / MM
    h, black = np.zeros(len(p)), np.zeros(len(p))
    b = S.band

    def seam(field, where, ridge=.9, wide=3.2, rows=(1.6, 4.6)):
        """A flat seam: a low ridge on one side of the line, with rows of stitches."""
        nonlocal h
        d, s = S.line(points, quads, field)
        d, s = d / MM, s / MM
        h += where * (ridge * (1 - S.ramp(d, wide - .8, wide + .8)) - .9 * np.exp(-(d / .9) ** 2))
        for r in rows: h -= where * .55 * np.exp(-((d - r) / .75) ** 2) * (.55 + .45 * (np.abs((s / 4) % 1 - .5) > .16))
        return d

    # folds too small for the cloth simulation
    warp = S.noise(mm / 45, 3)
    crease = lambda s, long, seed: 1 - np.abs(S.noise(np.stack([s / long, (x * 1.0 + z * .3) / .06, (y + z * .4) / .06], 1) + warp[:, None] * .8, seed)) * 2.4
    bend = np.where(sleeve, np.exp(-((arm - .25) / .07) ** 2) + .5 * np.exp(-((arm - .43) / .07) ** 2) + .25, np.where(trousers, np.exp(-((leg - .43) / .09) ** 2) + .7 * np.exp(-(leg / .10) ** 2) + .8 * np.exp(-((leg - .80) / .09) ** 2) + .15, .35))
    s = np.where(sleeve, arm, np.where(trousers, leg, z + np.abs(y) * .5))
    h += bend * (np.maximum(crease(s, .021, 11), 0) ** 2 * 1.5 + S.noise(mm / 16, 12) * .55)

    # seams
    seam(at['arm'] - .5, (z > 1.0) * 1.)
    seam(np.where(torso, (x - half) * 10, 1), torso * (z < 1.36) * 1.)
    seam(np.where(sleeve | trousers, np.where(sleeve, aa, la) + 0., 90), (sleeve | trousers) * (np.abs(np.where(sleeve, aa, la)) < 60) * (1 - b(leg, -1, .15, .01) * trousers) * 1.)
    seam(np.where(sleeve, arm - .10, 1), sleeve * 1., ridge=.5)

    # knitted panels: under the arms and behind the shoulders, in the small of the back, behind the knees; ribs
    knit = np.maximum.reduce([
        torso * ~front * b(z, BELT + .035, BELT + .125 - .06 * np.abs(y) / .12, .002) * b(np.abs(y), -1, .125, .002),
        torso * ~front * b(z, 1.19, 1.375, .002) * b(np.abs(y) - .02 * np.cos((z - 1.28) * 16), .118, .3, .002) * S.ramp(.5 - at['arm'], 0, .02),
        sleeve * b(arm, .03, .19, .002) * S.ramp(np.where(aa < 0, -aa, aa - 16), 126, 128),
        trousers * b(leg, .375, .50, .002) * S.ramp(-la, 35, 37) * (1 - S.ramp(-la, 143, 145)),
        trousers * b(np.where(la < 0, -la, la - 34), 140, 200, 1.) * b(leg, .0, .25, .004)])
    run = np.where(sleeve, arm, np.where(trousers, leg, z)) / MM
    h += knit * (.65 * np.cos(run * 2 * np.pi / 6.2) - .7)
    black = np.maximum(black, knit)

    # cuffs at the wrists and ankles
    cuff = np.maximum(sleeve * S.ramp(arm, .475, .477), trousers * S.ramp(leg, .815, .817))
    h += cuff * (.7 * np.cos(np.where(sleeve, aa * .8, la * .9) * np.pi / 180 * 60) - .5 + 1.2 * b(np.where(sleeve, arm - .476, leg - .816), .0, .006, .002))
    black = np.maximum(black, cuff)

    # collar, its tab, epaulettes
    slope = z + .28 * x
    root = 1.522 - .036
    collar = torso * S.ramp(slope, root, root + .0025) * (np.hypot(x - .02, y) < .13)
    edge = b(slope, root + .029, root + .06, .0015)
    h += collar * 2.2 + collar * edge * 1.1 - collar * .5 * np.exp(-((slope - root - .026) / .0011) ** 2)
    flap = torso * front * b(y, -.036, .024, .0015) * b(slope, root + .003, root + .027, .0015)
    h += flap * 1.7
    top = torso * (1 - collar) * b(np.abs(x - .016 + (np.abs(y) - .15) * .02), -1, .021, .0015) * S.ramp(z, 1.36, 1.364)
    box = np.minimum(.021 - np.abs(x - .016 + (np.abs(y) - .15) * .02), 1) / MM
    h += top * 2.2 - top * .6 * np.exp(-((box - 2.6) / .8) ** 2)

    # the zip under its flap, down to the belt and on below it
    zip_ = front * ~sleeve * (np.abs(y) < .06) * S.ramp(z, .955, .957) * (1 - collar)
    d = y / MM
    h += zip_ * (1.9 * b(d, -15, 21, 1.) - .8 * np.exp(-((d - 21) / 1.6) ** 2) - .5 * np.exp(-((d - 15.5) / .8) ** 2) - .5 * np.exp(-((d + 11) / .8) ** 2))

    # belt with its tab
    waist = ~sleeve * b(z, BELT - .021, BELT + .021, .0015)
    h += waist * 2.6
    for r in (-17, -8.5, 0, 8.5, 17): h -= waist * .55 * np.exp(-((z - BELT) / MM - r) ** 2 / .7)
    tab = waist * front * b(y, -.075, .042, .0015) * b(np.abs(z - BELT) + .25 * np.maximum(np.abs(y + .016) - .045, 0), -1, .017, .0012)
    h += tab * 1.9

    # pockets on the hips
    t = (la - 32) * np.pi / 180 * .09 + (leg - .10) * .28
    pocket = trousers * b(leg, .055, .20, .0015) * b(t, -.007, .007, .0012)
    h += pocket * 1.5 - trousers * b(leg, .05, .205, .002) * b(np.abs(t), .007, .0085, .001) * .9

    # patches: a sign on the heart, a strip for a name, a sign on the back and on the left arm
    def signs(u, v, size, count=3):
        k = np.zeros(len(u))
        for i in range(count): k = np.maximum(k, b(u + np.abs(v) * .75 - (i - (count - 1) / 2) * size * .62 - size * .18, -size * .16, size * .2, .0012) * b(np.abs(v), -1, size * .5, .0012))
        return k

    sign = np.zeros(len(p))
    for where, u, v, size in ((torso & front, y - .092, z - 1.285, .042), (torso & ~front, z - 1.265, y, .105), (sleeve, arm - .150, aa * np.pi / 180 * .06, .036)):
        k = where * signs(u, v, size)
        sign = np.maximum(sign, k); h += k * .7
    strip = torso * front * b(y, -.135, -.045, .0012) * b(z, 1.272, 1.297, .0012)
    h += strip * .8
    part = dict(knit=black, belt=waist, tab=np.maximum(tab, flap), top=top, strip=strip)

    paints = {}
    for name in DESIGNS:
        two, three = design(name, at, front, part)
        two, three = np.asarray(two, float), np.asarray(three, float)
        two = two * (1 - three)
        k = np.maximum(sign, part['tab'])
        three = np.maximum(three, k); two = np.maximum(two, top) * (1 - k)
        three = three * (1 - top * (1 - k))
        dark = np.maximum(part['knit'], waist * (1 - part['tab']))
        three = np.maximum(three, strip); dark = np.maximum(dark * (1 - strip), 0)
        paints[name] = np.clip(np.stack([two * (1 - dark) * (1 - strip), three * (1 - dark), dark], 1), 0, 1)
    return h, paints


def layout(p, q, w, names, joints):
    """Cut like a sewing pattern and laid flat: chest, back, two sleeves, two legs. Returns the corners' places in the picture."""
    at = places(p, w, names, joints)
    mean = lambda v: v[q].mean(1)
    arm = mean(at['arm']) > .5
    z, y = mean(at['z']), mean(at['y'])
    trousers = ~arm & (z < BELT)
    torso = ~arm & ~trousers
    half = middle(at, at['arm'] < .5)
    front = mean(at['x'] - half) > 0
    part = np.where(arm, np.where(y > 0, 0, 1), np.where(trousers, np.where(y > 0, 2, 3), np.where(front, 4, 5)))
    angle = np.where(arm, np.degrees(np.arctan2(mean(np.sin(np.radians(at['sleeve angle']))), mean(np.cos(np.radians(at['sleeve angle']))))), np.degrees(np.arctan2(mean(np.sin(np.radians(at['leg angle']))), mean(np.cos(np.radians(at['leg angle']))))))
    limb = arm | trousers
    flat = S.thing('flat', p, q)
    beside = {}
    for f, e in enumerate(q):
        for i in range(4): beside.setdefault((min(e[i], e[i - 1]), max(e[i], e[i - 1])), []).append(f)
    cut = []
    for e in flat.data.edges:
        f = beside[tuple(sorted(e.vertices))]
        cut.append(len(f) == 2 and (part[f[0]] != part[f[1]] or bool(limb[f[0]]) and abs(angle[f[0]]) > 90 and angle[f[0]] * angle[f[1]] < 0))
    uv = S.unwrap(flat, cut, np.where(arm, 1.35, np.where(torso, 1.05, .9)), margin=.004)
    bpy.data.objects.remove(flat)
    return uv, cut


def under_gloves(p, q, w, cloth, driver, body):
    """Presses the ends of the sleeves together where the gloves' gauntlets go over them."""
    names, joints = body['names'], body['joints']
    m = pose.follow(p, S.normals(p, q), w, driver.matrices(names))
    n = S.normals(p, q)
    for s, y in (('l', 1), ('r', -1)):
        e, h = joints[f'{s}-elbow'], joints[f'{s}-hand']
        arm = np.where((np.sign(p[:, 1]) == y) & (places(p, w, names, joints)['arm'] > .5), -(p - h) @ pose.unit(h - e), 1)
        off = np.sum((cloth - m[0]) * m[1], 1)
        most = gloves.thickness(np.minimum(arm, gloves.CUFF)) - 6.5 * MM + S.ramp(arm, gloves.CUFF + .001, gloves.CUFF + .035) * .05
        cloth = cloth - m[1] * np.maximum(off - most, 0)[:, None]
    return cloth


def build(body, which, size=2048, triangles=14000, paints=True):
    """The suit in one pose, 'seat' or 'stand'."""
    joints, names = body['joints'], body['names']
    list_ = rig.bones(joints)
    driver = pose.seated(list_, joints, WHEEL)[0] if which == 'seat' else pose.standing(list_, joints)
    p, q, w = cut(body)
    cloth, _ = drape(body, driver, (p, q, w))
    cloth = under_gloves(p, q, w, cloth, driver, body)
    fine, P, B, W = q, cloth, p, w
    for _ in range(3):
        A, fine = S.subdivide(len(P), fine)
        P, B, W = A @ P, A @ B, A @ W
    h, designs = draw(P, fine, B, W, names, joints)
    high = P + S.normals(P, fine) * h[:, None] * MM
    low = cloth + (S.average(len(P), fine) @ (high - P))[:len(p)] * .9
    o = S.thing('suit', low, q, w, names)
    uv, seams = layout(p, q, w, names, joints)
    o.data.uv_layers.new(name='uv').data.foreach_set('uv', uv.ravel())
    for e, c in zip(o.data.edges, seams): e.use_seam = bool(c)
    S.decimate(o, triangles)
    f = S.fast('fine', high, fine, designs[DESIGNS[0]])
    pictures = S.bake(o, [f], size, reach=.006, light=32)
    painted = {DESIGNS[0]: pictures[2]}
    if paints:
        for d in DESIGNS[1:]:
            f.data.color_attributes['paint'].data.foreach_set('color', np.concatenate([designs[d], np.ones((len(high), 1))], 1).astype(np.float32).ravel())
            painted[d] = S.bake(o, [f], size, reach=.006, kinds=('EMIT',))[0]
    return dict(thing=o, names=names, driver=driver, pictures=pictures[:2], paints=painted)
