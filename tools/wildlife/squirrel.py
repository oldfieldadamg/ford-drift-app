"""Our own running squirrel: its shape from rounded cones that melt into each other, its skeleton, its coat and how it moves. Used by make.py.

Centimetres, x forward, y up, z to the right. Sizes of an adult western gray squirrel (about 28 cm without the tail; the tail as long again).
How it runs: the half-bound of squirrels, in which the hind feet push off together and the front feet land one after the other
(Hildebrand 1977, "Analysis of asymmetrical gaits"). The numbers of each movement are our own, set by eye against films."""
import numpy as np
from skimage.measure import marching_cubes

SIDES = {'L': -1, 'R': 1}
# bone: (parent, where its joint is)
BONES = {'hips': (None, (-5.0, 7.4, 0)), 'spine': ('hips', (-2.0, 7.7, 0)), 'chest': ('spine', (2.5, 7.5, 0)), 'neck': ('chest', (6.4, 7.6, 0)), 'head': ('neck', (9.0, 9.0, 0)),
         'tail1': ('hips', (-8.2, 7.6, 0)), 'tail2': ('tail1', (-13, 8.4, 0)), 'tail3': ('tail2', (-18, 9.2, 0)), 'tail4': ('tail3', (-23, 9.8, 0)), 'tail5': ('tail4', (-28, 10, 0))}
for s, z in SIDES.items():
    BONES.update({f'arm{s}': ('chest', (5.4, 6.4, 1.7 * z)), f'fore{s}': (f'arm{s}', (3.9, 3.7, 2.1 * z)), f'hand{s}': (f'fore{s}', (5.0, 1.1, 2.0 * z)),
                  f'thigh{s}': ('hips', (-5.2, 6.6, 1.9 * z)), f'shin{s}': (f'thigh{s}', (-1.9, 4.3, 3.0 * z)), f'foot{s}': (f'shin{s}', (-6.3, 1.9, 2.8 * z))})
NAMES = list(BONES)
# (bone, from, to, thick there, thick here, how flat upwards, how flat sideways)
CONES = [('hips', (-6.0, 7.1, 0), (-2.4, 7.7, 0), 3.8, 4.0, 1, .92), ('spine', (-2.4, 7.5, 0), (2.4, 7.5, 0), 3.7, 3.4, 1, .92), ('chest', (2.4, 7.3, 0), (6.2, 7.5, 0), 3.4, 2.9, 1, .9),
         ('neck', (6.0, 7.8, 0), (9.0, 9.4, 0), 2.7, 2.3, 1, 1), ('head', (9.4, 9.9, 0), (11.2, 9.6, 0), 2.65, 2.2, 1, .94), ('head', (11.4, 9.2, 0), (13.3, 8.4, 0), 1.75, .8, 1, .95),
         ('tail1', (-8.0, 7.6, 0), (-13, 8.4, 0), 1.3, 3.0, .75, 1.15), ('tail2', (-13, 8.4, 0), (-18, 9.2, 0), 3.0, 3.7, .86, 1.2), ('tail3', (-18, 9.2, 0), (-23, 9.8, 0), 3.7, 3.9, .88, 1.2), ('tail4', (-23, 9.8, 0), (-28, 10, 0), 3.9, 3.3, .86, 1.2), ('tail5', (-28, 10, 0), (-32, 10, 0), 3.3, 1.3, .8, 1.15)]
for s, z in SIDES.items():
    CONES += [('head', (9.5, 11.9, 1.5 * z), (9.3, 14.3, 2.1 * z), 1.0, .55, 1, .5), (f'arm{s}', (5.4, 6.2, 1.7 * z), (3.9, 3.7, 2.1 * z), 1.5, .95, 1, 1), (f'fore{s}', (3.9, 3.7, 2.1 * z), (5.0, 1.2, 2.0 * z), .85, .55, 1, 1), (f'hand{s}', (5.0, 1.0, 2.0 * z), (6.8, .45, 2.0 * z), .55, .36, 1, 1),
              (f'thigh{s}', (-5.0, 6.2, 1.9 * z), (-2.1, 4.6, 2.8 * z), 3.4, 2.1, 1, .78), (f'shin{s}', (-1.9, 4.3, 3.0 * z), (-6.2, 2.0, 2.8 * z), 1.3, .7, 1, 1), (f'foot{s}', (-6.2, 1.7, 2.8 * z), (-1.4, .45, 3.0 * z), .66, .44, 1, 1)]


