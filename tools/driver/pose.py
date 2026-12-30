"""Hands that close around a steering wheel: the joints' axes, how far each finger bends until it touches the rim, and the skin that follows.

A bone's turn is given around its own joint in the axes of the bare body, so a point goes through M(bone) = M(parent) * turn around the joint. The game does the same."""
import numpy as np
from scipy.optimize import minimize
from scipy.spatial.transform import Rotation as Rot

unit = lambda v: v / np.linalg.norm(v)


def hand(joints, side='l'):
    """Origin and axes of a hand: x to the fingers, y out of its back, z to the thumb on a left hand, and the axes of each finger's three bones: x along the bone, y to the nail, z the hinge. Bending by a is a turn of -a around z."""
    at = lambda k, i: joints[f'{side}-finger-{k + 1}-{i + 1}']
    o = joints[f'{side}-hand']
    x = unit((at(2, 0) + at(1, 0)) / 2 - o)
    z = at(1, 0) - at(4, 0)
    z = unit(z - x * (z @ x))
    y = np.cross(z, x)
    H = np.array([x, y, z])
    back = {0: unit(np.array([-.25, .42, .87])) @ H, 1: unit(np.array([0, 1, -.12])) @ H, 2: y, 3: unit(np.array([0, 1, .1])) @ H, 4: unit(np.array([0, 1, .22])) @ H}  # the nails point apart; the thumb's from the shape of its tip
    fingers = []
    for k in range(5):
        heads, axes = np.array([at(k, i) for i in range(4)]), []
        for i in range(3):
            u = unit(heads[i + 1] - heads[i])
            n = unit(back[k] - u * (back[k] @ u))
            axes.append(np.array([u, n, np.cross(u, n)]))
        fingers.append((heads, axes))
    return o, H, fingers


def about(point, turn):
    m = np.eye(4); m[:3, :3] = turn; m[:3, 3] = point - turn @ point
    return m


def finger(heads, axes, bends, aside=0, roll=0):
    """The matrices of a finger's three bones. aside turns it at the knuckle towards the thumb, roll around itself."""
    out, m = [], np.eye(4)
    for i in range(3):
        x, y, z = axes[i]
        t = Rot.from_rotvec(z * -bends[i])
        if i == 0: t = Rot.from_rotvec(y * -aside) * Rot.from_rotvec(x * roll) * t
        m = m @ about(heads[i], t.as_matrix())
        out.append(m)
    return out


def ends(heads, matrices):
    return [((m @ [*heads[i], 1])[:3], (m @ [*heads[i + 1], 1])[:3]) for i, m in enumerate(matrices)]


RING = .172  # m, half a steering wheel


def arc(c, u, hub):
    """The middle of the rim beside the hand, a piece of the steering wheel's circle: points from 9 cm below the hand to 14 cm above."""
    s = np.arange(-.09, .1401, .005)[:, None] / RING
    return c + u * RING * np.sin(s) + hub * RING * (1 - np.cos(s))


def away(a, b, line):
    """Smallest distance of the piece a to b from that line."""
    d = b - a
    t = np.clip((line - a) @ d / max(d @ d, 1e-12), 0, 1)
    return np.min(np.linalg.norm(a + d * t[:, None] - line, axis=1))


THICK = [[.0125, .0115, .0112], [.0112, .0100, .0080], [.0112, .0100, .0080], [.0106, .0094, .0077], [.0098, .0080, .0066]]  # m, half a finger with its glove, from the middle of the bone to the inside
LIMIT = np.radians([[50, 60, 75], [88, 105, 70], [88, 105, 70], [90, 105, 70], [92, 105, 70]])
ASIDE = np.radians([0, 1, 8, 15, 21])  # the fingers of the bare body stand apart


SLANT = np.radians(26)
ACROSS = np.radians([[50, 60, 75], [88, 105, 70], [60, 105, 70], [52, 80, 40], [45, 78, 35]])  # how far each joint bends then: the rim lies closer to the wrist than the last fingers' knuckles, and they close around it with their middle joints


