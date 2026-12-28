"""The Silvia's body with finer curves, from its author's own Blender file (the first step of tools/silvia.mjs).
    pip install bpy numpy; python3 tools/silvia/from-blend.py S13_SFab_v12.blend silvia.json
"1992 Nissan Silvia S13" by bagged_ls, CC BY 4.0: https://sketchfab.com/3d-models/1992-nissan-silvia-s13-6fa8f1948f954e3b980b5e96f203815a (the original file, not the .glb).
Every surface gets four times as many faces, bent smoothly (Catmull-Clark); edges that are sharp in the file stay sharp. The front wheels point straight ahead.
Out: [{ node, material, pos, nor, uv, idx }], in metres, x to the left, y up, z forward. Scripts in the .blend are never run.
"""
import json, math, sys
import bpy
import bmesh  # only there after bpy

source, target = [a for a in sys.argv[1:] if not a.startswith("--")][:2]
bpy.ops.wm.open_mainfile(filepath=source, use_scripts=False, load_ui=False)
for name in ('FL', 'FR', 'RL', 'RR'):
    bpy.data.objects[name].rotation_euler = (0, 0, 0)

FINE = {'Body': 1, 'RearBumper': 1, 'TransparentGlasses': 1}  # how often each side is halved
CORNER = math.radians(38)  # a sharp line that turns more than this keeps its corner


def finer(o):
    """Marks what stays sharp and adds the finer surface, after the mirror and before the edges are split."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    crease = bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge')
    corner = bm.verts.layers.float.get('crease_vert') or bm.verts.layers.float.new('crease_vert')
    mirrored = any(m.type == 'MIRROR' for m in o.modifiers)
    middle = lambda e: mirrored and all(abs(v.co.x) < 1e-3 for v in e.verts)
    hard = lambda e: not middle(e) and (not e.smooth or len(e.link_faces) != 2)
    for e in bm.edges:
        e[crease] = 1.0 if hard(e) else 0.0
    for v in bm.verts:
        lines = [e for e in v.link_edges if hard(e)]
        if len(lines) == 2:
            a, b = [(e.other_vert(v).co - v.co) for e in lines]
            if a.length > 1e-6 and b.length > 1e-6 and math.pi - a.angle(b) > CORNER:
                v[corner] = 1.0
    bm.to_mesh(o.data)
    bm.free()
    m = o.modifiers.new('finer', 'SUBSURF')
    m.levels = m.render_levels = FINE[o.name]
    m.boundary_smooth = 'PRESERVE_CORNERS'
    split = next((i for i, x in enumerate(o.modifiers) if x.type == 'EDGE_SPLIT'), None)
    if split is not None:
        o.modifiers.move(len(o.modifiers) - 1, split)


if '--plain' not in sys.argv:
    for name in FINE:
        finer(bpy.data.objects[name])
view = bpy.context.evaluated_depsgraph_get()
view.update()
out = []
turn = lambda v: (v.x, v.z, -v.y)  # the file has z up and looks along -y; its +x is the car's left
for o in bpy.data.objects:
    if o.type != 'MESH':
        continue
    own = o.evaluated_get(view)
    mesh = own.to_mesh()
    mesh.calc_loop_triangles()
    place, way = own.matrix_world, own.matrix_world.to_3x3().inverted().transposed()
    uv = mesh.uv_layers.active
    normals = mesh.corner_normals
    names = [s.material.name if s.material else '' for s in o.material_slots]
    lists = {}
    for t in mesh.loop_triangles:
        piece = lists.setdefault(names[t.material_index], {'known': {}, 'pos': [], 'nor': [], 'uv': [], 'idx': []})
        for corner in t.loops:
            p = turn(place @ mesh.vertices[mesh.loops[corner].vertex_index].co)
            n = turn((way @ normals[corner].vector).normalized())
            q = tuple(uv.data[corner].uv) if uv else (0, 0)
            key = tuple(round(v, 5) for v in p) + tuple(round(v, 2) for v in n) + tuple(round(v, 4) for v in q)
            if key not in piece['known']:
                piece['known'][key] = len(piece['pos'])
                piece['pos'].append([round(v, 5) for v in p])
                piece['nor'].append([round(v, 4) for v in n])
                piece['uv'].append([round(q[0], 5), round(1 - q[1], 5)])
            piece['idx'].append(piece['known'][key])
    for material, piece in lists.items():
        del piece['known']
        out.append({'node': o.name, 'material': material, **piece})
    own.to_mesh_clear()
with open(target, 'w') as f:
    json.dump(out, f)
print(sum(len(p['idx']) // 3 for p in out), 'triangles in', len(out), 'pieces')
if '--save' in sys.argv:
    bpy.ops.wm.save_as_mainfile(filepath=target.replace('.json', '.blend'), copy=True)