def far(p, cone):
    _, a, b, ra, rb, up, side = cone
    a, b, flat = np.array(a), np.array(b), np.array([1, up, side])
    ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    d = np.linalg.norm((p - a - t[..., None] * ab) / flat, axis=-1) - (ra + (rb - ra) * t)
    return d * min(up, side, 1)


def melted(p, k=.55):
    d = np.stack([far(p, c) for c in CONES])
    return -k * np.log(np.exp(-np.clip(d, -40, 40) / k).sum(0))


def noise(p, f, seed):
    """Soft bumps from -1 to 1."""
    r = np.random.default_rng(seed)
    out = np.zeros(p.shape[:-1])
    for _ in range(5):
        w = r.normal(size=3)
        out += np.sin(p @ (w / np.linalg.norm(w) * f * r.uniform(.7, 1.4)) + r.uniform(0, 6.3))
    return out / 5


def shape(step=.42):
    lo, hi = np.array([-37, -.6, -7]), np.array([15.5, 16, 7])
    axes = [np.arange(a, b, step) for a, b in zip(lo, hi)]
    grid = np.stack(np.meshgrid(*axes, indexing='ij'), -1)
    d = melted(grid)
    fluff = np.clip((-9 - grid[..., 0]) / 5, 0, 1)
    d = d + fluff * .5 * noise(grid * np.array([.45, 1, 1]), 2.6, 3)  # tufts along the tail
    v, f, _, _ = marching_cubes(d, 0)
    return v * step + lo, f[:, ::-1]


def weights(v):
    """For each point four bones and how much each counts."""
    d = np.full((len(v), len(NAMES)), 1e3)
    for c in CONES:
        k = NAMES.index(c[0])
        d[:, k] = np.minimum(d[:, k], far(v, c))
    w = np.exp(-(d - d.min(1, keepdims=True)) / .55)
    best = np.argsort(-w, 1)[:, :4]
    got = np.take_along_axis(w, best, 1)
    got[got < .03] = 0
    return best, got / got.sum(1, keepdims=True)