def grip(joints, radius, side='l', slant=0.):
    """How the left hand holds a tube of this radius: {finger: (bends, aside, roll)} and the tube's middle and direction. slant: the tube lies across the palm like a hammer's handle (0) or runs from the root of the first finger to the heel of the hand (SLANT), as a driver holds a wheel whose rim nearly points along the forearm."""
    o, H, fingers = hand(joints, side)
    u = Rot.from_rotvec(np.array([0, slant, 0])).apply(unit(np.array([.3, .1, .95]))) @ H
    c = o + np.array([.105 - .012 * slant / SLANT, -.0165 - radius, -.014 + .006 * slant / SLANT]) @ H
    face = np.array([-.92, -.3, 0]) @ H
    face = unit(face - u * (face @ u))  # the side of the rim that looks at the driver
    hub = np.cross(face, u)
    if hub @ H[1] > 0: hub = -hub  # the wheel's middle lies on the side of the palm
    line = arc(c, u, hub)
    most = LIMIT + (ACROSS - LIMIT) * slant / SLANT
    out = {}
    for k in range(1, 5):
        heads, axes = fingers[k]
        bends = [0., 0., 0.]
        for i in range(3):
            for b in np.radians(np.arange(0 if i else -25, 120, .5)):
                if b > most[k][i]: break
                bends[i] = b
                a, e = ends(heads, finger(heads, axes, bends, ASIDE[k]))[i]
                if away(a + (e - a) * .4, e, line) <= radius + THICK[k][i] - (.0025 if k > 2 else 0): break
            if i == 2: bends[2] = min(bends[2], .75 * bends[1] + .1)
        out[k] = (bends, ASIDE[k], 0.)
    heads, axes = fingers[0]

    k = np.argmin(np.abs(np.arange(-.09, .1401, .005) - .072))
    rest = line[k] + unit(face - hub * .3) * (radius + THICK[0][2])  # the thumb lies along the side that looks at the driver, and goes with the curve of the wheel
    lie = unit(line[k + 2] - line[k - 2])

    def cost(v):
        m = finger(heads, axes, v[:3], v[3], v[4])
        e, r, total = ends(heads, m), radius, 0
        for i in range(3):
            total += 4e4 * max(0, r + THICK[0][i] - away(*(e[i] if i else (e[i][0] * .5 + e[i][1] * .5, e[i][1])), line)) ** 2
        mid = (e[2][0] + e[2][1] * 2) / 3
        total += 600 * np.sum((mid - rest) ** 2)
        total += .6 * (1 - m[2][:3, :3] @ axes[2][1] @ face) + 1.2 * (1 - unit(e[2][1] - e[2][0]) @ lie)
        return total + .05 * (v[0] - .1) ** 2 + .05 * (v[1] - .35) ** 2 + .06 * (v[2] - .15) ** 2 + .12 * v[3] ** 2 + .2 * v[4] ** 2

    best = min((minimize(cost, [a, .3, .3, b, 0], bounds=[(-.7, .8), (0, .9), (-.2, 1.2), (-.7, .7), (-.5, .5)]) for a in (0, .4) for b in (-.3, 0, .3)), key=lambda r: r.fun).x
    out[0] = (list(best[:3]), best[3], best[4])
    return out, c, u


KNOB = .0245  # m, half the ball on a gear lever


