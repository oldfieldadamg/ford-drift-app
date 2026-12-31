"""The driver: body, gloves, race suit, shoes and helmet into app/data/driver/. docs/driver.md says how it works.

    pip install bpy scipy pillow
    python3 tools/driver/make.py <base.json> <targets.npz> <folder> [glove shoe seat stand helmet pack]

The two files of the body are MakeHuman's (body.py says where they come from). Each part is made on its own and kept in <folder>; pack puts them together.
glove 40 s, shoe 10 s, seat and stand 2 min each (they can run at the same time), helmet 5 s, pack 10 s. The helmet's paint: helmet_paint.py.
"""
import gzip
import json
import os
import pickle
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'app', 'data', 'driver')
RADII = (.011, .0135, .016, .0185, .021, .024)  # m, the rims a grip is worked out for
PAINT = 1024


def body_of(base, targets):
    import body, rig
    b = body.load(base, targets)
    w, names = rig.weigh(b['points'], b['quads'], b['joints'])
    return dict(b, weights=w, names=names)


def corners(points, tris, uv, weights, extra=()):
    """Points that belong to one place in the picture each: returns points, uv, weights, tris."""
    key = np.concatenate([tris.reshape(-1, 1), np.round(uv.reshape(-1, 2) * 16384).astype(int)], 1)
    _, first, index = np.unique(key, axis=0, return_index=True, return_inverse=True)
    v = tris.reshape(-1)[first]
    return points[v], uv.reshape(-1, 2)[first], weights[v], index.reshape(-1, 3), v


def level(thing, bones, triangles=None):
    """One of the levels of detail as arrays, its directions from the whole surface."""
    import shape as S
    if triangles:
        thing = thing.copy(); thing.data = thing.data.copy()
        import bpy
        bpy.context.scene.collection.objects.link(thing)
        S.decimate(thing, triangles)
    p, t, uv, w = S.read(thing, len(bones))
    n = S.normals(p, t)
    p2, uv, w, t2, v = corners(p, t, uv, w)
    return dict(p=p2, n=n[v], uv=uv, w=w, t=t2)


def make(kind, body, folder):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if kind == 'glove':
        import gloves
        g = gloves.build(body)
        out = dict(names=g['names'], near=level(g['thing'], g['names']), mid=level(g['thing'], g['names'], 1100), pictures=g['pictures'][:2], paints={'glove': g['pictures'][2]}, matrices=[g['matrices'][n] for n in g['names']])
    elif kind == 'shoe':
        import shoes
        g = shoes.build(body)
        out = dict(names=g['names'], near=level(g['thing'], g['names']), mid=level(g['thing'], g['names'], 420), pictures=g['pictures'][:2], paints={'shoe': g['pictures'][2]}, matrices=[np.eye(4) for _ in g['names']])
    elif kind in ('seat', 'stand'):
        import suit
        g = suit.build(body, kind, paints=kind == 'stand')
        out = dict(names=g['names'], near=level(g['thing'], g['names']), pictures=g['pictures'], matrices=g['driver'].matrices(g['names']), paints={f'suit-{k}': v for k, v in g['paints'].items()} if kind == 'stand' else {})
        if kind == 'seat': out['mid'] = level(g['thing'], g['names'], 3600)
    elif kind == 'helmet':
        import helmet
        out = dict(near=helmet.build('near'), far=helmet.build('far'))
    pickle.dump(out, open(os.path.join(folder, f'{kind}.pickle'), 'wb'))


def soft(picture, size):
    """A paint picture at its final size, edges as slopes of about two dots, which the shader draws sharp again at any distance."""
    from scipy.ndimage import gaussian_filter
    k = picture.shape[0] // size
    a = picture[:, :, :3].reshape(size, k, size, k, 3).mean((1, 3)) if k > 1 else picture[:, :, :3]
    return gaussian_filter(a, (.6, .6, 0))


def save(name, a, **how):
    from PIL import Image
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, name), method=6, **how)