def mix(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def coat(v, n):
    """The colour of each point, sRGB 0 to 1. n: directions. The colours are those of the sitting squirrel's picture, place by place, so that one can stand in for the other."""
    hairs = noise(v * np.array([.35, 2.2, 1.4]), 9, 9) * .5 + noise(v * np.array([.5, 3, 2]), 17, 5) * .5  # fine, along the body
    clouds = noise(v, 1.1, 4)
    x, y, z = v.T
    put = lambda under, over, how: mix(under, over, how)
    body = mix((.45, .42, .405), (.73, .70, .68), .55 + 1.1 * hairs + .3 * clouds)                        # gray sides
    body = put(body, (.60, .47, .37), np.clip((n[:, 1] - .35) * 1.5, 0, 1) * (.62 + .3 * clouds))         # browner along the spine
    for at, wide in (((4.2, 7.0), 2.0),):                                                                  # rust behind the shoulder
        body = put(body, (.72, .45, .26), np.clip(1.5 * np.exp(-(((x - at[0]) / wide) ** 2 + ((y - at[1] - .3 * (x - at[0])) / wide / .7) ** 2)) - .35 + .35 * hairs + .25 * clouds, 0, 1) * np.clip(np.abs(z) / 1.5 - .4, 0, 1) * .85)
        body = put(body, (.50, .455, .44), np.clip((6.2 - y) / 3, 0, 1) * np.clip((1.5 - x) / 2, 0, 1) * np.clip(np.abs(z) - 1.6, 0, 1) * (.5 + .4 * hairs))  # darker on the haunch
    body = put(body, (.93, .915, .895), np.clip((-n[:, 1] - .10) * 2.4, 0, 1) * np.clip((3.0 - np.abs(z)) / .8, 0, 1))
    body = put(body, (.93, .915, .895), np.clip((x - 6.5) / 1.5, 0, 1) * np.clip((n[:, 0] * .7 - n[:, 1] * .7 - .15) * 2.5, 0, 1) * np.clip((9.2 - y) / .8, 0, 1))  # throat and chest
    legs = np.clip((3.0 - y) / 1.8, 0, 1)
    body = put(body, mix((.55, .42, .31), (.72, .55, .40), .5 + .8 * hairs), legs * .9)
    # The tail: brown above, a pale band along its side, rust below
    along = np.clip((-8 - x) / 20, 0, 1); high = (y - (7.6 + 2.4 * along)) / (.9 + 2.3 * np.clip(along * 4, 0, 1))
    tail = mix((.36, .26, .19), (.62, .48, .37), .5 + 1.0 * hairs + .45 * clouds)
    tail = put(tail, mix((.52, .36, .23), (.72, .51, .33), .5 + 1.0 * hairs), np.clip(-high * 2.2 + .1, 0, 1))
    tail = put(tail, (.86, .77, .68), np.exp(-((high - .12 - .25 * clouds) / .26) ** 2) * (.55 + .6 * hairs + .1))
    body = put(body, tail, np.clip((-8.3 - x) / 1.6, 0, 1))
    # The head: gray crown, rust around the eye and on the nose, pale cheeks
    face = np.clip((x - 9.2) / 1.6, 0, 1) * np.clip((y - 8.0) / .8, 0, 1)
    body = put(body, mix((.66, .47, .32), (.80, .60, .42), .5 + .8 * hairs), face * .8 * np.clip((11.9 - y) / .8, 0, 1))
    body = put(body, (.62, .55, .50), np.clip((n[:, 1] - .45) * 4, 0, 1) * np.clip((x - 7.5) / 1, 0, 1) * np.clip((12.6 - x) / 1, 0, 1) * .9)
    for side in (-1, 1):
        d = np.linalg.norm((v - np.array([11.1, 10.3, 2.1 * side])) * np.array([.86, 1.1, .7]), axis=1)
        body = put(body, (.95, .87, .74), np.clip((1.04 - d) / .25, 0, 1) * .85)
        body = put(body, (.025, .02, .018), np.clip((.74 - d) / .12, 0, 1))
        glint = np.linalg.norm(v - np.array([11.3, 10.72, 2.0 * side]), axis=1)
        body = put(body, (.85, .85, .85), np.clip((.24 - glint) / .1, 0, 1))
    ear = np.clip((y - 12.0) / .7, 0, 1) * (x > 7)
    body = put(body, mix((.62, .43, .29), (.78, .56, .38), .5 + .8 * hairs), ear * .9)
    body = put(body, (.30, .20, .17), np.clip((x - 13.75) / .25, 0, 1) * np.clip((y - 8.0) / .3, 0, 1))
    return np.clip(body, 0, 1)


# ---------------------------------------------------------------- how it moves
def about(axis, a):
    c, s = np.cos(a), np.sin(a)
    return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis])


REST = {b: np.array(at, float) for b, (_, at) in BONES.items()}


def reach(root, bend, end, target, forward):
    """Angles of a leg of two bones, seen from the side, whose end comes to the target. forward: the way the joint points, 1 or -1. Returns how far each bone turns from rest (radians about z), in the world."""
    a, b = np.linalg.norm((bend - root)[:2]), np.linalg.norm((end - bend)[:2])
    to = target[:2] - root[:2]
    far_ = np.clip(np.linalg.norm(to), abs(a - b) + .05, a + b - .02)
    way, open_ = np.arctan2(to[1], to[0]), np.arccos(np.clip((a * a + far_ * far_ - b * b) / (2 * a * far_), -1, 1))
    first = way + forward * open_
    knee = np.array([np.cos(first), np.sin(first)]) * a
    second = np.arctan2(*(np.array([np.cos(way), np.sin(way)]) * far_ - knee)[::-1])
    return first, second


