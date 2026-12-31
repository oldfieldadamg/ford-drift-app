"""The driver's body without clothes: MakeHuman's base mesh and targets, both CC0 (static.makehumancommunity.org, "What changed regarding the license in 2020?").

    npm pack makehuman-data@0.0.2      # package/public/data/models/human_full_size.json: the base mesh
    pip download makehuman==1.3.2 --no-deps   # makehuman/data/targets.npz inside: the targets

Only the shape is used: points, faces and the little cubes that mark the joints. Skeleton and weights are our own (rig.py).
A person looks along +X, their left is +Y, up is +Z, lengths are metres, as in tools/spectators.py.
"""
import json
import numpy as np

# How the driver is built: a fit man of about 1.80 m. Target: share.
SHAPE = {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-averagemuscle-averageweight': .7, 'macrodetails/universal-male-young-maxmuscle-averageweight': .3,
         'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions': .6, 'macrodetails/height/male-young-averagemuscle-averageweight-maxheight': 0}


def load(base, targets):
    """Returns { points (n, 3), quads (m, 4), joints { name: middle } } of the skin alone, joints from MakeHuman's names ('l-hand', 'r-finger-2-1')."""
    d = json.load(open(base))
    p = np.array(d['vertices'], float).reshape(-1, 3)
    z = np.load(targets, allow_pickle=False)
    for name, share in SHAPE.items():
        p[z[f'targets/{name}.index']] += z[f'targets/{name}.vector'].astype(float) * 1e-3 * share
    names, f, quads, groups, at = [m['DbgName'] for m in d['materials']], d['faces'], [], [], 0
    while at < len(f):  # three.js's old format: bit 0 a quad, 1 a material, 3 places in the picture
        kind = f[at]; at += 1
        n = 4 if kind & 1 else 3
        corners = f[at:at + n]; at += n
        made = f[at]; at += 1
        at += n if kind & 8 else 0
        quads.append((corners + corners[:1])[:4]); groups.append(names[made])
    quads, groups = np.array(quads), np.array(groups)
    p = np.stack([p[:, 2], p[:, 0], p[:, 1]], 1) / 10
    joints = {g[6:]: p[np.unique(quads[groups == g])].mean(0) for g in np.unique(groups) if g.startswith('joint-')}
    skin = quads[groups == 'body']
    used, index = np.unique(skin, return_inverse=True)
    p = p[used]
    floor = p[:, 2].min()
    move = np.array([0, 0, -floor])
    return {'points': p + move, 'quads': index.reshape(-1, 4), 'joints': {k: v + move for k, v in joints.items()}}


if __name__ == '__main__':
    import sys
    b = load(*sys.argv[1:3])
    p = b['points']
    print(len(p), 'points', len(b['quads']), 'quads', 'from', p.min(0).round(3), 'to', p.max(0).round(3))
    for k in sorted(b['joints']):
        if not k.startswith('r-') and 'toe' not in k: print(k, b['joints'][k].round(3))
