"""Samples movements of the library (.fbx) at 15 pictures a second: python3 tools/people/sample.py <library> <folder> <part>/<parts> <name> ...  Run the parts as processes of their own: bpy hangs in a pool."""
import glob
import os
import sys

import bpy
import numpy as np


def sample(path, out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=path)
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    low, high = rig.animation_data.action.frame_range
    names = [b.name for b in rig.pose.bones if not b.name.endswith('Nub')]
    all_ = []
    for k in range(int(low), int(high) + 1, 2):
        bpy.context.scene.frame_set(k)
        all_.append(np.array(rig.matrix_world) @ np.array([np.array(rig.pose.bones[b].matrix) for b in names]))
    np.savez_compressed(out, names=names, m=np.array(all_, np.float32))


if __name__ == '__main__':
    library, folder, part, *wanted = sys.argv[1:]
    k, n = map(int, part.split('/'))
    os.makedirs(folder, exist_ok=True)
    files = {os.path.basename(f).replace('.max.fbx', '').replace(' ', '_'): f for f in glob.glob(f'{library}/Assets/Animations/*/*.fbx')}
    for name in sorted(wanted)[k::n]:
        if not os.path.exists(f'{folder}/{name}.npz'):
            sample(files[name], f'{folder}/{name}.npz')
