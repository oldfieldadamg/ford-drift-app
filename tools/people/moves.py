"""The movements: windows of the library's motion capture, some joined from two of them, some worked out (the marshal's flag).

Each is as long as a turn of its kind (CALM or STIRRED seconds) and the time in which it fades into the next; people pick one after the other by themselves, see app/src/world/person-shader.js.
A movement is kept as the turn of every bone from its rest, in the world, and the place of the hips. The places of the other joints follow from a skeleton, so the same movement fits children."""
import numpy as np

from read import NAMES, PARENT, SOURCE
from shape import BODY, TURN

CALM, STIRRED, FADE = 9.6, 6.0, .6  # seconds
RATE = {'calm': 5, 'stirred': 12}  # pictures a second that are kept
UP = [BODY.index(b) for b in BODY if b.split('.')[0] in ('chest', 'spine', 'neck', 'head', 'collar', 'arm', 'fore', 'hand', 'fingers', 'tips', 'thumb')]
ARMS = {s: [BODY.index(f'{b}.{s}') for b in ('collar', 'arm', 'fore', 'hand', 'fingers', 'tips', 'thumb')] for s in 'LR'}
SPINE, CHEST, HEAD, HIPS = (BODY.index(b) for b in ('spine', 'chest', 'head', 'hips'))
PARENTS = [BODY.index(NAMES[PARENT[NAMES.index(b)]]) if PARENT[NAMES.index(b)] >= 0 else -1 for b in BODY]


# Quaternions [..., 4], x y z w
def times(a, b):
    (ax, ay, az, aw), (bx, by, bz, bw) = np.moveaxis(a, -1, 0), np.moveaxis(b, -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)


def back(q):
    return q * [-1, -1, -1, 1]


def turned(q, v):
    return v + 2 * np.cross(q[..., :3], np.cross(q[..., :3], v) + q[..., 3:] * v)


def about(axis, angle):
    angle = np.asarray(angle, float)[..., None]
    return np.concatenate([np.sin(angle / 2) * np.asarray(axis, float), np.cos(angle / 2)], -1)


def quaternion(m):
    """From turning matrices [..., 3, 3]."""
    m = m / np.cbrt(np.linalg.det(m))[..., None, None]
    k = np.stack([np.stack([m[..., 0, 0] - m[..., 1, 1] - m[..., 2, 2], m[..., 0, 1] + m[..., 1, 0], m[..., 0, 2] + m[..., 2, 0], m[..., 2, 1] - m[..., 1, 2]], -1),
                  np.stack([m[..., 0, 1] + m[..., 1, 0], m[..., 1, 1] - m[..., 0, 0] - m[..., 2, 2], m[..., 1, 2] + m[..., 2, 1], m[..., 0, 2] - m[..., 2, 0]], -1),
                  np.stack([m[..., 0, 2] + m[..., 2, 0], m[..., 1, 2] + m[..., 2, 1], m[..., 2, 2] - m[..., 0, 0] - m[..., 1, 1], m[..., 1, 0] - m[..., 0, 1]], -1),
                  np.stack([m[..., 2, 1] - m[..., 1, 2], m[..., 0, 2] - m[..., 2, 0], m[..., 1, 0] - m[..., 0, 1], m[..., 0, 0] + m[..., 1, 1] + m[..., 2, 2]], -1)], -2)
    return np.linalg.eigh(k)[1][..., -1]


def near(q, to):
    return np.where((q * to).sum(-1, keepdims=True) < 0, -q, q)


def between(a, b, t):
    q = a + (near(b, a) - a) * t
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


