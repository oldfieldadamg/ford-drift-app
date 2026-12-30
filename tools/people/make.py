"""Makes the people around the tracks: python3 tools/people/make.py <the Rocketbox library> <a folder for the sampled movements>  (pip install bpy meshoptimizer), about 2 min. With "moves" behind it only the movements and what hands hold.

The library: git clone --filter=blob:none --no-checkout https://github.com/microsoft/microsoft-rocketbox, then check out only the folders of cast.py and Assets/Animations: the whole is 10 GB.
Writes app/data/people/: people.json, a .bin and a .webp for each person, moves.bin and props.bin, props.webp. docs/people.md says how it all fits together."""
import gzip
import json
import os
import re
import subprocess
import sys

import bpy  # noqa: F401  first of all: it brings mathutils
import numpy as np
from PIL import Image

import cast
import dye
import moves as mv
import picture
import props
import read
import shape
from shape import BODY, TURN

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../../app/data/people')
BONES = 4096  # steps for a turn: 1/4096 is less than a tenth of a degree


def small(a):
    """Whole numbers as the difference to the one before, first all low bytes, then all high ones: that packs well."""
    a = np.asarray(a).astype(np.int64)
    d = np.diff(a, prepend=0)
    z = np.where(d < 0, -2 * d - 1, 2 * d)
    assert z.max(initial=0) < 65536
    return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()


def shapes(q, lists):
    """Points and the triangles of each level, as bytes. Read by unpack() in app/src/people/files.js."""
    out = b''
    at = np.round(q['at'] * 10000)
    for k in range(3):
        out += small(at[:, k])
    for k, n in ((0, picture.WIDE), (1, picture.HIGH)):
        out += small(np.round(q['uv'][:, k].clip(0, 1) * n * 32))
    share = np.round(q['share'] * 255)
    byte = lambda a: np.asarray(a).astype(np.uint8).tobytes()
    for k in range(3):
        out += np.round(q['normal'][:, k] * 127).astype(np.int8).tobytes()
    for k in range(3):
        out += byte(q['bones'][:, k])
    out += byte(share[:, 0]) + byte(share[:, 1]) + byte(q['part'] + 16 * q['face']) + byte(np.round(q['much'].clip(0, 1.275) * 200))
    for t in lists:
        out += small(t)
    return out


def tidy(q, lists):
    """Triangles in an order that is quick to draw and packs well."""
    new = []
    for t in lists:
        t = np.asarray(t, np.uint32)
        d = np.zeros_like(t)
        shape.mesh.optimize_vertex_cache(d, t, len(t), len(q['at']))
        new.append(d)
    return shape.used(q, new)


def one(library, name):
    who = cast.CAST[name]
    p = read.person(f'{library}/Assets/Avatars/{who["folder"]}')
    im, uv = picture.compose(p)
    q, lists = tidy(*shape.levels(p, uv, im))
    im, ref = dye.dyed(im, q, lists[0], who)
    q['uv'] = (np.floor(q['uv'] * [picture.WIDE, picture.HIGH] * 32) + .5) / [picture.WIDE * 32, picture.HIGH * 32]
    eyes = p['eyes'] @ TURN.T
    things = {k: v for k, v in props.worn(q, lists[0], eyes, who['cap']).items() if who['only'] is None and name not in ('fire', 'guard', 'plaid', 'denim') or k == 'shades'}
    data, wear = shapes(q, lists), {}
    for k, levels in things.items():
        wear[k] = []
        for a, t in levels:
            a, t = tidy(a, [t])
            wear[k].append([len(a['at']), len(t[0]), len(data)])
            data += shapes(a, t)
    open(f'{OUT}/{name}.bin', 'wb').write(gzip.compress(data, 9, mtime=0))
    Image.fromarray(im, 'RGBA').save(f'{OUT}/{name}.webp', quality=82, method=6, alpha_quality=80, exact=True)
    np.savez(f'{OUT}/{name}.npz', rest=p['rest'], eyes=eyes)
    return dict(like=who['like'], points=len(q['at']), levels=[len(t) for t in lists], light=[ref['top'], ref['legs']], wear=wear)


