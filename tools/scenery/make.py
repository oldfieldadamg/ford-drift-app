"""Our own scenery models, made in Blender from code: the desert and the racetracks of each region. Nothing is traced from another pack; the photos that they follow are listed in docs/own-scenery.md.

    pip install bpy                                    # Blender 5.3 without its window, 430 MB
    python3 tools/scenery/make.py [--blend=file.blend] [set ...]  # writes app/data/scenery/<set>.bin and .json, about a minute; --blend also saves the models to look at

A .bin, packed with gzip: places along x, y and z, then the corners of the triangles (each uint16, as steps from the one before, all low bytes and then all high bytes), then directions x, y, z (int8), red, green, blue and material (uint8).
The .json: for each model reach (metres of the largest number in `places`, which is `fine`), wide (from and to along x and z), boxes and rounds (what stops a car), cloth (flags and signs, with pictures from cloths.py). Its axes are the game's: y up, and Blender's front, -y, is +z.
"""
import gzip
import json
import math
import os
import sys
import time
from multiprocessing import Pool

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

import sets
from shapes import KINDS, clamp

OUT = os.path.join(HERE, '..', '..', 'app', 'data', 'scenery')
FINE = 4095  # steps from the middle of a model to its far end: 1 cm for a cliff
RAYS = [V((math.sqrt(1 - z * z) * math.cos(k * 2.399963), math.sqrt(1 - z * z) * math.sin(k * 2.399963), z)) for k in range(26) for z in [1 - (k + .5) / 13]]

