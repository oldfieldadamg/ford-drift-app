"""What gloves, suit and shoes share: pieces of the body as Blender meshes and back, smoothing, and pictures worked out from places on the surface."""
import bpy
import numpy as np
from scipy.sparse import coo_matrix, diags, vstack
from scipy.spatial import cKDTree


def pick(points, faces, keep, *also):
    """The faces where keep is true, with only their points. also: arrays with a row for each point. Returns points, faces, [also...], which points."""
    faces = faces[keep]
    used, index = np.unique(faces, return_inverse=True)
    return points[used], index.reshape(faces.shape), [a[used] for a in also], used


def edges(faces):
    n = faces.shape[1]
    e = np.sort(np.concatenate([faces[:, [i, (i + 1) % n]] for i in range(n)]), 1)
    e = e[e[:, 0] != e[:, 1]]
    return np.unique(e, axis=0, return_counts=True)


def average(count, faces):
    """The matrix that puts each point in the middle of its neighbors; points on an open edge only between those on the edge."""
    e, times = edges(faces)
    rim = np.zeros(count, bool); rim[e[times == 1]] = True
    e = e[(times == 1) | ~(rim[e[:, 0]] & rim[e[:, 1]])]
    i, j = np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]])
    ok = ~rim[i] | rim[j]
    a = coo_matrix((np.ones(ok.sum()), (i[ok], j[ok])), (count, count)).tocsr()
    return diags(1 / np.maximum(np.asarray(a.sum(1)).ravel(), 1)) @ a


def smooth(points, faces, times, share=1.0, shrink=True):
    """Laplace smoothing; share: for each point how much. shrink false: Taubin's, which keeps the volume."""
    a, p, s = average(len(points), faces), points.copy(), np.broadcast_to(share, len(points))[:, None]
    for _ in range(times):
        p += s * .5 * (a @ p - p)
        if not shrink: p -= s * .53 * (a @ p - p)
    return p


def normals(points, faces):
    n = np.zeros_like(points)
    for i in range(1, faces.shape[1] - 1):
        a, b, c = (points[faces[:, k]] for k in (0, i, i + 1))
        f = np.cross(b - a, c - a)
        for k in (0, i, i + 1):
            for x in range(3): n[:, x] += np.bincount(faces[:, k], f[:, x], len(points))
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def thing(name, points, faces, weights=None, names=()):
    m = bpy.data.meshes.new(name)
    m.from_pydata(points.tolist(), [], [list(dict.fromkeys(f)) for f in faces.tolist()])
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    if weights is not None:
        for k, n in enumerate(names):
            g = o.vertex_groups.new(name=n)
            for i in np.nonzero(weights[:, k] > 1e-4)[0]: g.add([int(i)], float(weights[i, k]), 'REPLACE')
    return o


def applied(o):
    """The object with its modifiers worked in."""
    m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()), preserve_all_data_layers=True, depsgraph=bpy.context.evaluated_depsgraph_get())
    o.modifiers.clear()
    old, o.data = o.data, m
    bpy.data.meshes.remove(old)
    return o


def modify(o, kind, **how):
    m = o.modifiers.new(kind, kind)
    for k, v in how.items(): setattr(m, k, v)
    return applied(o)


def read(o, bones=0):
    """points, triangles, uv for each corner (or None), weights."""
    m = o.data
    m.calc_loop_triangles()
    p = np.zeros(len(m.vertices) * 3); m.vertices.foreach_get('co', p)
    t = np.zeros(len(m.loop_triangles) * 3, int); m.loop_triangles.foreach_get('vertices', t)
    l = np.zeros(len(m.loop_triangles) * 3, int); m.loop_triangles.foreach_get('loops', l)
    uv = None
    if m.uv_layers:
        uv = np.zeros(len(m.loops) * 2); m.uv_layers.active.data.foreach_get('uv', uv)
        uv = uv.reshape(-1, 2)[l].reshape(-1, 3, 2)
    w = np.zeros((len(m.vertices), bones))
    if bones:
        for v in m.vertices:
            for g in v.groups: w[v.index, g.group] = g.weight
        w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    return p.reshape(-1, 3), t.reshape(-1, 3), uv, w


