"""The driver's skeleton and which bone moves which point of the skin. The bones have the names of 3ds Max's Biped ("Bip01 L Hand"), as those of the people around the tracks do."""
import bpy
import numpy as np
from mathutils import Vector

FINGERS = {0: 'finger-1', 1: 'finger-2', 2: 'finger-3', 3: 'finger-4', 4: 'finger-5'}  # Biped counts from the thumb, 0; so does MakeHuman, from 1


def bones(joints):
    """[(name, parent, head, tail)], parents first. joints: from body.load()."""
    j, B = joints, 'Bip01 '
    at = lambda *names: np.mean([j[n] for n in names], 0)
    hips = at('l-upper-leg', 'r-upper-leg')
    list_ = [(B + 'Pelvis', None, hips + [-.02, 0, 0], hips + [-.02, 0, .08]), (B + 'Spine', B + 'Pelvis', hips + [-.02, 0, .08], j['spine-3']), (B + 'Spine1', B + 'Spine', j['spine-3'], j['spine-1'] * .5 + j['spine-2'] * .5),
             (B + 'Spine2', B + 'Spine1', j['spine-1'] * .5 + j['spine-2'] * .5, j['neck']), (B + 'Neck', B + 'Spine2', j['neck'], j['head']), (B + 'Head', B + 'Neck', j['head'], j['head-2'])]
    for s, m in (('L', 'l'), ('R', 'r')):
        n, q = f'{B}{s} ', lambda x: j[f'{m}-{x}']
        fore = q('hand') - q('elbow')
        list_ += [(n + 'Clavicle', B + 'Spine2', q('clavicle'), q('shoulder')), (n + 'UpperArm', n + 'Clavicle', q('shoulder'), q('elbow')), (n + 'Forearm', n + 'UpperArm', q('elbow'), q('hand')),
                  (n + 'ForeTwist', n + 'Forearm', q('elbow') + fore * .5, q('hand')), (n + 'Hand', n + 'Forearm', q('hand'), (q('finger-3-1') + q('finger-2-1')) / 2)]
        for k, f in FINGERS.items():
            for i in range(3):
                name = f'{n}Finger{k}{i or ""}'
                list_.append((name, f'{n}Finger{k}{(i - 1) or ""}' if i else n + 'Hand', q(f'{f}-{i + 1}'), q(f'{f}-{i + 2}')))
        list_ += [(n + 'Thigh', B + 'Pelvis', q('upper-leg'), q('knee')), (n + 'Calf', n + 'Thigh', q('knee'), q('ankle')), (n + 'Foot', n + 'Calf', q('ankle'), q('foot-1')), (n + 'Toe0', n + 'Foot', q('foot-1'), q('foot-2'))]
    return list_


def armature(joints):
    a = bpy.data.armatures.new('driver')
    o = bpy.data.objects.new('driver', a)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT')
    for name, parent, head, tail in bones(joints):
        b = a.edit_bones.new(name)
        b.head, b.tail = Vector(head), Vector(tail)
        b.parent = a.edit_bones[parent] if parent else None
    bpy.ops.object.mode_set(mode='OBJECT')
    return o


def weigh(points, quads, joints):
    """Blender's heat weights of the bare body: (n, bones) shares that add up to 1, and the bones' names. A forearm's share is split between elbow and twist along the arm."""
    m = bpy.data.meshes.new('body')
    m.from_pydata(points.tolist(), [], quads.tolist())
    o = bpy.data.objects.new('body', m)
    bpy.context.scene.collection.objects.link(o)
    a = armature(joints)
    for b in a.data.bones: b.use_deform = 'Twist' not in b.name
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True); a.select_set(True)
    bpy.context.view_layer.objects.active = a
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    names = [b[0] for b in bones(joints)]
    index = {g.index: names.index(g.name) for g in o.vertex_groups}
    w = np.zeros((len(points), len(names)))
    for v in m.vertices:
        for g in v.groups: w[v.index, index[g.group]] = g.weight
    for s in 'LR':
        i, t = names.index(f'Bip01 {s} Forearm'), names.index(f'Bip01 {s} ForeTwist')
        e, h = joints[f'{s.lower()}-elbow'], joints[f'{s.lower()}-hand']
        along = np.clip((points - e) @ (h - e) / ((h - e) @ (h - e)), 0, 1)
        w[:, t] = w[:, i] * np.clip(along * 1.25 - .1, 0, 1)
        w[:, i] -= w[:, t]
    for x in (o, a): bpy.data.objects.remove(x)
    return w / np.maximum(w.sum(1, keepdims=True), 1e-9), names