class Move:
    """turn: [pictures, bones, 4], hips: [pictures, 3], at so many pictures a second."""
    def __init__(self, turn, hips, rate=15):
        turn = turn.copy()
        for i in range(1, len(turn)):
            turn[i] = near(turn[i], turn[i - 1])
        self.turn, self.hips, self.rate = turn, hips, rate

    def at(self, seconds):
        """Other pictures of it, at these times."""
        x = np.clip(np.asarray(seconds, float) * self.rate, 0, len(self.turn) - 1.001)
        i = x.astype(int)
        t = (x - i)[:, None]
        return Move(between(self.turn[i], self.turn[i + 1], t[..., None]), self.hips[i] + (self.hips[i + 1] - self.hips[i]) * t, self.rate)

    def window(self, start, long):
        return self.at(start + np.arange(int(long * self.rate) + 2) / self.rate)

    def held(self, start, end, long):
        """To and fro between two moments, slow at the ends."""
        t = np.arange(int(long * self.rate) + 2) / self.rate
        return self.at(start + (end - start) * (.5 - .5 * np.cos(np.pi * t / (end - start) * .7)))

    def then(self, other, fade=.4):
        n = int(fade * self.rate)
        t = np.linspace(0, 1, n + 2)[1:-1]
        return Move(np.concatenate([self.turn[:-n], between(self.turn[-n:], other.turn[:n], t[:, None, None]), other.turn[n:]]), np.concatenate([self.hips[:-n], self.hips[-n:] * (1 - t[:, None]) + other.hips[:n] * t[:, None], other.hips[n:]]), self.rate)

    def wearing(self, other, bones=UP):
        """These bones move as in another movement."""
        m = Move(self.turn, self.hips, self.rate)
        n = min(len(self.turn), len(other.turn))
        m.turn, m.hips = m.turn[:n].copy(), m.hips[:n]
        m.turn[:, bones] = other.turn[:n][:, bones]
        return Move(m.turn, m.hips, self.rate)

    def holding(self, other, moment, sides='LR', loose=0.):
        """The arms stay before the chest as they are at one moment of another movement, whatever the body does. loose: how much they still follow their own way."""
        pose, turn = other.at([moment]), self.turn.copy()
        for s in sides:
            ids = ARMS[s]
            kept = times(back(pose.turn[:1, [CHEST]]), pose.turn[:1, ids])
            turn[:, ids] = between(times(turn[:, [CHEST]], np.repeat(kept, len(turn), 0)), turn[:, ids], loose)
        return Move(turn, self.hips, self.rate)

    def joints(self, rest):
        """Places of all joints: [pictures, bones, 3]. rest: those at rest, [bones, 3]."""
        at = np.zeros((*self.turn.shape[:2], 3))
        at[:, HIPS] = self.hips
        for b, p in enumerate(PARENTS):
            if p >= 0:
                at[:, b] = at[:, p] + turned(self.turn[:, p], rest[b] - rest[p])
        return at


def from_file(path, rest):
    """A movement of the library, sampled by sample.py. rest: read.person()'s, of a person with this skeleton."""
    z = np.load(path)
    names, m = [str(n) for n in z['names']], z['m'].astype(float)
    ids = [names.index(f'Bip01 {SOURCE[b]}') for b in BODY]
    still = np.array([rest[NAMES.index(b)][:3, :3] for b in BODY])
    turn = m[:, ids, :3, :3] @ np.linalg.inv(still)
    return Move(quaternion(TURN @ turn @ TURN.T), m[:, ids[HIPS], :3, 3] @ TURN.T)


def reach(m, rest, side, to, pole, elbow):
    """One arm follows a path: the hand is at to [n, 3], and what it holds points along pole [n, 3]. elbow: the way it hangs."""
    arm, fore, hand = (BODY.index(f'{b}.{side}') for b in ('arm', 'fore', 'hand'))
    at, turn, n = m.joints(rest), m.turn.copy(), len(m.turn)
    a, b = np.linalg.norm(rest[fore] - rest[arm]), np.linalg.norm(rest[hand] - rest[fore])
    shoulder = at[:, arm]
    way = to - shoulder
    d = np.clip(np.linalg.norm(way, axis=1), .1, (a + b) * .985)
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    along = (a * a - b * b + d * d) / (2 * d)
    out = np.asarray(elbow, float) - way * (way @ np.asarray(elbow, float))[:, None]
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    bend = shoulder + way * along[:, None] + out * np.sqrt(np.maximum(a * a - along ** 2, 0))[:, None]
    end = shoulder + way * d[:, None]

    def aim(q, ids, was, now):
        """The least turn that brings one direction to another, for these bones."""
        c = np.cross(was, now)
        r = np.concatenate([c, 1 + (was * now).sum(1, keepdims=True)], 1)
        r /= np.linalg.norm(r, axis=1, keepdims=True)
        q[:, ids] = times(np.repeat(r[:, None], len(ids), 1), q[:, ids])
    unit = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
    below = [BODY.index(f'{b_}.{side}') for b_ in ('arm', 'fore', 'hand', 'fingers', 'tips', 'thumb')]
    aim(turn, below, unit(turned(turn[:, arm], np.tile(rest[fore] - rest[arm], (n, 1)))), unit(bend - shoulder))
    aim(turn, below[1:], unit(turned(turn[:, fore], np.tile(rest[hand] - rest[fore], (n, 1)))), unit(end - bend))
    # The hand turns with the forearm first, as far as that helps, and bends at the wrist for the rest
    f, now, want = unit(end - bend), unit(turned(turn[:, hand], np.tile(grip(rest, side)[1], (n, 1)))), unit(pole)
    flat = lambda v: v - f * (v * f).sum(1, keepdims=True)
    twist = np.unwrap(np.arctan2((np.cross(flat(now), flat(want)) * f).sum(1), (flat(now) * flat(want)).sum(1)))
    for ids, share in ((below[1:2], .5), (below[2:], 1)):
        turn[:, ids] = times(np.repeat(np.concatenate([np.sin(twist * share / 2)[:, None] * f, np.cos(twist * share / 2)[:, None]], 1)[:, None], len(ids), 1), turn[:, ids])
    aim(turn, below[2:], unit(turned(turn[:, hand], np.tile(grip(rest, side)[1], (n, 1)))), want)
    return Move(turn, m.hips, m.rate)