def finish(p, rough):
    """Points with directions, and how much sky each one sees, as in a real corner or crack. rough: fewer rays, for looking at it."""
    tris = []  # (corners, colours, material, smooth, normal, normal of the face)
    key = lambda q: (round(q.x, 4), round(q.y, 4), round(q.z, 4)); known = set()
    for pts, colours, kind, smooth, normal in p.faces:
        same = frozenset(key(q) for q in pts)
        if same in known: n = (pts[1] - pts[0]).cross(pts[2] - pts[0]).normalized(); pts = [q + n * .015 for q in pts]  # the back of a canvas: a little behind its front, or both fight for the same pixels
        known.add(same)
        for i in range(1, len(pts) - 1):
            q = [pts[0], pts[i], pts[i + 1]]; n = (q[1] - q[0]).cross(q[2] - q[0])
            if n.length > 1e-9: tris.append((q, [colours[0], colours[i], colours[i + 1]], kind, smooth, normal, n))
    round_ = {}
    for t in tris:
        if t[3]:
            for q in t[0]: round_.setdefault(key(q), []).append(t[5])
    reach = max(max(abs(c) for c in q) for t in tris for q in t[0]); low = min(q.z for t in tris for q in t[0]); high = max(q.z for t in tris for q in t[0])
    tree = BVHTree.FromPolygons([q for t in tris for q in t[0]], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(len(tris))]); far = max(.4, min(9, (high - low) * .35)); seen = {}
    def light(q, n):
        k = key(q) + (round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if k not in seen:
            at, open_, all_ = q + n * .012 * far, 0, 0
            for d in RAYS[::2] if rough else RAYS:
                w = d.dot(n)
                if w <= .05: d = -d; w = -w
                if w <= .05: continue
                all_ += w; hit = tree.ray_cast(at, d, far)[3]; ground = at.z / -d.z if d.z < 0 and at.z > 0 else 1e9
                open_ += w * (min(1, hit / far) ** .7 if hit else 1) * (.55 + .45 * min(1, ground / far) if ground < far else 1)
            seen[k] = open_ / all_ if all_ else 1
        return seen[k]
    points, index, order = [], [], {}
    for q, colours, kind, smooth, normal, own in tris:
        face = own.normalized(); three = []
        for c, colour in zip(q, colours):
            n = V(normal) if normal else sum((o for o in round_[key(c)] if o.normalized().dot(face) > .6), V()).normalized() if smooth else face
            a = light(c, n); k = .8 + .2 * a if kind == 'leaf' else .34 + .66 * a
            v = (*(round(x / reach * FINE) for x in (c.x, c.z, -c.y)), *(round(x * 31) * 4 for x in (n.x, n.z, -n.y)), *(round(clamp(x * k) * 63) * 4 for x in colour), KINDS[kind])
            if v not in order: order[v] = len(points); points.append(v)
            three.append(order[v])
        if len(set(three)) == 3: index += three  # not the ones that became too small to see
    q = [q for t in tris for q in t[0]]; return points, index, reach, high, [round(f(v), 2) for f, v in ((min, [c.x for c in q]), (max, [c.x for c in q]), (min, [-c.y for c in q]), (max, [-c.y for c in q]))]

def one(job):
    name, rough = job; p = sets.ALL[name](); points, index, reach, high, wide = finish(p, rough)
    if len(points) > 65535: raise ValueError(f'{name}: too many points')
    return name, points, index, {'reach': round(reach, 4), 'high': round(high, 2), 'wide': wide, 'boxes': [[round(x, 3) for x in b] for b in p.boxes], 'rounds': [[round(x, 3) for x in b] for b in p.rounds], **({'people': [[round(x, 2), round(-y, 2), round(z, 2), round(t, 2), job] for x, y, z, t, job in p.people]} if p.people else {})}, p.cloth

def write(folder, title, made):
    """Numbers as steps from the one before, each kind on its own, low bytes and high bytes apart: that packs to about half."""
    pos, look, idx, models = [[], [], []], [[] for _ in range(7)], [], {}
    for name, points, index, meta, cloth in made:
        name = name.split('/')[1]; last = (0, 0, 0); before = 0
        for v in points:
            for k in range(3): pos[k].append(v[k] - last[k] & 65535)
            for k in range(7): look[k].append(v[3 + k] & 255)
            last = v
        for i in index: idx.append(i - before & 65535); before = i
        models[name] = {'points': len(points), 'corners': len(index), **meta, **({'cloth': cloth} if cloth else {})}
    raw = b''.join(bytes(v & 255 for v in a) + bytes(v >> 8 for v in a) for a in (*pos, idx)) + b''.join(bytes(a) for a in look)
    os.makedirs(folder, exist_ok=True); data = gzip.compress(raw, 9, mtime=0)
    with open(os.path.join(folder, title + '.bin'), 'wb') as f: f.write(data)
    with open(os.path.join(folder, title + '.json'), 'w') as f: f.write(json.dumps({'points': len(pos[0]), 'corners': len(idx), 'fine': FINE, 'models': models}, separators=(',', ':')) + '\n')
    return len(data)

def blend(path, made, folder):
    bpy.ops.wm.read_factory_settings(use_empty=True); f = os.path.join(folder, 'cloths.json'); where = json.load(open(f)) if os.path.exists(f) else {}; looks = {}
    for name, points, index, meta, cloth in made:
        me = bpy.data.meshes.new(name); s = meta['reach'] / FINE; me.from_pydata([(v[0] * s, -v[2] * s, v[1] * s) for v in points], [], [index[i:i + 3] for i in range(0, len(index), 3)]); a = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
        for i, v in enumerate(points): a.data[i].color_srgb = (v[6] / 255, v[7] / 255, v[8] / 255, 1)
        me.normals_split_custom_set_from_vertices([V((v[3], -v[5], v[4])).normalized() for v in points]); title, name = name.split('/'); body = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(body)
        if cloth and title not in looks and title in where: m = looks[title] = bpy.data.materials.new(title); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(os.path.join(folder, title + '.webp'))); m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
        cells = [(where[title][n.split(':')[0]], n, c) for n, c, *_ in cloth if title in where and n.split(':')[0] in where[title]]
        if cells:
            q = [(c[i], -c[i + 2], c[i + 1]) for _, _, c in cells for i in range(0, 12, 3)]; me = bpy.data.meshes.new(name + '~'); me.from_pydata(q, [], [tuple(range(i, i + 4)) for i in range(0, len(q), 4)]); u = me.uv_layers.new(); me.materials.append(looks[title])
            for i, ((a, b, c, d), n, _) in enumerate(cells):
                if ':' in n: k, m = map(int, n.split(':')[1].split('/')); a, c = a + (c - a) * k / m, a + (c - a) * (k + 1) / m
                for j, v in enumerate(((a, b), (c, b), (c, d), (a, d))): u.data[i * 4 + j].uv = v
            o = bpy.data.objects.new(name + '~', me); o.parent = body; bpy.context.scene.collection.objects.link(o)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(path))

if __name__ == '__main__':
    began = time.time(); flags = dict((a[2:].split('=', 1) + [''])[:2] for a in sys.argv[1:] if a.startswith('--')); asked = [a for a in sys.argv[1:] if not a.startswith('--')]; everything = []
    for title in asked or sets.SETS:
        names = [f'{title}/{n}' for n in sets.SETS[title]] if title in sets.SETS else [n for n in sets.ALL if n.split('/')[1].startswith(title)]
        with Pool() as pool: made = pool.map(one, [(n, 'rough' in flags) for n in names], 1)
        size = {n: len(index) // 3 for n, _, index, *_ in made}; made = [m if not m[0].endswith('.far') else (*m[:3], {k: v for k, v in m[3].items() if k in ('reach', 'high')}, []) for m in made if not m[0].endswith('.far') or m[0][:-4] not in size or size[m[0]] < .65 * size[m[0][:-4]] > 160]
        everything += made; size = write(flags.get('out', OUT), title, made); print(title, f'{size / 1000:.0f} KB,', len(made), 'models')
        for n, _, index, meta, _ in made: print(f'  {n} {len(index) // 3} triangles, {meta["high"]} m high')
    if flags.get('blend'): blend(flags['blend'], everything, flags.get('out', OUT))
    print(f'{time.time() - began:.0f} s')
