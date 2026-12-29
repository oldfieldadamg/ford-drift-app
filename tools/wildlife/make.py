"""The animals of the off-road tracks: app/data/wildlife.json, .bin and a picture for each coat. python3 tools/wildlife/make.py <folder>
<folder> holds the four original files (docs/wildlife.md says where they come from): doe.glb, hawk-flying.glb, hawk-perched.glb, squirrel.glb. pip install numpy scikit-image scipy meshoptimizer pillow."""
import gzip, json, os, sys
import numpy as np
import meshoptimizer
from PIL import Image, ImageEnhance, ImageFilter
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import squirrel
from glb import Glb, matrix_quat, rigid

HERE = sys.argv[1]
OUT = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../app/data/wildlife')  # OUT and ONLY=runner,sitter: a quick trial elsewhere
FRONT = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], float)  # these files look along +z; the game's models along +x, with their right at +z
os.makedirs(OUT, exist_ok=True)
blob, meta = bytearray(), {}


def add(data):
    while len(blob) % 4:
        blob.append(0)
    at = len(blob)
    blob.extend(data.tobytes())
    return at


def simpler(v, faces, share, error):
    index = faces.astype(np.uint32).ravel()
    out = np.zeros_like(index)
    n = meshoptimizer.simplify(out, index, v.astype(np.float32), target_index_count=int(len(index) * share) // 3 * 3, target_error=error)
    return out[:n].reshape(-1, 3)


def smooth_directions(v, faces):
    n = np.zeros_like(v)
    c = np.cross(v[faces[:, 1]] - v[faces[:, 0]], v[faces[:, 2]] - v[faces[:, 0]])
    for k in range(3):
        np.add.at(n, faces[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def write(name, v, n, uv, joints, weights, levels, bones, clips, **more):
    """v in metres. levels: triangles for near and far. bones: [(name, parent, joint)], turns at rest are none. clips: { name: (move of the first bone, turns of all bones, seconds, metres) }."""
    size = np.abs(v).max() / 32000
    w = np.round(weights / weights.sum(1, keepdims=True) * 255).astype(int)
    w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1)
    row = np.zeros(len(v), np.dtype([('p', '<i2', 3), ('n', 'i1', 4), ('uv', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4), ('_', '<u2')]))
    row['p'], row['uv'], row['j'], row['w'] = np.round(v / size), np.round(np.clip(uv, 0, 1) * 65535), joints, w
    row['n'][:, :3] = np.round(n * 127)
    assert row.itemsize == 24 and len(v) < 65536
    out = {'size': size, 'points': [add(row), len(v)], 'levels': [[add(f.astype('<u2').ravel()), f.size] for f in levels], 'bones': [[b, p, [round(float(q), 5) for q in at]] for b, p, at in bones], 'clips': {}, **more}
    for clip, (move, turns, secs, far) in clips.items():
        out['clips'][clip] = {'at': add(np.round(turns * 32767).astype('<i2').ravel()), 'moves': add(np.round(np.asarray(move) * 10000).astype('<i2').ravel()), 'n': len(turns), 'secs': round(float(secs), 3), 'far': round(float(far), 3)}
    meta[name] = out
    print(name, len(v), 'points,', [len(f) for f in levels], 'triangles,', len(bones), 'bones,', len(out['clips']), 'clips')


def skeleton(g, skin, keep, size, drop):
    """The joints of a file in our axes: names, parents, a map from the file's joints to those kept, their places at rest, and a function that gives a clip."""
    joints = skin['joints']
    clean = [g.nodes[j]['name'] for j in joints]
    names = [i for i, x in enumerate(clean) if keep(x)]
    def ancestor(i):
        node = g.parent.get(joints[i])
        while node is not None:
            if node in joints and joints.index(node) in names:
                return joints.index(node)
            node = g.parent.get(node)
        return None
    to = [i if i in names else ancestor(i) if ancestor(i) is not None else names[0] for i in range(len(joints))]
    ibm = g.values(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
    turn = np.eye(4); turn[:3, :3] = FRONT * size
    model = turn @ g.world(joints[names[0]]) @ ibm[names[0]]
    rest = [turn @ g.world(joints[i]) for i in names]
    spin, place = np.array([rigid(m) for m in rest]), np.array([m[:3, 3] for m in rest])
    parents = [None if ancestor(i) is None else names.index(ancestor(i)) for i in names]
    def clip(name, count, loop=True, still=(), span=None):
        tracks, end = g.tracks(name)
        a, b = span or (0, end)
        moves, turns = [], []
        for k in range(count):
            t = a + (b - a) * k / (count if loop else count - 1)
            now = [turn @ g.world(joints[i], tracks, t) for i in names]
            world = np.array([rigid(m) for m in now]) @ spin.transpose(0, 2, 1)  # how far each has turned from rest
            own = np.array([world[i] if p is None else world[p].T @ world[i] for i, p in enumerate(parents)])
            root = now[0][:3, 3].copy()
            if drop is not None:
                root -= (turn @ g.world(drop, tracks, t))[:3, 3] * np.array([1, 0, 1])  # without the way the animal goes
            moves.append(root - place[0]); turns.append(matrix_quat(own))
        turns = np.array(turns)
        for k in range(1, count):
            flip = (turns[k] * turns[k - 1]).sum(-1) < 0
            turns[k][flip] *= -1
        gone = 0 if drop is None else np.linalg.norm((turn @ (g.world(drop, tracks, b) - g.world(drop, tracks, a)))[:3, 3])
        return moves, turns, b - a, gone
    return [clean[i] for i in names], parents, [names.index(q) for q in to], place, model, clip


def parts(g, nodes, model=None):
    """The meshes of these nodes as one: points, directions, uv, joints, weights, triangles and which mesh each point is from."""
    all_ = [[] for _ in range(7)]
    at = 0
    for k, node in enumerate(nodes):
        x = g.nodes[node]
        m = model if model is not None and 'skin' in x else np.block([[FRONT, np.zeros((3, 1))], [np.zeros(3), 1]]) @ g.world(node) if model is None or 'skin' not in x else model
        for p in g.g['meshes'][x['mesh']]['primitives']:
            a = p['attributes']
            v, n = g.values(a['POSITION']), g.values(a['NORMAL'])
            v, n = v @ m[:3, :3].T + m[:3, 3], n @ np.linalg.inv(m[:3, :3])
            f = g.values(p['indices']).reshape(-1, 3) + at
            for q, new in enumerate([v, n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9), g.values(a['TEXCOORD_0']), g.values(a['JOINTS_0']) if 'JOINTS_0' in a else np.zeros((len(v), 4), int), g.values(a['WEIGHTS_0']) if 'WEIGHTS_0' in a else np.tile([1., 0, 0, 0], (len(v), 1)), f, np.full(len(v), k)]):
                all_[q].append(new)
            at += len(v)
    return [np.concatenate(q) for q in all_]


def outwards(v, n, f):
    """Triangles that turn the way their directions say."""
    c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    wrong = (c * n[f].sum(1)).sum(1) < 0
    f = f.copy(); f[wrong] = f[wrong][:, ::-1]
    return f


# ---------------------------------------------------------------- the deer
def tube(line, thick, bone, spot):
    """A bent horn of five sides."""
    line, v, n, f = np.array(line, float), [], [], []
    for i, p in enumerate(line):
        way = line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]
        way /= np.linalg.norm(way)
        a = np.cross(way, [0.3, .2, 1]); a /= np.linalg.norm(a); b = np.cross(way, a)
        for k in range(5):
            d = a * np.cos(k * 1.2566) + b * np.sin(k * 1.2566)
            v.append(p + d * thick * (1 - .82 * i / (len(line) - 1))); n.append(d)
            if i:
                q, r = (i - 1) * 5, i * 5
                f += [[q + k, q + (k + 1) % 5, r + k], [q + (k + 1) % 5, r + (k + 1) % 5, r + k]]
    return np.array(v), np.array(n), np.array(f)


def bent(points, n=7):
    points = np.array(points, float); t = np.linspace(0, len(points) - 1, n)
    from scipy.interpolate import CubicSpline
    return CubicSpline(np.arange(len(points)), points)(t) if len(points) > 2 else points[0] + (points[1] - points[0]) * np.linspace(0, 1, n)[:, None]


# Metres from the middle of the brow, x forward, y up, z outwards: whitetails have one beam with upright tines, mule deer a beam that forks and forks again.
ANTLERS = {'white': [([(0, 0, .03), (-.10, .12, .13), (-.02, .24, .22), (.16, .27, .20), (.27, .27, .12)], .015), ([(.0, .06, .06), (.03, .13, .055)], .008), ([(-.055, .185, .185), (-.06, .30, .17), (-.03, .38, .16)], .010), ([(.055, .255, .225), (.04, .36, .21), (.06, .43, .20)], .010), ([(.16, .27, .20), (.16, .36, .19)], .008)],
           'mule': [([(0, 0, .03), (-.07, .13, .12), (-.06, .25, .20)], .015), ([(-.06, .25, .20), (.03, .36, .24), (.04, .47, .24)], .012), ([(-.0, .325, .23), (.10, .40, .23), (.13, .47, .21)], .009), ([(-.06, .25, .20), (-.13, .36, .27), (-.12, .47, .28)], .012), ([(-.10, .32, .245), (-.19, .40, .26), (-.21, .47, .25)], .009)]}


def deer():
    g = Glb(f'{HERE}/doe.glb')
    skip = ('Tongue', 'Jaw', 'Eyelid', '_rootJoint', 'RigRoot')
    names, parents, to, place, model, clip = skeleton(g, g.g['skins'][0], lambda x: not any(s in x for s in skip), .84, next(i for i, x in enumerate(g.nodes) if x.get('name') == 'RigRoot_01'))
    names = [x.replace('Rig', '').rsplit('_', 1)[0] for x in names]
    v, n, uv, j, w, f, which = parts(g, [i for i, x in enumerate(g.nodes) if 'mesh' in x], model)
    f = outwards(v, n, f)
    j = np.array(to)[j.astype(int)]
    # One picture: body, head and beside them the eye and the horn of the antlers
    BIG, W, H = 768, 1664, 768
    boxes = {0: (0, 0, BIG), 1: (BIG, 0, BIG), 2: (1536, 0, 128)}
    uv = uv.copy()
    for k, (x, y, s) in boxes.items():
        m = which == k
        uv[m] = (np.clip(uv[m] % 1.0001, 0, 1) * s + [x, y]) / [W, H]
    sheet = Image.new('RGB', (W, H), (120, 95, 72))
    for k, (x, y, s) in boxes.items():
        sheet.paste(g.picture(k).convert('RGB').resize((s, s), Image.LANCZOS), (x, y))
    base = np.asarray(sheet, float) / 255
    dark = base.max(-1) < .02  # unused corners take the colour beside them, or they shine through at the seams from afar
    soft = np.asarray(Image.fromarray((np.where(dark[..., None], (.42, .31, .23), base) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)), float) / 255
    base = np.where(dark[..., None], soft, base)
    grey = base.mean(-1, keepdims=True)
    for coat, (gain, hold, tint) in {'white': (2.05, 1.05, (1.05, 1, .90)), 'mule': (2.1, .62, (1.04, 1.0, .92))}.items():
        out = np.clip(((grey + (base - grey) * hold) * tint), 0, 1)
        out = out * gain / (1 + (gain - 1) * out)  # brighter, but white stays white
        out[136:, 1536:] = np.array([.60, .49, .36]) * (1 + .12 * np.random.default_rng(4).normal(size=(H - 136, 128, 1)))
        Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/deer-{coat}.webp', quality=80, method=6)
    far = simpler(v, f, .27, .05)
    head = names.index('Head')
    # the brow: between the ears, a little in front of them
    ears = (place[names.index('LEar1')] + place[names.index('REar1')]) / 2
    crown = v[(np.abs(v[:, 2]) < .03) & (np.abs(v[:, 0] - ears[0] - .03) < .03)]
    brow = np.array([ears[0] + .035, crown[:, 1].max() - .012, 0])
    horns = {}
    for kind, beams in ANTLERS.items():
        faces = []
        for side in (-1, 1):
            for line, thick in beams:
                a, b, c = tube(bent(line) * [1, 1, side] * (.78 if kind == 'mule' else .85) + brow, thick, head, None)
                faces.append(c + len(v))
                v, n = np.vstack([v, a]), np.vstack([n, b])
                uv = np.vstack([uv, np.column_stack([np.linspace(.93, .99, len(a)), np.linspace(.3, .9, len(a))])])
                j, w = np.vstack([j, np.tile([head, 0, 0, 0], (len(a), 1))]), np.vstack([w, np.tile([1., 0, 0, 0], (len(a), 1))])
        horns[kind] = np.concatenate(faces)
    clips = {ours: clip(theirs, count, loop) for ours, theirs, count, loop in [('graze', 'Stand_Eating_01', 86, True), ('stand', 'Stand_Breathing_01', 28, True), ('look', 'Stand_Idle_02', 44, True), ('slow', 'WalkSlow', 20, True), ('walk', 'Walk', 20, True), ('trot', 'Trot', 16, True), ('run', 'Run', 14, True), ('sprint', 'Sprint', 14, True), ('lie', 'Lying_Idle_02', 28, True), ('rise', 'Trans_Lying_to_Stand', 38, False)]}
    low = v[:, 1].min()
    v = v - [0, low, 0]; place = place - [0, low, 0]
    write('deer', v, n, uv, j, w, [f, far, horns['white'], horns['mule']], list(zip(names, parents, place)), clips)


# ---------------------------------------------------------------- the hawk
def hawk():
    size = 1.0
    g = Glb(f'{HERE}/hawk-flying.glb')
    names, parents, to, place, model, clip = skeleton(g, g.g['skins'][0], lambda x: True, size, None)
    v, n, uv, j, w, f, which = parts(g, [i for i, x in enumerate(g.nodes) if 'mesh' in x and 'skin' in x] + [i for i, x in enumerate(g.nodes) if 'mesh' in x and 'skin' not in x], model)
    j = np.where((which == 0)[:, None], np.array(to)[j.astype(int)], names.index('back'))
    print('hawk', v.min(0), v.max(0), dict(zip(names, place.round(2).tolist())), parents)
    feet = simpler(v, f[(which[f] > 0).all(1)], .18, .2)
    body = f[(which[f] == 0).all(1)]
    picture = g.picture(0).convert('RGBA')
    colour = Image.new('RGB', picture.size, (110, 85, 65)); colour.paste(picture.convert('RGB'), mask=picture.getchannel('A'))
    colour = Image.merge('RGBA', (*colour.split(), picture.getchannel('A')))
    colour.resize((768, 768), Image.LANCZOS).save(f'{OUT}/hawk.webp', quality=82, method=6)
    write('hawk', v, n, uv, j, w, [np.vstack([body, feet]), np.vstack([simpler(v, body, .5, .05)])], list(zip(names, parents, place)), {'flap': clip('wingFlap', 24, True, span=(0, .625))})
    g = Glb(f'{HERE}/hawk-perched.glb')
    names, parents, to, place, model, clip = skeleton(g, g.g['skins'][0], lambda x: True, size, None)
    v, n, uv, j, w, f, which = parts(g, [i for i, x in enumerate(g.nodes) if 'mesh' in x and 'skin' in x] + [i for i, x in enumerate(g.nodes) if 'mesh' in x and 'skin' not in x], model)
    j = np.where((which == 0)[:, None], np.array(to)[j.astype(int)], 0)
    counts = [int((which == k).sum()) for k in range(which.max() + 1)]
    print('perched', v.min(0), v.max(0), dict(zip(names, place.round(2).tolist())), parents, counts)
    feet = np.array([counts[k] == 584 for k in which])
    body, claws = f[(~feet[f]).all(1)], simpler(v, f[feet[f].all(1)], .22, .2)
    low = v[:, 1].min(); v = v - [0, low, 0]; place = place - [0, low, 0]
    write('perched', v, n, uv, j, w, [np.vstack([body, claws]), simpler(v, body, .6, .05)], list(zip(names, parents, place)), {'look': clip('headTilt', 24, True)})


# ---------------------------------------------------------------- the squirrel
def runner():
    v, f = squirrel.shape()
    f = simpler(v, f, .16, .02)
    used = np.unique(f); v = v[used]; f = np.searchsorted(used, f)
    n = smooth_directions(v, f)
    if (n * (v - v.mean(0)))[:, 1].sum() < 0:
        f = f[:, ::-1]; n = -n
    # Two sides, each seen from its own, next to each other in one picture: x along the animal, y up
    S = 512
    lo, hi = np.array([-36, -.5]), np.array([15, 15.5])
    side = (n[f].sum(1)[:, 2] >= 0).astype(int)
    keys, back = np.unique(np.column_stack([f.ravel(), np.repeat(side, 3)]), axis=0, return_inverse=True)
    v, n, right = v[keys[:, 0]], n[keys[:, 0]], keys[:, 1]
    f = back.reshape(-1, 3)
    uv = np.column_stack([(v[:, 0] - lo[0]) / (hi[0] - lo[0]), (1 - (v[:, 1] - lo[1]) / (hi[1] - lo[1])) * .5 + right * .5])
    # The coat is painted from the full shape, seen from both sides
    fine, faces = squirrel.shape(.2)
    fn = smooth_directions(fine, faces)
    if (fn * (fine - fine.mean(0)))[:, 1].sum() < 0:
        fn = -fn
    paint = squirrel.coat(fine, fn)
    sheet = np.zeros((S, S, 3))
    gx, gy = np.meshgrid((np.arange(S) + .5) / S, (np.arange(S // 2) + .5) / (S // 2))
    spots = np.column_stack([gx.ravel() * (hi[0] - lo[0]) + lo[0], (1 - gy.ravel()) * (hi[1] - lo[1]) + lo[1]])
    for k, way in enumerate((-1, 1)):
        m = fn[:, 2] * way > -.05
        near, at = cKDTree(np.column_stack([fine[m][:, :2], -.02 * way * fine[m][:, 2]])).query(np.column_stack([spots, np.full(len(spots), -.12)]), 3)
        sheet[k * S // 2:(k + 1) * S // 2] = (paint[m][at] * (1 / (near + .02))[..., None]).sum(1).reshape(S // 2, S, 3) / (1 / (near + .02)).sum(1).reshape(S // 2, S, 1)
    Image.fromarray((np.clip(sheet, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/squirrel-runs.webp', quality=84, method=6)
    joints, weights = squirrel.weights(v)
    bones = [(b, None if p is None else squirrel.NAMES.index(p), np.array(at) / 100) for b, (p, at) in squirrel.BONES.items()]
    clips = {}
    for name, (how, count, secs, metres) in squirrel.CLIPS.items():
        moves, turns = [], []
        for k in range(count):
            place, turn = how(k / count)
            moves.append((place - squirrel.REST['hips']) / 100); turns.append(matrix_quat(np.array([turn[b] for b in squirrel.NAMES])))
        turns = np.array(turns)
        for k in range(1, count):
            flip = (turns[k] * turns[k - 1]).sum(-1) < 0
            turns[k][flip] *= -1
        clips[name] = (moves, turns, secs, metres)
    write('squirrel', v / 100, n, uv, joints, weights, [f, simpler(v, f, .35, .06)], bones, clips)


def sitter():
    """The squirrel that sits and eats: a found model without a skeleton, which gets a small one here."""
    g = Glb(f'{HERE}/squirrel.glb')
    node = next(i for i, x in enumerate(g.nodes) if 'mesh' in x)
    v, n, uv, _, _, f, _ = parts(g, [node])
    if v[:, 0].max() < v[:, 2].max() and abs(v[:, 0]).max() < .6:
        raise SystemExit('the squirrel looks another way')
    keys, back = np.unique(np.round(np.column_stack([v, uv]), 5), axis=0, return_index=True)[1], None
    f = simpler(v, outwards(v, n, f), .115, .05)
    used = np.unique(f); v, n, uv = v[used], n[used], uv[used]; f = np.searchsorted(used, f)
    print('sitter', v.min(0), v.max(0))
    x, y, z = v.T
    ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    # in the units of the file: nose at x = 0.95, ground at y = -0.79
    joints_at = {'base': (None, (-.15, -.5, 0)), 'chest': (0, (.05, -.25, 0)), 'head': (1, (.45, .08, 0)), 'arms': (1, (.42, -.3, 0)), 'tail1': (0, (-.45, -.35, 0)), 'tail2': (4, (-.75, .15, 0)), 'tail3': (5, (-.45, .6, 0))}
    tail = ease((-x - .28 + .55 * np.clip(y - .15, 0, 1)) / .12) * (x < .2)
    tail = np.where((y > .2) & (x < .1 + .45 * np.clip(y - .3, 0, .3)), 1, tail)
    head = ease((x - .42 + .35 * (y + .05)) / .16) * (y > -.16) * (1 - tail)
    arms = ease((x - .40) / .12) * (y <= -.16) * (y > -.45) * (1 - tail)
    chest = ease((y + .45) / .35) * (1 - tail)
    t3, t2 = ease((y - .42) / .25) * tail, ease((y + .1) / .3) * tail
    w = np.column_stack([1 - np.maximum(chest, tail), chest * (1 - np.maximum(head, arms)), head, arms, tail - np.maximum(t2, t3), np.maximum(t2, t3) - t3, t3]).clip(0)
    best = np.argsort(-w, 1)[:, :4]; got = np.take_along_axis(w, best, 1)
    size = .165
    low = y.min()
    bones = [(b, p, (np.array(at) - [0, low, 0]) * size) for b, (p, at) in joints_at.items()]
    turn, clips, N = squirrel.about, {}, 48
    turns = []
    for k in range(N):
        t = k / N
        nib = np.sin(2 * np.pi * t * 14) * (1 if t < .62 else 0)
        flick = np.exp(-((t - .8) / .03) ** 2) + np.exp(-((t - .87) / .03) ** 2)
        m = [np.eye(3), turn('z', .012 * np.sin(2 * np.pi * t * 4)), turn('z', .02 * nib + (.0 if t < .62 else .07)), turn('z', .035 * np.sin(2 * np.pi * t * 14 + 1) * (t < .62)), turn('z', .02 * np.sin(2 * np.pi * t)), turn('z', -.10 * flick), turn('z', -.20 * flick)]
        turns.append(matrix_quat(np.array(m)))
    g.picture(0).convert('RGB').resize((512, 512), Image.LANCZOS).save(f'{OUT}/squirrel-sits.webp', quality=82, method=6)
    write('sitter', (v - [0, low, 0]) * size, n, uv, best, got, [f, simpler(v, f, .35, .08)], bones, {'eat': ([(0, 0, 0)] * N, np.array(turns), 6, 0)})


for what in (deer, hawk, runner, sitter):
    if not os.environ.get('ONLY') or what.__name__ in os.environ['ONLY']:
        what()
data = gzip.compress(bytes(blob), 9, mtime=0)
open(f'{OUT}/wildlife.bin', 'wb').write(data)
json.dump(meta, open(f'{OUT}/wildlife.json', 'w'), separators=(',', ':'))
print('bin', len(blob), 'packed', len(data), {x: os.path.getsize(f'{OUT}/{x}') for x in os.listdir(OUT)})
