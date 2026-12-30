"""The left glove, closed around a steering wheel: cut from the body's hand, thickened, its gauntlet over the sleeve, its seams, print, gathers and folds worked out on a mesh of 440,000 points and baked into pictures for one of 5,000 triangles. The game mirrors it for the right hand.

build(folder, size) returns the glove for make.py, which writes the pictures beside it as well."""
import bpy
import numpy as np

import pose
import shape as S

RADIUS = .0155  # m, the rim in the hand it is made for
CUFF = .098  # m, from the wrist to the end of the gauntlet
MM = .001


def coordinates(points, joints, weights, names):
    """For places on the bare hand, in mm: along and across the hand (from the wrist, to the thumb), and for each finger how far along its middle line, and how much of the point is the finger's."""
    o, H, fingers = pose.hand(joints)
    across = (points - o) @ H.T / MM
    lines, share = [], []
    for heads, _ in fingers:
        best, along, start = np.full(len(points), 1e9), np.zeros(len(points)), 0
        for i in range(3):
            a, b = heads[i], heads[i + 1]
            u = (b - a) / np.linalg.norm(b - a)
            long = np.linalg.norm(b - a)
            t = (points - a) @ u
            c = np.clip(t, 0 if i else -1, long if i < 2 else 1)
            d = np.linalg.norm(points - a - c[:, None] * u, axis=1)
            along, best = np.where(d < best, (start + c) / MM, along), np.minimum(d, best)
            start += long
        lines.append(along)
    for k in range(5): share.append(weights[:, [names.index(f'Bip01 L Finger{k}{i}') for i in ('', 1, 2)]].sum(1))
    return across, np.array(lines).T, np.array(share).T


def back_of(points, joints, weights, names):
    """The direction out of the back of hand, finger or arm for each point."""
    o, H, fingers = pose.hand(joints)
    out = np.outer(np.ones(len(points)), H[1])
    e = joints['l-elbow']
    u = pose.unit(o - e)
    arm = pose.unit(H[1] - u * (H[1] @ u))
    out = out + (arm - H[1]) * weights[:, [i for i, n in enumerate(names) if 'Fore' in n]].sum(1)[:, None]
    for k in range(5):
        for i in range(3): out += weights[:, [names.index(f'Bip01 L Finger{k}{i or ""}')]] * (fingers[k][1][i][1] - H[1])
    return out / np.linalg.norm(out, axis=1, keepdims=True)


def thickness(arm):
    """m between skin and glove, by the distance from the wrist up the arm. The sleeve has to fit below (suit.py)."""
    return 1.2 * MM + S.ramp(arm, -.03, .01) * 1.0 * MM + S.ramp(arm, .004, CUFF) * 12.5 * MM


def base(body):
    """The hand out of the body, closed around the rim and as thick as a glove. Returns the bare places, the glove's, the quads, weights and what is needed to draw on it."""
    p, q, names, joints = body['points'], body['quads'], body['names'], body['joints']
    side = [i for i, n in enumerate(names) if ' L ' in n and ('Hand' in n or 'Finger' in n or 'Fore' in n)]
    e, h = joints['l-elbow'], joints['l-hand']
    long = np.linalg.norm(h - e)
    axis = (h - e) / long
    up = (p - h) @ axis  # below 0 on the arm
    keep = (body['weights'][:, side].sum(1) > .5) & (up > -CUFF - .04)
    p, q, (w,), _ = S.pick(p, q, keep[q].all(1), body['weights'][:, side])
    names = [names[i] for i in side]
    w = w / w.sum(1, keepdims=True)
    A, q = S.subdivide(len(p), q)
    p, w = A @ p, A @ w
    p = S.smooth(p, q, 14, shrink=False)  # no nails, no knuckle lines
    past = -(p - h) @ axis - CUFF
    p, q, (w,), _ = S.pick(p, q, (past[q] < 0).any(1), w)
    p += np.outer(np.maximum(-(p - h) @ axis - CUFF, 0), axis)  # a straight end
    hold, c, u = pose.grip(joints, RADIUS)
    fingers = pose.hand(joints)[2]
    M = {n: np.eye(4) for n in names}
    for k in range(5):
        for i, m in enumerate(pose.finger(*fingers[k], *hold[k])): M[f'Bip01 L Finger{k}{i or ""}'] = m
    for _ in range(6): w = .5 * w + .5 * (S.average(len(p), q) @ w)
    n = S.normals(p, q)
    g, gn = pose.follow(p, n, w, [M[x] for x in names])
    arm = -(p - h) @ axis
    thick = thickness(arm)
    # a gauntlet is a cone of stiff cloth: it leaves the arm's shape behind
    mid = h - np.outer(arm, axis)
    out = p - mid
    r = np.linalg.norm(out - np.outer(out @ axis, axis), axis=1)
    cone = S.ramp(arm, .0, .06) * .55
    g = g + gn * thick[:, None]
    slot = np.digitize(arm, np.linspace(0, CUFF, 12))
    mean = np.array([r[slot == i].mean() if (slot == i).any() else 0 for i in range(13)])[slot]
    g += out / np.maximum(r, 1e-6)[:, None] * ((mean - r) * cone)[:, None]
    for _ in range(12):
        g = S.smooth(g, q, 1, .7)
        d = g - c - np.outer((g - c) @ u, u)  # the leather gives way where it touches the rim
        far = np.linalg.norm(d, axis=1)
        g += d / far[:, None] * np.maximum(RADIUS + .0002 - far, 0)[:, None]
    return dict(bare=p, points=g, quads=q, weights=w, names=names, joints=joints, matrices=M, tube=(c, u), arm=arm)