def together(folder, people):
    """The movements, what hands hold, and people.json."""
    rest, eyes, joints = {}, {}, {}
    for name, who in people.items():
        if not os.path.exists(f'{OUT}/{name}.npz'):
            continue
        z = np.load(f'{OUT}/{name}.npz')
        rest.setdefault(who['like'], z['rest'])
        eyes.setdefault(who['like'], z['eyes'])
        os.remove(f'{OUT}/{name}.npz')
    joints = {k: np.array([TURN @ r[read.NAMES.index(b)][:3, 3] for b in BODY]) for k, r in rest.items()}
    jaw = {k: TURN @ r[read.NAMES.index('jaw')][:3, 3] for k, r in rest.items()}
    all_ = {'m': mv.moves(folder, rest['m'], 'm'), 'f': mv.moves(folder, rest['f'], 'f')}
    for k, v in all_['m'].items():
        all_['f'].setdefault(k, v)
    order = sorted(all_['m'], key=lambda k: all_['m'][k][1] == 'stirred')  # calm ones first
    table, first, data = {}, 0, b''
    for name in order:
        kind = all_['m'][name][1]
        n = len(mv.kept(*all_['m'][name]).turn)
        table[name] = [first, n, int(kind == 'stirred'), mv.HOLDS.get(name, 0), mv.WATCH.get(name, .6), mv.MOUTH.get(name, 0)]
        first += n
    for sex in 'mf':
        kept = [mv.kept(*all_[sex][name]) for name in order]
        turn, hips = np.concatenate([k.turn for k in kept]), np.concatenate([k.hips for k in kept])
        turn = np.where(turn[..., 3:] < 0, -turn, turn)
        for b in range(len(BODY)):
            for k in range(3):
                data += small(np.round(turn[:, b, k] * BONES))
        for k in range(3):
            data += small(np.round(hips[:, k] * 4000))
    open(f'{OUT}/moves.bin', 'wb').write(gzip.compress(data, 9, mtime=0))
    data, held = b'', {}
    for like, j in joints.items():
        held[like] = {}
        for k, levels in props.held(all_['f' if like in ('f', 'girl') else 'm'], j).items():
            held[like][k] = []
            for a, t in levels:
                a, t = tidy(a, [t])
                held[like][k].append([len(a['at']), len(t[0]), len(data)])
                data += shapes(a, t)
    open(f'{OUT}/props.bin', 'wb').write(gzip.compress(data, 9, mtime=0))
    Image.fromarray(props.picture(), 'RGBA').save(f'{OUT}/props.webp', quality=88, method=6, exact=True)
    r = lambda a: np.round(a, 4).tolist()
    meta = dict(bones=BODY, parents=mv.PARENTS, rows=first, calm=[mv.CALM, mv.FADE, mv.RATE['calm']], stirred=[mv.STIRRED, mv.FADE, mv.RATE['stirred']], moves=table,
                skeletons={k: dict(moves='f' if k in ('f', 'girl') else 'm', joints=r(j), eyes=r(eyes[k]), jaw=r(jaw[k])) for k, j in joints.items()}, flags=props.FLAGS, held=held, people=dict(sorted(people.items())))
    text = json.dumps(meta, separators=(',', ':'))
    open(f'{OUT}/people.json', 'w').write(re.sub(r'(?<=\d)\.0(?=[,\]])', '', text) + '\n')


if __name__ == '__main__':
    library, folder, *rest = sys.argv[1:]
    os.makedirs(OUT, exist_ok=True)
    if rest == ['moves']:  # only the movements and what hands hold, 15 s; everybody stays as they are
        people = json.load(open(f'{OUT}/people.json'))['people']
        for name in {who['like']: name for name, who in people.items()}.values():
            p = read.person(f'{library}/Assets/Avatars/{cast.CAST[name]["folder"]}')
            np.savez(f'{OUT}/{name}.npz', rest=p['rest'], eyes=p['eyes'] @ TURN.T)
        together(folder, people)
    elif rest:  # one of four parts
        k, n = map(int, rest[0].split('/'))
        print('PEOPLE ' + json.dumps({name: one(library, name) for name in sorted(cast.CAST)[k::n]}))
    else:
        jobs = [subprocess.Popen([sys.executable, __file__, library, folder, f'{k}/4'], stdout=subprocess.PIPE, text=True) for k in range(4)]
        people = {}
        for j in jobs:
            text = j.communicate()[0]
            people |= json.loads(re.search('^PEOPLE (.*)$', text, re.M)[1])
        together(folder, people)
        for f in sorted(os.listdir(OUT)):
            print(f'{os.path.getsize(f"{OUT}/{f}") / 1024:7.1f} KB  {f}')