def knob(joints, side='l'):
    """How the left hand lies on the ball of a gear lever, the palm on top of it and the fingers over its front: {finger: (bends, aside, roll)} and the ball's middle."""
    o, H, fingers = hand(joints, side)
    c = o + np.array([.088, -.0175 - KNOB, .002]) @ H
    line = c + np.linspace(-.02, .02, 9)[:, None] * H[2]  # as wide as the fingers that lie on it
    out = {}
    for k in range(1, 5):
        heads, axes = fingers[k]
        bends = [0., 0., 0.]
        for i, most in enumerate(np.radians([[34, 58, 34], [38, 66, 38], [42, 68, 40], [48, 62, 42]][k - 1])):
            for b in np.arange(0, most, .01):
                bends[i] = b
                a, e = ends(heads, finger(heads, axes, bends, ASIDE[k] * .7))[i]
                if away(a + (e - a) * .4, e, line) <= KNOB + THICK[k][i]: break
        out[k] = (bends, ASIDE[k] * .7, 0.)
    heads, axes = fingers[0]
    rest, lie = c + unit(np.array([.45, -.3, .85]) @ H) * (KNOB + THICK[0][2]), unit(np.array([.8, -.5, -.35]) @ H)  # the thumb goes around the ball's side, forward and down

    def cost(v):
        e = ends(heads, finger(heads, axes, v[:3], v[3], v[4]))
        total = sum(4e4 * max(0, KNOB + THICK[0][i] - away(*(e[i] if i else (e[i][0] * .5 + e[i][1] * .5, e[i][1])), c[None])) ** 2 for i in range(3))
        return total + 600 * np.sum(((e[2][0] + e[2][1]) / 2 - rest) ** 2) + 1.2 * (1 - unit(e[2][1] - e[2][0]) @ lie) + .05 * (v[0] - .1) ** 2 + .05 * (v[1] - .35) ** 2 + .06 * (v[2] - .25) ** 2 + .12 * v[3] ** 2 + .2 * v[4] ** 2

    best = min((minimize(cost, [a, .3, .3, b, 0], bounds=[(-.7, .8), (0, .9), (-.2, 1.2), (-.7, .7), (-.5, .5)]) for a in (0, .4) for b in (-.3, 0, .3)), key=lambda r: r.fun).x
    out[0] = (list(best[:3]), best[3], best[4])
    return out, c


def follow(points, normals, weights, matrices):
    """Dual quaternions, which keep a bent finger round. weights: (n, bones), matrices in the same order."""
    q = np.array([Rot.from_matrix(m[:3, :3]).as_quat() for m in matrices])[:, [3, 0, 1, 2]]
    q[(q @ q[0]) < 0] *= -1
    t = np.array([m[:3, 3] for m in matrices])
    w, x, y, z = q.T
    a, b, c = t.T
    d = .5 * np.stack([-a * x - b * y - c * z, a * w + b * z - c * y, -a * z + b * w + c * x, a * y - b * x + c * w], 1)
    r, e = weights @ q, weights @ d
    n = np.linalg.norm(r, axis=1, keepdims=True)
    r, e = r / n, e / n
    turn = Rot.from_quat(r[:, [1, 2, 3, 0]])
    rw, rv, ew, ev = r[:, :1], r[:, 1:], e[:, :1], e[:, 1:]
    return turn.apply(points) + 2 * (rw * ev - ew * rv + np.cross(rv, ev)), turn.apply(normals)


# --- the whole driver ---

def carry(m, point): return (m @ [*point, 1])[:3]


def turn_to(a, b):
    """The shortest turn that takes direction a to b."""
    a, b = unit(a), unit(b)
    v, c = np.cross(a, b), a @ b
    return np.eye(3) if np.linalg.norm(v) < 1e-9 else Rot.from_rotvec(unit(v) * np.arctan2(np.linalg.norm(v), c)).as_matrix()