def solve(turns, lift, feet, toes, across=0):
    """turns: { bone: matrix, relative to its parent }. lift: how far the hips are from their place at rest. feet: { bone: place of the wrist or ankle }. toes: { bone: its slope in the world, radians }.
    Returns (place of the hips, { bone: matrix relative to its parent })."""
    world, place = {}, {}
    out = {b: np.eye(3) for b in NAMES}
    out.update(turns)
    for b in NAMES:
        parent = BONES[b][0]
        if parent is None:
            world[b], place[b] = out[b], REST[b] + np.asarray(lift, float)
            continue
        place[b] = place[parent] + world[parent] @ (REST[b] - REST[parent])
        if b[:-1] in ('arm', 'thigh') and feet:
            s = b[-1]
            low, end = ('fore', 'hand') if b[:-1] == 'arm' else ('shin', 'foot')
            one, two = reach(REST[b], REST[low + s], REST[end + s], feet[end + s] - place[b] + REST[b], -1 if low == 'fore' else 1)
            rest1, rest2 = np.arctan2(*(REST[low + s] - REST[b])[1::-1]), np.arctan2(*(REST[end + s] - REST[low + s])[1::-1])
            world[b], world[low + s] = about('z', one - rest1), about('z', two - rest2)
            out[b], out[low + s] = world[parent].T @ world[b], world[b].T @ world[low + s]
            world[end + s] = about('z', toes.get(end + s, 0))
            out[end + s] = world[low + s].T @ world[end + s]
            continue
        if b in world:
            continue
        world[b] = world[parent] @ out[b]
    return place['hips'], out


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def path(p, down, share, reach_, back, high):
    """A foot over one stride: on the ground from phase down for a share of it, gliding from reach_ to back with the ground; through the air for the rest. Returns x, y, on the ground."""
    q = (p - down) % 1
    if q < share:
        return reach_ + (back - reach_) * q / share, 0, 1
    u = (q - share) / (1 - share)
    return back + (reach_ - back) * ease(u), high * np.sin(np.pi * u) ** 1.3, 0


def bound(p, speed=1.0, climb=0):
    """The half-bound, phase p. The stride is 62 cm on the ground, so 11 strides a second would be 7 m/s."""
    c = lambda k, at: np.cos(2 * np.pi * (k * p - at))
    bend = .42 * c(1, .02) * speed          # over 0: rounded back, hind feet under the chest
    up = (1.5 + 1.7 * c(1, .36) + .3 * c(2, .1)) * speed * (1 - .8 * climb) - 1.0 * climb
    pitch = .16 * np.sin(2 * np.pi * (p - .30)) * speed
    turns = {'hips': about('z', pitch + bend * .75), 'spine': about('z', -bend * .8), 'chest': about('z', -bend * .75), 'neck': about('z', bend * .35 - pitch * .6 + .06), 'head': about('z', bend * .35 - pitch * .4 - .1)}
    for k in range(5):                      # the tail follows, later the further back
        turns[f'tail{k + 1}'] = about('z', (.17 if k == 0 else .1) * np.sin(2 * np.pi * (p - .12 - .11 * k)) * speed + (-.10 if k == 0 else .03) - bend * (.55 if k == 0 else 0))
    feet, toes = {}, {}
    for s, z in SIDES.items():
        x, y, on = path(p, .0 + .02 * (z > 0), .27, 5.5, -11.5, 4.2 * speed)
        feet[f'foot{s}'], toes[f'foot{s}'] = np.array([x - 3.5, 1.9 + y + (1 - on) * .3 + (.9 * ease((-5 - x) / 5) if on else 0), 0]), (-.75 * ease((-4 - x) / 6) if on else -.95 * np.sin(np.pi * min(1, ((p - .29) % 1) / .73)) * .8)
        x, y, on = path(p, .50 + .07 * (z > 0), .22, 12.5, -.5, 2.6 * speed)
        feet[f'hand{s}'], toes[f'hand{s}'] = np.array([x, 1.1 + y, 0]), (0 if on else -.7 * np.sin(np.pi * ((p - .72) % 1) / .78 if ((p - .72) % 1) < .78 else 0))
    return solve(turns, (0, up, 0), feet, toes)


