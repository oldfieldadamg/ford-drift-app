"""Reads one person of the Rocketbox library: points, corners, weights on our smaller skeleton, and the pictures."""
import glob
import os

import bpy
import numpy as np

# Our bones, parents first. The library's 80 bones are joined into these: fingers move together, the face keeps what is needed to blink, smile and shout.
BONES = [('hips', None), ('spine', 'hips'), ('chest', 'spine'), ('neck', 'chest'), ('head', 'neck'),
         ('jaw', 'head'), ('lips.L', 'head'), ('lips.R', 'head'), ('lid.L', 'head'), ('lid.R', 'head'),
         *[(f'{b}.{s}', p and (p if p in ('chest', 'hips') else f'{p}.{s}')) for s in 'LR' for b, p in
           (('collar', 'chest'), ('arm', 'collar'), ('fore', 'arm'), ('hand', 'fore'), ('fingers', 'hand'), ('tips', 'fingers'), ('thumb', 'hand'), ('thigh', 'hips'), ('shin', 'thigh'), ('foot', 'shin'), ('toes', 'foot'))]]
NAMES = [b for b, _ in BONES]
PARENT = [NAMES.index(p) if p else -1 for _, p in BONES]
# Which bone of the library ours follows
SOURCE = {'hips': 'Pelvis', 'spine': 'Spine', 'chest': 'Spine2', 'neck': 'Neck', 'head': 'Head', 'jaw': 'MJaw', 'lips.L': 'LMouthCorner', 'lips.R': 'RMouthCorner', 'lid.L': 'LEyeBlinkTop', 'lid.R': 'REyeBlinkTop'}
for s in 'LR':
    SOURCE |= {f'{a}.{s}': f'{s} {b}' for a, b in (('collar', 'Clavicle'), ('arm', 'UpperArm'), ('fore', 'Forearm'), ('hand', 'Hand'), ('fingers', 'Finger2'), ('tips', 'Finger21'), ('thumb', 'Finger0'), ('thigh', 'Thigh'), ('shin', 'Calf'), ('foot', 'Foot'), ('toes', 'Toe0'))}


def ours(bone):
    """The bone of ours that takes over the weights of one of the library's."""
    b = bone[6:]
    if b in ('Spine1',):
        return 'spine'
    if b in ('MBottomLip', 'MTongue', 'LMouthBottom', 'RMouthBottom'):
        return 'jaw'
    for name, source in SOURCE.items():
        if b == source:
            return name
    for s in 'LR':
        if b.startswith(f'{s} Finger'):
            joint = b[len(f'{s} Finger'):]
            return f'thumb.{s}' if joint[0] == '0' else f'fingers.{s}' if len(joint) == 1 else f'tips.{s}'
    return 'head'  # cheeks, brows, nose


def person(folder):
    """{ at, normal, uv, material: per corner of a triangle; bones: [corners, bones]; rest: joints at rest; materials: { name: [colour picture, opacity] } }. Metres; the person looks along -Y, their left is +X."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=glob.glob(f'{folder}/Export/*[0-9].fbx')[0])
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    ob = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
    mesh, world = ob.data, np.array(ob.matrix_world)
    mesh.calc_loop_triangles()
    n, loops = len(mesh.vertices), len(mesh.loops)
    co, tri, uv, normal, vertex, material = np.empty(n * 3), np.empty(len(mesh.loop_triangles) * 3, int), np.empty(loops * 2), np.empty(loops * 3), np.empty(loops, int), np.empty(len(mesh.loop_triangles), int)
    mesh.vertices.foreach_get('co', co)
    mesh.loop_triangles.foreach_get('loops', tri)
    mesh.loop_triangles.foreach_get('material_index', material)
    mesh.uv_layers[0].data.foreach_get('uv', uv)
    mesh.corner_normals.foreach_get('vector', normal)
    mesh.loops.foreach_get('vertex_index', vertex)
    co = co.reshape(-1, 3) @ world[:3, :3].T + world[:3, 3]
    turn = np.linalg.inv(world[:3, :3])  # normals: the inverse, transposed
    normal = normal.reshape(-1, 3) @ turn
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
    weights = np.zeros((n, len(NAMES)))
    group = [NAMES.index(ours(g.name)) for g in ob.vertex_groups]
    for v in mesh.vertices:
        for g in v.groups:
            weights[v.index, group[g.group]] += g.weight
    weights /= weights.sum(1, keepdims=True)
    prefix = next(b.name[:5] for b in rig.data.bones if b.name.endswith('Pelvis'))
    rest = np.array([np.array(rig.matrix_world @ rig.data.bones[f'{prefix} {SOURCE[b]}'].matrix_local) for b in NAMES])
    eyes = np.array([np.array(rig.matrix_world @ rig.data.bones[f'{prefix} {s}Eye'].head_local) for s in 'LR'])
    pictures = {}
    for m in mesh.materials:
        kind = m.name.split('_', 1)[1]
        found = glob.glob(f'{folder}/Textures/{m.name}_color*.tga') or glob.glob(f'{folder}/Textures/*_{kind}_color*.tga')
        pictures[kind] = found[0]
    v = vertex[tri]
    return dict(at=co[v], normal=normal[tri], uv=uv.reshape(-1, 2)[tri], point=v, material=material, bones=weights[v], rest=rest, eyes=eyes, pictures=pictures, kinds=list(pictures), prefix=prefix)