class Driver:
    """The skeleton of rig.bones() as matrices that take the bare body to a pose. Turns are given in the body's axes (x forward, y left, z up), around the joint where it is now."""

    def __init__(self, list_):
        self.names = [b[0] for b in list_]
        self.parent = {b[0]: b[1] for b in list_}
        self.head = {b[0]: np.array(b[2]) for b in list_}
        self.tail = {b[0]: np.array(b[3]) for b in list_}
        self.m = {n: np.eye(4) for n in self.names}

    def below(self, name):
        out = [name]
        for n in self.names:
            if self.parent[n] in out: out.append(n)
        return out

    def at(self, name): return carry(self.m[name], self.head[name])

    def end(self, name): return carry(self.m[name], self.tail[name])

    def turn(self, name, matrix):
        t = about(self.at(name), matrix)
        for n in self.below(name): self.m[n] = t @ self.m[n]

    def bend(self, name, pitch=0, roll=0, yaw=0):
        """Degrees: pitch forward and down, roll to the driver's right, yaw to the left."""
        self.turn(name, Rot.from_euler('zxy', [yaw, roll, pitch], degrees=True).as_matrix())

    def move(self, by):
        for n in self.names: self.m[n] = about(np.zeros(3), np.eye(3)) @ self.m[n]; self.m[n][:3, 3] += by

    def reach(self, upper, lower, last, target, pole):
        """Two bones to a target, the joint between them pointing to where pole says."""
        a, e, w = self.at(upper), self.at(lower), self.at(last)
        l1, l2 = np.linalg.norm(e - a), np.linalg.norm(w - e)
        d = target - a
        long = min(np.linalg.norm(d), (l1 + l2) * .999)
        d = unit(d)
        side = unit(pole - d * (pole @ d))
        c = (l1 ** 2 + long ** 2 - l2 ** 2) / (2 * l1 * long)
        elbow = a + d * l1 * c + side * l1 * np.sqrt(max(0, 1 - c * c))
        self.turn(upper, turn_to(e - a, elbow - a))
        self.turn(lower, turn_to(self.at(last) - self.at(lower), a + d * long - self.at(lower)))

    def matrices(self, names=None): return [self.m[n] for n in (names or self.names)]


def hold(driver, joints, side, centre, tangent, facing, radius=.0155):
    """A hand on the rim: its middle there, the direction of the rim to the thumb, and the side of the rim that looks at the driver. The hand turns around the rim so far that the wrist stays as straight as it can."""
    S = side.upper()
    o, H, fingers = hand(joints, 'l')
    g, c, u = grip(joints, radius)
    if side == 'r': flip = np.array([1, -1, 1]); o, c, u, H = o * flip, c * flip, u * flip, H * flip
    n = f'Bip01 {S} '
    s = driver.at(n + 'UpperArm')
    best = None
    face = unit(facing - tangent * (facing @ tangent))
    # the hand's axes at the rim: u lies on the tangent; the side of the hand's own rim that faces the driver starts at "facing"
    mine = unit(-H[0] - u * (-H[0] @ u))
    from_ = np.array([u, mine, np.cross(u, mine)]).T
    for a in np.radians(np.arange(-70, 71, 5)):
        f = Rot.from_rotvec(tangent * a).as_matrix() @ face
        R = np.array([tangent, f, np.cross(tangent, f)]).T @ from_.T
        wrist = centre + R @ (o - c)
        elbow = s + (wrist - s) * .5 + np.array([0, .1 if side == 'l' else -.1, -.16])
        cost = np.degrees(np.arccos(np.clip(unit(wrist - elbow) @ (R @ H[0]), -1, 1))) + abs(np.degrees(a)) * .12
        if best is None or cost < best[0]: best = (cost, R, wrist)
    _, R, wrist = best
    return g, R, wrist


def seated(list_, joints, eye_to_wheel=(.55, 0, -.30), ring=.178, tilt=24, recline=20):
    """At the wheel, hands at a quarter to three. Returns the driver, the middle of the wheel and its axes (across, up, to the driver)."""
    d = Driver(list_)
    d.bend('Bip01 Pelvis', -recline - 14)
    d.bend('Bip01 Spine', 8); d.bend('Bip01 Spine1', 6); d.bend('Bip01 Spine2', 4)
    d.bend('Bip01 Neck', recline * .5); d.bend('Bip01 Head', recline * .5 - 4)
    for s, y in (('L', 1), ('R', -1)):
        n = f'Bip01 {s} '
        hip = d.at(n + 'Thigh')
        d.reach(n + 'Thigh', n + 'Calf', n + 'Foot', hip + np.array([.74, .06 * y, -.16]), np.array([.1, .16 * y, 1.]))
        toe = d.end(n + 'Foot') - d.at(n + 'Foot')
        d.turn(n + 'Foot', turn_to(toe, np.array([.72, .03 * y, .30])))
    eye = carry(d.m['Bip01 Head'], np.mean([joints['l-eye'], joints['r-eye']], 0)) if 'l-eye' in joints else carry(d.m['Bip01 Head'], d.tail['Bip01 Head'])
    t = np.radians(tilt)
    axis = np.array([-np.cos(t), 0, np.sin(t)])  # out of the wheel, to the driver
    up = np.array([np.sin(t), 0, np.cos(t)])
    middle = eye + np.array(eye_to_wheel)
    for s, y in (('l', 1), ('r', -1)):
        n = f'Bip01 {s.upper()} '
        d.bend(n + 'Clavicle', 0, 4 * -y, -10 * y)
        g, R, wrist = hold(d, joints, s, middle + np.array([0, y, 0]) * ring, up, axis)
        d.reach(n + 'UpperArm', n + 'Forearm', n + 'Hand', wrist, np.array([-.1, .55 * y, -1.]))
        place(d, joints, s, g, R, wrist)
    return d, eye, middle, (np.array([0, 1, 0]), up, axis)