def grip(rest, side):
    """Where something long lies in a closed hand of a person at rest: (middle, direction to the thumb's side)."""
    hand, fingers, tips, thumb = (rest[BODY.index(f'{b}.{side}')] for b in ('hand', 'fingers', 'tips', 'thumb'))
    along = (fingers - hand) / np.linalg.norm(fingers - hand)
    across = thumb - hand
    across = across - along * (across @ along)
    across /= np.linalg.norm(across)
    palm = np.cross(along, across) * (-1 if side == 'R' else 1)  # out of the palm
    return fingers + along * .012 + palm * .025, across, palm, along


def fist(m, rest, side, much=1.35):
    """Closes the fingers of one hand around what it holds."""
    turn = m.turn.copy()
    hand, fingers, tips, thumb = (BODY.index(f'{b}.{side}') for b in ('hand', 'fingers', 'tips', 'thumb'))
    _, across, palm, along = grip(rest, side)
    axis = np.cross(along, palm)
    for b, a in ((fingers, much), (tips, much * 2)):
        turn[:, b] = times(turn[:, hand], np.tile(about(axis, a), (len(turn), 1)))
    turn[:, thumb] = times(turn[:, hand], np.tile(about(np.cross(across, palm), .75), (len(turn), 1)))  # over them
    return Move(turn, m.hips, m.rate)