def draw(b, points, bare, quads, w, arm):
    """Height in mm and the colors' shares (second, third, black) for each point of the fine mesh."""
    names, joints = b['names'], b['joints']
    X, L, share = coordinates(bare, joints, w, names)
    n = S.normals(bare, quads)
    back = np.sum(n * back_of(bare, joints, w, names), 1)
    for _ in range(3): back = S.average(len(bare), quads) @ back
    x, z, arm = X[:, 0], X[:, 2], arm / MM
    mm = points / MM
    finger = np.argmax(share, 1)
    mine = np.take_along_axis(share, finger[:, None], 1)[:, 0]
    along = np.take_along_axis(L, finger[:, None], 1)[:, 0]
    fingers = pose.hand(joints)[2]
    length = np.array([[np.linalg.norm(h[i + 1] - h[i]) / MM for i in range(3)] for h, _ in fingers])
    first, second = length[finger, 0], length[finger, 0] + length[finger, 1]
    tip = second + length[finger, 2]
    on = S.ramp(mine, .35, .75)
    outside, inside = S.ramp(back, -.05, .12), S.ramp(-back, -.05, .12)
    hand = 1 - S.ramp(arm, -6, 2)
    side = np.zeros(len(bare))  # mm across a finger from the middle of its back
    for k in range(5):
        heads, axes = fingers[k]
        i = np.where(L[:, k] < length[k, 0], 0, np.where(L[:, k] < length[k, 0] + length[k, 1], 1, 2))
        a = np.array(axes)
        d = (bare - heads[i]) / MM
        side = np.where(finger == k, np.arctan2(np.einsum('ij,ij->i', d, a[i, 2]), np.maximum(np.einsum('ij,ij->i', d, a[i, 1]), .1)) * 9, side)

    h, two, three, black = (np.zeros(len(bare)) for _ in range(4))

    def seam(field, where, ridge=0., wide=1.3, dip=.35, stitch=1.9, both=True, thread=None):
        """A seam where the field is 0: a ridge or a groove, and stitches beside it."""
        nonlocal h, two, three
        d, s = S.line(points, quads, field)
        d, s = d / MM, s / MM
        h += where * (ridge * np.sqrt(np.clip(1 - (d / wide) ** 2, 0, 1)) - dip * np.exp(-((d - (wide if ridge else 0)) / .5) ** 2))
        if stitch:
            one = S.band(np.abs((s / 2.9) % 1 - .5) * 2.9, -1, .95, .4) * S.band(d, stitch - .45, stitch + .45, .4) * (1 if both else field > 0) * where
            h += one * .28 - .16 * np.exp(-((d - stitch) / .7) ** 2) * where * (1 if both else field > 0)
            if thread == 'two': two = np.maximum(two, one)
            if thread == 'three': three = np.maximum(three, one)
        return d

    # soft leather and cloth are never smooth: long shallow folds, across the fingers at the joints, towards the thumb between it and the hand
    soft = S.noise(bare / MM / [9, 9, 9], 1) * .45 + S.noise(bare / MM / [4.2, 4.2, 4.2], 2) * .2
    warp = S.noise(bare / MM / 11, 3) * 4
    for joint, wide, much in ((first, 7, 1.), (second, 5, .7), (np.where(finger == 0, 14, 2), 9, .8)):
        near = np.exp(-((along - joint) / wide) ** 2) * on
        fold = np.sin((along - joint + warp * .5) * 2 * np.pi / 4.6)
        h += near * much * (np.where(fold > 0, fold, fold * .8) * .55) * (1 - .75 * S.ramp(back, .2, .6))
    web = S.ramp(share[:, 0], .08, .4) * (1 - S.ramp(share[:, 0], .75, .98)) * (1 - S.ramp(np.abs(back), .75, .95) * .5)
    h += web * .75 * np.sin((x * .55 - z * .35 + warp * 1.3) * 2 * np.pi / 7.5)
    h += soft * (hand * .8 + .5)

    # panels: black palm, black stretch cloth over the knuckles with ribs, black strap
    palm = inside * hand
    black = np.maximum(black, palm)
    for at, wide in ((first, 9.5), ):
        d = np.abs(along - at)
        ribs = S.band(d, -1, wide, .8) * S.ramp(back, .22, .36) * on
        black = np.maximum(black, ribs)
        h += ribs * (.55 * np.cos((along - at) * 2 * np.pi / 3.6) - .1)
        h += S.band(d, wide - .3, wide + 1.3, .6) * S.ramp(back, .15, .3) * on * .35

    # print on the back: chevrons on each finger, and stripes that sweep from the wrist over the knuckles
    v = along + np.abs(side) * .55
    for start in (6.5, 13.):
        k = S.band(v, np.where(finger == 0, start + 35, start + 2), np.where(finger == 0, start + 39, start + 6), .45) * S.band(np.abs(side), -1, 7.2, .4) * S.ramp(mine, .5, .7) * outside
        h += k * .5; two = np.maximum(two, k)
    cap = S.band(along, second + 5, second + 6, .5) * on * outside
    h -= cap * .45

    sweep = z - (-30 + 46 * S.ramp(x, 8, 104) - .10 * x)  # mm from the middle of the broad stripe
    room = S.band(x, 16, 97, .5) * S.ramp(back, .12, .2) * (1 - S.ramp(share[:, 0], .3, .5)) * hand
    a = S.band(sweep, -6.5, 6.5, .45) * room
    c = S.band(sweep, 9, 11.5, .45) * room
    e = S.band(sweep, -11.5, -9, .45) * room
    two = np.maximum(two, a); three = np.maximum(three, np.maximum(c, e))
    h += (a + c + e) * .4

    # tread on the inside, so that the rim does not slip
    grid = np.maximum(S.band(np.abs((x * .8 + z * .6) % 7 - 3.5), -1, 1.5, .6), 0) * S.band(np.abs((z * .8 - x * .6) % 16 - 8), -1, 6.4, .6)
    h += palm * grid * .45

    # the seam all around the hand, sewn outside
    seam(back, np.ones(len(bare)) * (1 - S.ramp(arm, -4, 6)), ridge=1.9, wide=1.0, dip=.5, stitch=2.0)
    rim = S.line(points, quads, back)[0] / MM
    two = np.where(rim < 1.25, np.maximum(two, S.band(rim, -1, 1.1, .4) * (1 - S.ramp(arm, -4, 6))), two)
    black = np.where(rim < 1.25, black * S.ramp(rim, .9, 1.3), black)

    # wrist: elastic that gathers the cloth, and a strap with its end on the back
    around = np.arctan2(np.sum((bare - joints['l-hand']) * pose.hand(joints)[1][2], 1), np.sum((bare - joints['l-hand']) * pose.hand(joints)[1][1], 1)) * 30  # mm around the wrist from the middle of its back
    strap = S.band(arm, 3, 25, .6) * S.ramp(around, -16 - 6 * S.ramp(np.abs(arm - 14), 5, 11) * -1, -15.2 + 6 * S.ramp(np.abs(arm - 14), 5, 11)) * (1 - S.ramp(around, 86, 88))
    gather = S.band(arm, -5, 34, 4) * (1 - strap)
    h += gather * (.95 * np.sin((around + warp * .8 + np.floor((arm + 40) / 7) * 1.7) * 2 * np.pi / 5.2) * np.abs(np.cos(arm * np.pi / 7)) ** .6 - .35 * np.exp(-((arm % 7) / .8) ** 2))
    h += strap * 1.7
    black = np.maximum(black * (1 - S.ramp(arm, -3, 0)), strap)
    edge = S.band(np.abs(arm - 14), 8.6, 9.5, .4) * strap * S.band((around / 2.9) % 1, .2, .85, .15)
    h += edge * .25 - S.band(np.abs(arm - 14), 8.2, 9.9, .4) * strap * .2
    tab = strap * (1 - S.ramp(around, -5.2, -4.8)); three = np.maximum(three, tab); black = black * (1 - tab)

    # gauntlet: long folds, a label, a hem
    end = CUFF / MM
    h += S.ramp(arm, 34, 48) * (1 - S.ramp(arm, end - 12, end - 4)) * (S.noise(np.stack([arm / 26, np.cos(around / 30) * 2.4 + 7, np.sin(around / 30) * 2.4 + 7], 1), 5) * 1.7 + S.noise(bare / MM / 9, 6) * .35)
    seam(arm - 37, S.ramp(arm, 30, 32), ridge=.5, wide=1.2, dip=.3, stitch=2.4)
    hem = S.band(arm, end - 7, end + 9, .5)
    h += hem * (1.1 * np.sqrt(np.clip(1 - ((arm - end + 3) / 4.6) ** 2, .15, 1)))
    two = np.maximum(two, hem)
    seam(arm - (end - 10), S.ramp(arm, end - 20, end - 18), dip=.1, stitch=.01, both=True, thread='two')
    lx, lz = arm - 62, around + 2
    label = S.band(np.abs(lx), -1, 13, .5) * S.band(np.abs(lz), -1, 24, .5) * (back > 0)
    h += label * .7 - S.band(np.maximum(np.abs(lx) - 13, np.abs(lz) - 24), 0, 1.4, .5) * (back > 0) * .3
    three = np.maximum(three * (1 - label), label)
    mark = np.zeros(len(bare))
    for i in range(3): mark = np.maximum(mark, S.band(lz + np.abs(lx) * .75 + 4 - i * 11 + 6, -2.6, 3.4, .5) * S.band(np.abs(lx), -1, 8.4, .5))
    mark *= label
    h += mark * .3
    three, two, black = three * (1 - mark), two * (1 - mark * 0), np.maximum(black * (1 - label), mark)
    return h, np.clip(np.stack([two * (1 - np.clip(three, 0, 1)), three, black * (1 - np.clip(np.maximum(two, three), 0, 1))], 1), 0, 1)