def stood(t, alert=0.0):
    """On all fours. alert: head up, stiff."""
    b = np.sin(2 * np.pi * t * 2)
    turns = {'hips': about('z', .10 * alert), 'spine': about('z', .06 + .10 * alert + .012 * b), 'chest': about('z', .04 + .1 * alert), 'neck': about('z', .12 + .35 * alert), 'head': about('z', -.12 - .42 * alert)}
    flick = [np.sin(2 * np.pi * (t * 3 - .13 * k)) * np.exp(-((t - .35) / .16) ** 2) for k in range(5)]
    curl = (.75, .55, .05, -.55, -.75)
    for k in range(5):
        turns[f'tail{k + 1}'] = about('z', -curl[k] + .35 * flick[k])
    feet = {f'foot{s}': REST[f'foot{s}'] * 1.0 for s in SIDES} | {f'hand{s}': REST[f'hand{s}'] * 1.0 for s in SIDES}
    return solve(turns, (0, .15 * b * .3 - .3, 0), feet, {})


def nosing(t):
    """Searching the ground: the head low, small steps of the head."""
    n = np.sin(2 * np.pi * t * 3)
    turns = {'hips': about('z', -.10), 'spine': about('z', -.06), 'chest': about('z', -.16), 'neck': about('z', -.38 + .06 * n), 'head': about('z', -.28 + .1 * np.sin(2 * np.pi * (t * 3 + .2))) @ about('y', .25 * np.sin(2 * np.pi * t))}
    for k, a in enumerate((.55, .45, 0, -.4, -.5)):
        turns[f'tail{k + 1}'] = about('z', -a + .05 * np.sin(2 * np.pi * (t - .1 * k)))
    feet = {f'foot{s}': REST[f'foot{s}'] * 1.0 for s in SIDES} | {f'hand{s}': REST[f'hand{s}'] * 1.0 for s in SIDES}
    return solve(turns, (0, -.4, 0), feet, {})


def cling(t):
    """On a trunk, pressed to it, the tail jerking. The trunk is the ground here."""
    turns = {'hips': about('z', 0), 'spine': about('z', .05), 'chest': about('z', .06), 'neck': about('z', .42 + .03 * np.sin(2 * np.pi * t * 2)), 'head': about('z', .1)}
    jerk = np.exp(-((t - .3) / .07) ** 2) + .8 * np.exp(-((t - .52) / .07) ** 2)
    for k in range(5):
        turns[f'tail{k + 1}'] = about('z', (-.25 if k == 0 else .05) - .28 * jerk * (1 - .1 * k))
    feet = {f'foot{s}': REST[f'foot{s}'] + np.array([-1.5, 0, 0]) for s in SIDES} | {f'hand{s}': REST[f'hand{s}'] + np.array([3 + z, 0, 0]) for s, z in SIDES.items()}
    return solve(turns, (0, -2.4, 0), feet, {f'foot{s}': -.1 for s in SIDES})


CLIPS = {  # name: (what, pictures, seconds, metres it goes in that time)
    'bound': (bound, 20, .1, .62), 'climb': (lambda p: bound(p, .62, 1), 16, .16, .34), 'stand': (lambda t: stood(t, 0), 24, 2.4, 0), 'alert': (lambda t: stood(t, 1), 24, 1.6, 0), 'nose': (nosing, 24, 1.5, 0), 'cling': (cling, 24, 1.8, 0),
}