def moves(folder, rest, sex):
    """{ name: [Move, 'calm' or 'stirred'] } for men (m) or women (f). rest: read.person()'s."""
    man, joints = sex == 'm', np.array([TURN @ rest[NAMES.index(b)][:3, 3] for b in BODY])
    clip = lambda name: from_file(f'{folder}/{sex}_{name}.npz', rest)
    long, short, out = CALM + FADE, STIRRED + FADE, {}
    calm = lambda name, m: out.__setitem__(name, [m, 'calm'])
    stirred = lambda name, m: out.__setitem__(name, [m, 'stirred'])
    still, shift, sit, crossed, photo, texts = (clip(c) for c in ('idle_neutral_01', 'idle_neutral_06', 'sit_chair_idle_neutral_01', 'sit_chair_idle_relaxed_01', 'take_picture', 'cell_phone_textmessage'))
    idle, legs = still.window(.6, long), sit.window(1 if man else 2, long)
    talk, talk2, listen = clip('gestic_talk_neutral_01').window(2, long), clip('gestic_talk_relaxed_01').window(3, long), clip('gestic_listen_neutral_01').window(10, long)
    # standing
    calm('idle', idle)
    calm('shift', shift.window(14, long))
    calm('look', clip('idle_look_around_01').then(clip('idle_look_around_02')).then(clip('idle_look_around_03')).window(0, long))
    calm('hips', clip('idle_waiting_01').window(*((9.2, long) if man else (18, long))))
    calm('folded', idle.holding(clip('idle_waiting_02'), 10.5) if man else clip('idle_neutral_03').window(4, long))
    calm('talk', talk)
    calm('talk2', talk2)
    calm('listen', listen)
    calm('laugh', clip('gestic_laugh_loud').window(1, long))
    calm('text', texts.window(9, long))
    calm('drink', clip('drink_drinking').window(4, long))
    calm('film', shift.window(3, long).holding(photo, 4))
    # moved by what happens
    c1, c2 = clip('cheer_01'), clip('cheer_02')
    stirred('cheer1', c1.window(2 if man else 1, short))
    stirred('cheer2', c2.window(1, short))
    stirred('cheer3', c2.window(8.2 if man else 7.6, short))
    stirred('cheer4', clip('cheer_04').window(.1, short))
    stirred('cheer5', clip('cheer_05').window(0, short))
    stirred('clap', clip('claphands_02').window(1.6 if man else 4, short))
    stirred('wave', clip('wave_02').window(0, short))
    stirred('filming', shift.window(8, short).holding(photo, 4))
    # sitting
    calm('sit', legs)
    calm('sitlean', sit.window(20.5 if man else 12, long))
    calm('sitcross', crossed.window(8 if man else 18, long))
    calm('sitlook', clip('sit_chair_idle_look_around').then(legs).window(0, long))
    calm('sittalk', legs.wearing(talk))
    calm('sitfilm', legs.wearing(idle).holding(photo, 4))
    calm('sittext', legs.wearing(idle).holding(texts, 14))
    stirred('sitclap', legs.window(1, short).wearing(clip('claphands_02').window(3 if man else 6, short)))
    stirred('sitcheer', legs.window(1, short).wearing(clip('cheer_04').window(.1, short)))
    stirred('sitcheer2', legs.window(1, short).wearing(c1.window(2 if man else 1, short)))
    stirred('sitfilming', legs.window(2, short).wearing(idle.window(1, short)).holding(photo, 4))
    # at work: marshals, photographers
    t = np.arange(len(idle.turn)) / 15
    down = np.tile([.26, .92, .3], (len(t), 1)) + .01 * np.stack([np.sin(t * .9), np.sin(t * 1.3), np.cos(t * .8)], 1)
    calm('flagdown', fist(reach(shift.window(3, long), joints, 'R', down, np.tile([.35, -.75, -.3], (len(t), 1)), [-.6, -1, .5]), joints, 'R'))
    # in the rain: an umbrella in the right hand, a little tilted, so that it is above the head
    for name, m in (('brolly', shift.window(3, long)), ('sitbrolly', legs.wearing(idle))):
        t = np.arange(len(m.turn)) / 15
        hand = m.joints(joints)[:, BODY.index('arm.R')] + [.25, -.17, -.07] + .012 * np.stack([np.sin(t * .7), np.sin(t * 1.1), np.cos(t * .6)], 1)
        calm(name, fist(reach(m, joints, 'R', hand, np.stack([-.2 + .03 * np.sin(t * .8), 1 + 0 * t, -.12 + .03 * np.cos(t * .5)], 1), [-.4, -1, .45]), joints, 'R'))
    base, t = shift.window(8, short), np.arange(int(short * 15) + 2) / 15
    beat = 2 * np.pi * t * 1.0
    wave = np.stack([.42 + .05 * np.cos(2 * beat), 1.34 + .06 * np.sin(2 * beat), .16 + .27 * np.sin(beat)], 1)
    pole = np.stack([.75 + 0 * t, .55 + .35 * np.sin(2 * beat + .6), .95 * np.sin(beat - .5)], 1)
    stirred('flagwave', fist(reach(base, joints, 'R', wave, pole, [-.3, -1, .7]), joints, 'R'))
    if man:  # the turns fit women too
        calm('radio', clip('cell_phone_talk_01').window(8, long))
        calm('kneel', clip('crouch_idle').held(.5, 6, long).wearing(out['film'][0]))
    return out


# What is in the hands during a movement (props.py): 1 before the eyes (phone, camera), 2 a phone to read, 3 a cup, 4 a radio, 5 a flag, 6 an umbrella
HOLDS = dict(film=1, filming=1, sitfilm=1, sitfilming=1, kneel=1, text=2, sittext=2, drink=3, radio=4, flagdown=5, flagwave=5, brolly=6, sitbrolly=6)
# How much they turn to the car, 0 to 1; from 1 on with the whole upper body. Everybody else .6
WATCH = dict(film=1, filming=1, sitfilm=1, sitfilming=1, kneel=1, text=0, sittext=0, look=.2, sitlook=.2, talk=.25, talk2=.25, sittalk=.25, listen=.25, laugh=.2, drink=.4, radio=.8, flagdown=.8, flagwave=.8)
# The mouth: up to .5 it talks, from there on it is open, 1 is a shout
MOUTH = dict(talk=.4, talk2=.5, sittalk=.4, laugh=.75, radio=.3, cheer1=.9, cheer2=1, cheer3=1, cheer4=1, cheer5=.9, wave=.7, clap=.6, sitclap=.6, sitcheer=1, sitcheer2=.9, flagwave=.55)


def kept(m, kind):
    """At the rate that is kept."""
    n = int(round(((CALM if kind == 'calm' else STIRRED) + FADE) * RATE[kind])) + 1
    return m.at(np.arange(n) / RATE[kind])