def build(body, size=1024, triangles=5000):
    b = base(body)
    p, bare, q, w, arm = b['points'], b['bare'], b['quads'], b['weights'], b['arm']
    back = np.sum(S.normals(bare, q) * back_of(bare, b['joints'], w, b['names']), 1)
    for _ in range(4): back = S.average(len(bare), q) @ back
    fine, k = q, len(p)
    P, B, W, Z = p, bare, w, arm
    for _ in range(3):
        A, fine = S.subdivide(len(P), fine)
        P, B, W, Z = A @ P, A @ B, A @ W, A @ Z
    h, paint = draw(b, P, B, fine, W, Z)
    high = P + S.normals(P, fine) * h[:, None] * MM
    # the glove of the game: the coarse mesh, moved by as much of the relief as it can show
    low = p + (S.average(len(P), fine) @ (high - P))[:k] * .8
    o = S.thing('glove', low, q, w, b['names'])
    # laid out flat from the open hand, cut along the seam, the back larger than the palm
    flat = S.thing('flat', bare, q)
    side = back[q].mean(1) > 0
    beside = {}
    for f, e in enumerate(q):
        for i in range(4): beside.setdefault((min(e[i], e[i - 1]), max(e[i], e[i - 1])), []).append(f)
    cut = [len(f := beside[tuple(sorted(e.vertices))]) == 2 and side[f[0]] != side[f[1]] for e in flat.data.edges]
    uv = S.unwrap(flat, cut, np.where(side, 1, .72))
    bpy.data.objects.remove(flat)
    o.data.uv_layers.new(name='uv').data.foreach_set('uv', uv.ravel())
    for e, c in zip(o.data.edges, cut): e.use_seam = bool(c)
    S.decimate(o, triangles)
    fine = S.fast('fine', high, fine, paint)
    pictures = S.bake(o, [fine], size)
    return dict(b, thing=o, fine=fine, pictures=pictures)