def subdivide(count, faces):
    """One step of Catmull and Clark's for quads: the matrix that makes the new points out of the old ones (for places and for anything else that belongs to a point), and the new faces."""
    m = len(faces)
    e = np.sort(np.stack([faces, np.roll(faces, -1, 1)], 2).reshape(-1, 2), 1)
    e, which, times = np.unique(e, axis=0, return_inverse=True, return_counts=True)
    which = which.reshape(m, 4)
    k, rim = len(e), times == 1
    row, col, val = [], [], []

    def add(r, c, v):
        row.append(np.ravel(r)); col.append(np.ravel(c)); val.append(np.broadcast_to(v, np.shape(r)).ravel())

    F = coo_matrix((np.full(4 * m, .25), (np.repeat(np.arange(m), 4), faces.ravel())), (m, count)).tocsr()
    for i in (0, 1): add(np.arange(k), e[:, i], np.where(rim, .5, .25))
    E = coo_matrix((np.concatenate(val), (np.concatenate(row), np.concatenate(col))), (k, count)).tocsr()
    E = E + coo_matrix((np.where(rim[which.ravel()], 0, .25), (which.ravel(), np.repeat(np.arange(m), 4))), (k, m)).tocsr() @ F
    around = np.bincount(faces.ravel(), minlength=count)
    edge = np.zeros(count, bool); edge[e[rim]] = True
    inside = diags(np.where(edge, 0, 1 / np.maximum(around, 1)))
    VF = coo_matrix((np.ones(4 * m), (faces.ravel(), np.repeat(np.arange(m), 4))), (count, m)).tocsr()
    VE = coo_matrix((np.ones(2 * k), (e.ravel(), np.repeat(np.arange(k), 2))), (count, k)).tocsr()
    middle = coo_matrix((np.full(2 * k, .5), (np.repeat(np.arange(k), 2), e.ravel())), (k, count)).tocsr()
    a = inside @ inside @ VF @ F + 2 * inside @ inside @ VE @ middle + inside @ diags(np.maximum(around - 3, 0).astype(float)) @ diags(np.ones(count))
    r = e[rim]
    b = coo_matrix((np.full(2 * len(r), .125), (np.concatenate([r[:, 0], r[:, 1]]), np.concatenate([r[:, 1], r[:, 0]]))), (count, count)).tocsr() + diags(np.where(edge, .75, 0))
    f = np.arange(m) + count + k
    new = np.concatenate([np.stack([faces[:, i], count + which[:, i], f, count + which[:, i - 1]], 1) for i in range(4)])
    return vstack([a + b, E, F]).tocsr(), new


def line(points, faces, field):
    """Where the field is 0: for every point the distance to that line and how far along the line its nearest place is."""
    a, b = faces, np.roll(faces, -1, 1)
    e = np.sort(np.stack([a, b], 2).reshape(-1, 2), 1)
    e, which = np.unique(e, axis=0, return_inverse=True)
    which = which.reshape(faces.shape)
    u, v = field[e[:, 0]], field[e[:, 1]]
    cut = (u < 0) != (v < 0)
    t = u / np.where(cut, u - v, 1)
    spot = points[e[:, 0]] + (points[e[:, 1]] - points[e[:, 0]]) * t[:, None]
    beside = {}
    for f in which[cut[which].sum(1) == 2]:
        i, j = f[cut[f]]
        beside.setdefault(i, []).append(j); beside.setdefault(j, []).append(i)
    far, seen = {}, set()
    for start in sorted(beside, key=lambda i: len(beside[i])):  # open ends first, so that a line is walked from its end
        if start in seen: continue
        i, d = start, 0.
        while i is not None:
            seen.add(i); far[i] = d
            n = next((j for j in beside[i] if j not in seen), None)
            if n is not None: d += np.linalg.norm(spot[n] - spot[i])
            i = n
    ids = np.array(list(far))
    d, near = cKDTree(spot[ids]).query(points)
    return d, np.array(list(far.values()))[near]


def noise(p, seed=0):
    """Smooth random numbers from -1 to 1 for places p, about one bump per unit."""
    table = np.random.default_rng(seed).random((32, 32, 32)) * 2 - 1
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f)
    out = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1):
                w = (f[:, 0] if x else 1 - f[:, 0]) * (f[:, 1] if y else 1 - f[:, 1]) * (f[:, 2] if z else 1 - f[:, 2])
                out = out + w * table[(i[:, 0] + x) % 32, (i[:, 1] + y) % 32, (i[:, 2] + z) % 32]
    return out