def place(d, joints, s, g, R, wrist):
    """Turns the hand at the end of the arm into R (from the bare body), its share of the twist into the forearm, and closes the fingers."""
    n = f'Bip01 {s.upper()} '
    now = d.m[n + 'Forearm'][:3, :3]
    along = unit(d.at(n + 'Hand') - d.at(n + 'Forearm'))
    q = Rot.from_matrix(R @ now.T).as_quat()
    twist = 2 * np.arctan2(q[:3] @ along, q[3])
    twist = (twist + np.pi) % (2 * np.pi) - np.pi
    d.turn(n + 'ForeTwist', Rot.from_rotvec(along * twist * .75).as_matrix())
    d.turn(n + 'Hand', R @ d.m[n + 'Hand'][:3, :3].T)
    flip = np.diag([1, -1, 1, 1.]) if s == 'r' else np.eye(4)
    for k, (heads, axes) in enumerate(hand(joints, 'l')[2]):
        for i, m in enumerate(finger(heads, axes, *g[k])): d.m[f'{n}Finger{k}{i or ""}'] = d.m[n + 'Hand'] @ flip @ m @ flip
    return twist


RELAXED = {0: ((.15, .25, .3), 0, 0), 1: ((.42, .5, .3), 0, 0), 2: ((.5, .6, .35), .1, 0), 3: ((.55, .65, .4), .16, 0), 4: ((.6, .65, .4), .22, 0)}


def standing(list_, joints):
    """On both feet, a little more on the left one, arms at the sides."""
    d = Driver(list_)
    feet = {s: d.at(f'Bip01 {s} Foot') for s in 'LR'}
    d.move(np.array([0, .014, -.006]))
    d.bend('Bip01 Pelvis', 0, -1.6, -3); d.bend('Bip01 Spine', 0, 1.4, 1.5); d.bend('Bip01 Spine1', 2, 1.4, 1.5); d.bend('Bip01 Spine2', 2, .6, 0); d.bend('Bip01 Head', -2, 0, 4)
    for s, y in (('L', 1), ('R', -1)):
        n = f'Bip01 {s} '
        foot = d.m[n + 'Foot'][:3, :3].copy()
        d.reach(n + 'Thigh', n + 'Calf', n + 'Foot', feet[s] + np.array([.0 if y > 0 else .05, -.02 * y, 0]), np.array([1, .18 * y, 0.]))
        d.turn(n + 'Foot', Rot.from_euler('z', y * (6 if y > 0 else 14), degrees=True).as_matrix() @ np.linalg.inv(d.m[n + 'Foot'][:3, :3]))
        d.bend(n + 'Clavicle', 0, 3 * y, 0)
        d.turn(n + 'UpperArm', turn_to(d.at(n + 'Forearm') - d.at(n + 'UpperArm'), np.array([-.06, .25 * y, -1])))
        d.turn(n + 'Forearm', turn_to(d.at(n + 'Hand') - d.at(n + 'Forearm'), np.array([.30, .06 * y, -1])))
        o, H, _ = hand(joints, 'l')
        x = unit(np.array([.26, -.02 * y, -1])); z = np.array([1, -.55 * y, 0]); z = unit(z - x * (z @ x))
        H = H * np.array([1, y, 1])
        R = np.array([x, np.cross(z, x) * y, z]).T @ H
        place(d, joints, s.lower(), RELAXED, R, None)
    return d