def pack(body, folder):
    import pose, rig
    load = lambda k: pickle.load(open(os.path.join(folder, f'{k}.pickle'), 'rb'))
    blocks, into = {'near': [], 'far': []}, 'near'  # two files: what is only seen from close by, and the rest
    G = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])  # to the game's axes: forward, up, right; ten units are a metre

    def put(a):
        b = np.ascontiguousarray(a).tobytes(); b += b'\0' * (-len(b) % 4)
        at = sum(map(len, blocks[into])); blocks[into].append(b)
        return at

    def part(m, level):
        nonlocal into
        into = 'near' if level == 'near' else 'far'
        p = m['p'] @ G.T * 10
        c = (p.min(0) + p.max(0)) / 2; sc = np.abs(p - c).max() / 32767
        out = dict(near=int(level == 'near'), v=len(p), t=len(m['t']), c=np.round(c, 5).tolist(), sc=float(f'{sc:.6g}'), pos=put(np.round((p - c) / sc).astype('<i2')), nor=put(np.round(m['n'] @ G.T * 127).astype('i1')), idx=put(m['t'].astype('<u2')))
        if m.get('uv') is not None: out['uv'] = put(np.round(np.clip(np.stack([m['uv'][:, 0], 1 - m['uv'][:, 1]], 1), 0, 1) * 65535).astype('<u2'))
        if m.get('w') is not None:
            all_ = np.pad(m['w'], ((0, 0), (0, max(0, 4 - m['w'].shape[1]))))
            best = np.argsort(-all_, 1, kind='stable')[:, :4]
            w = np.take_along_axis(all_, best, 1); w = w / w.sum(1, keepdims=True)
            k = np.floor(w * 255).astype(int); k[:, 0] += 255 - k.sum(1)
            out['bone'], out['weight'] = put(best.astype('u1')), put(k.astype('u1'))
        for key in ('col', 'shade'):
            if m.get(key) is not None: out[key] = put(m[key])
        return out

    def matrix(m):
        """Bare body to pose, for the game: a turn as a quaternion and what is added, in units."""
        from scipy.spatial.transform import Rotation as Rot
        q = Rot.from_matrix(G @ m[:3, :3] @ G.T).as_quat()
        return [round(float(v), 6) for v in (*q, *(G @ m[:3, 3] * 10))]

    joints = body['joints']
    list_ = rig.bones(joints)
    at = lambda v: [round(float(x), 5) for x in G @ np.asarray(v) * 10]
    way = lambda v: [round(float(x), 6) for x in G @ np.asarray(v)]
    o, H, fingers = pose.hand(joints)
    shape = lambda g: [[round(float(v), 4) for v in (*g[k][0], g[k][1], g[k][2])] for k in range(5)]
    grips, slanted = [], []
    for r in RADII:
        for all_, slant in ((grips, 0), (slanted, pose.SLANT)):
            g, c, u = pose.grip(joints, r, slant=slant)
            all_.append(dict(r=round(r * 10, 4), middle=at(c), along=way(u), fingers=shape(g)))
    g, c = pose.knob(joints)
    knob = dict(r=round(pose.KNOB * 10, 4), middle=at(c), fingers=shape(g))
    meta = dict(
        bones=[dict(name=n[6:], parent=p and p[6:], at=at(h), end=at(t)) for n, p, h, t in list_], eye=at((joints['l-eye'] + joints['r-eye']) / 2),
        hand=dict(axes=[way(v) for v in H], fingers=[dict(at=[at(h) for h in heads[:3]], back=[way(a[1]) for a in axes], hinge=[way(a[2]) for a in axes], along=way(axes[0][0])) for heads, axes in fingers], grips=grips, slanted=slanted, knob=knob,
                  relaxed=[[*map(float, b), float(a), float(c)] for b, a, c in (pose.RELAXED[k] for k in range(5))]),
        poses={}, parts={}, helmet={})
    seated = pose.seated(list_, joints, __import__('suit').WHEEL)[0]
    for name, d in (('seat', seated), ('stand', pose.standing(list_, joints))): meta['poses'][name] = [matrix(d.m[n[0]]) for n in list_]
    for kind in ('glove', 'shoe', 'seat', 'stand'):
        k = load(kind)
        meta['parts'][kind] = dict(bones=[n[6:] for n in k['names']], bind=[matrix(m) for m in k['matrices']], **{l: part(k[l], l) for l in ('near', 'mid') if l in k})
        normal, shade = k['pictures']
        sheets = [normal[:, :, 0], normal[:, :, 1], shade[:, :, 0]]
        save(f'{kind}-relief.webp', np.concatenate(sheets), quality=80)
        if kind in ('seat', 'glove'): save(f'{kind}-relief-small.webp', np.concatenate([a.reshape(len(a) // 2, 2, -1, 2).mean((1, 3)) for a in sheets]), quality=80)  # for phones, and behind windows
        for name, a in k['paints'].items(): save(f'{name}.webp', soft(a, min(PAINT, a.shape[0])), lossless=True, quality=100)
    k = load('helmet')
    kinds = ['paint', 'rubber', 'metal', 'cloth', 'plastic', 'skin', 'eye', 'hair']
    for l in ('near', 'far'):
        meta['helmet'][l] = []
        for q in k[l]:
            m = dict(p=q['points'], n=q['normals'], t=q['tris'], uv=q['uv'])
            count = len(q['points'])
            if q.get('color') is not None: m['col'] = np.round(np.clip(np.broadcast_to(q['color'], (count, 3)), 0, 1) * 255).astype('u1')
            if q.get('shade') is not None: m['shade'] = np.round(np.clip(np.broadcast_to(q['shade'], (count,)), 0, 1) * 255).astype('u1')
            piece = dict(name=q['name'], **part(m, l))
            if q.get('kind') is not None:
                kind = np.broadcast_to(np.asarray(q['kind']), (count,))
                piece['kind'] = put(np.array([kinds.index(x) for x in kind]).astype('u1'))
            meta['helmet'][l].append(piece)
    meta['kinds'] = kinds
    for name, b in (('driver-near', blocks['near']), ('driver', blocks['far'])): open(os.path.join(OUT, f'{name}.bin'), 'wb').write(gzip.compress(b''.join(b), 9, mtime=0))
    json.dump(meta, open(os.path.join(OUT, 'driver.json'), 'w'), separators=(',', ':'))
    for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)))
    print({k: {l: (v[l]['v'], v[l]['t']) for l in ('near', 'mid') if l in v} for k, v in meta['parts'].items()}, {l: [(q['name'], q['v'], q['t']) for q in v] for l, v in meta['helmet'].items()})


if __name__ == '__main__':
    base, targets, folder, *kinds = sys.argv[1:]
    b = body_of(base, targets)
    for kind in kinds or ('glove', 'shoe', 'seat', 'stand', 'helmet', 'pack'): pack(b, folder) if kind == 'pack' else make(kind, b, folder)