def ramp(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def band(x, a, b, soft):
    """1 between a and b, with edges of this width."""
    return ramp(x, a - soft / 2, a + soft / 2) * (1 - ramp(x, b - soft / 2, b + soft / 2))


def fast(name, points, faces, paint=None):
    """A large mesh for Blender, with a color for each point."""
    m = bpy.data.meshes.new(name)
    m.vertices.add(len(points)); m.vertices.foreach_set('co', points.ravel())
    m.loops.add(faces.size); m.loops.foreach_set('vertex_index', faces.ravel())
    m.polygons.add(len(faces)); m.polygons.foreach_set('loop_start', np.arange(len(faces)) * faces.shape[1])
    m.update(calc_edges=True)
    m.polygons.foreach_set('use_smooth', [True] * len(faces))
    if paint is not None: m.color_attributes.new('paint', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate([paint, np.ones((len(points), 1))], 1).astype(np.float32).ravel())
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def unwrap(o, seams, scale=None, margin=.006, method='ANGLE_BASED'):
    """Lays the object out flat, cut where seams (one for each edge, by its two points) says. scale: how large each face shall be in the picture."""
    m = o.data
    for e, s in zip(m.edges, seams): e.use_seam = bool(s)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method=method, margin=margin)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.zeros(len(m.loops) * 2); m.uv_layers.active.data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 2)
    if scale is not None:
        f = np.zeros(len(m.loops), int)
        for p in m.polygons: f[p.loop_start:p.loop_start + p.loop_total] = p.index
        uv = uv * np.asarray(scale)[f][:, None]
        m.uv_layers.active.data.foreach_set('uv', uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=margin, rotate=True, scale=True, shape_method='CONCAVE')
    bpy.ops.object.mode_set(mode='OBJECT')
    m.uv_layers.active.data.foreach_get('uv', uv_ := np.zeros(len(m.loops) * 2))
    return uv_.reshape(-1, 2)


def bake(low, highs, size, reach=.004, light=48, also=(), kinds=('NORMAL', 'AO', 'EMIT')):
    """What the fine meshes look like on the simple one: pictures (size, size, 3) of the relief's normal, the shade and the paint. also: things that only throw shade."""
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.render.bake.use_selected_to_active, s.render.bake.cage_extrusion, s.render.bake.max_ray_distance = True, reach, reach * 2.5
    s.render.bake.margin, s.render.bake.margin_type = 10, 'EXTEND'
    glow = bpy.data.materials.new('paint'); glow.use_nodes = True
    t = glow.node_tree
    e, c = t.nodes.new('ShaderNodeEmission'), t.nodes.new('ShaderNodeVertexColor')
    c.layer_name = 'paint'
    t.links.new(c.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], t.nodes['Material Output'].inputs[0])
    for h in highs: h.data.materials.clear(); h.data.materials.append(glow)
    m = bpy.data.materials.new('picture'); m.use_nodes = True
    n = m.node_tree.nodes.new('ShaderNodeTexImage')
    m.node_tree.nodes.active = n
    low.data.materials.clear(); low.data.materials.append(m)
    hidden = [o for o in s.objects if o not in highs and o is not low and o not in also]
    was = [o.hide_render for o in hidden]
    for o in hidden: o.hide_render = True
    out = []
    for kind in kinds:
        i = bpy.data.images.new(kind, size, size, float_buffer=True, is_data=True)
        n.image = i
        s.cycles.samples = light if kind == 'AO' else 4
        bpy.ops.object.select_all(action='DESELECT')
        for h in highs: h.select_set(True)
        low.select_set(True); bpy.context.view_layer.objects.active = low
        bpy.ops.object.bake(type=kind)
        px = np.zeros(size * size * 4, np.float32); i.pixels.foreach_get(px)
        out.append(px.reshape(size, size, 4)[::-1, :, :3].copy())
        bpy.data.images.remove(i)
    for o, w in zip(hidden, was): o.hide_render = w
    return out


def decimate(o, triangles):
    """Fewer triangles; cuts of the flat layout stay where they are."""
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    return modify(o, 'DECIMATE', ratio=min(1, triangles / n), use_collapse_triangulate=True) if n > triangles else modify(o, 'TRIANGULATE')
