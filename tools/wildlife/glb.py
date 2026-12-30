"""Reads a .glb: its nodes, meshes with weights, clips and pictures, and turns skeleton and clips into our own plain form. Used by make.py."""
import io, json, struct
import numpy as np
from PIL import Image

KIND = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5122: '<i2', 5121: 'u1', 5120: 'i1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def quat_matrix(q):
    x, y, z, w = np.moveaxis(np.asarray(q, float), -1, 0)
    return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)


def matrix_quat(m):
    """Rotation matrices (..., 3, 3) as quaternions x y z w."""
    m = np.asarray(m, float)
    t = [1 + m[..., 0, 0] - m[..., 1, 1] - m[..., 2, 2], 1 - m[..., 0, 0] + m[..., 1, 1] - m[..., 2, 2], 1 - m[..., 0, 0] - m[..., 1, 1] + m[..., 2, 2], 1 + m[..., 0, 0] + m[..., 1, 1] + m[..., 2, 2]]
    a, b, c = m[..., 2, 1], m[..., 0, 2], m[..., 1, 0]
    d, e, f = m[..., 1, 2], m[..., 2, 0], m[..., 0, 1]
    q = np.stack([np.stack([t[0], c + f, b + e, a - d], -1), np.stack([c + f, t[1], a + d, b - e], -1), np.stack([b + e, a + d, t[2], c - f], -1), np.stack([a - d, b - e, c - f, t[3]], -1)], -2)
    best = np.argmax(np.stack(t, -1), -1)
    q = np.take_along_axis(q, best[..., None, None], -2)[..., 0, :]
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


def rigid(m):
    """The turn in a matrix that may also scale and mirror, as (..., 3, 3)."""
    u, _, v = np.linalg.svd(m[..., :3, :3])
    r = u @ v
    return r * np.sign(np.linalg.det(r))[..., None, None]


class Glb:
    def __init__(self, path):
        raw = open(path, 'rb').read()
        n = struct.unpack('<I', raw[12:16])[0]
        self.g, self.raw = json.loads(raw[20:20 + n]), raw[28 + n:]
        self.nodes = self.g['nodes']
        self.parent = {c: i for i, x in enumerate(self.nodes) for c in x.get('children', [])}

    def values(self, i):
        a = self.g['accessors'][i]
        v, c, t = self.g['bufferViews'][a['bufferView']], WIDE[a['type']], np.dtype(KIND[a['componentType']])
        at, step = v.get('byteOffset', 0) + a.get('byteOffset', 0), v.get('byteStride', t.itemsize * c)
        out = np.lib.stride_tricks.as_strided(np.frombuffer(self.raw, t, offset=at, count=((a['count'] - 1) * step) // t.itemsize + c), (a['count'], c), (step, t.itemsize)).copy()
        return out / np.iinfo(t).max if a.get('normalized') else out

    def picture(self, i):
        v = self.g['bufferViews'][self.g['images'][i]['bufferView']]
        o = v.get('byteOffset', 0)
        return Image.open(io.BytesIO(self.raw[o:o + v['byteLength']]))

    def local(self, i, turn=None, move=None, size=None):
        x = self.nodes[i]
        if 'matrix' in x and turn is None and move is None:
            return np.array(x['matrix'], float).reshape(4, 4).T
        m = np.eye(4)
        m[:3, :3] = quat_matrix(x.get('rotation', [0, 0, 0, 1]) if turn is None else turn) * np.array(x.get('scale', [1, 1, 1]) if size is None else size)
        m[:3, 3] = x.get('translation', [0, 0, 0]) if move is None else move
        return m

    def world(self, i, tracks=None, t=0):
        chain = []
        while i is not None:
            chain.append(i)
            i = self.parent.get(i)
        m = np.eye(4)
        for k in reversed(chain):
            m = m @ self.local(k, **{name: sample(*track, t, name == 'turn') for name, track in (tracks or {}).get(k, {}).items()})
        return m

    def tracks(self, name):
        a = next(x for x in self.g['animations'] if x['name'] == name)
        out, names, end = {}, {'rotation': 'turn', 'translation': 'move', 'scale': 'size'}, 0
        for ch in a['channels']:
            s = a['samplers'][ch['sampler']]
            times = self.values(s['input'])[:, 0]
            end = max(end, times[-1])
            out.setdefault(ch['target']['node'], {})[names[ch['target']['path']]] = (times, self.values(s['output']))
        return out, end


def sample(times, values, t, turn):
    k = int(np.clip(np.searchsorted(times, t, 'right') - 1, 0, len(times) - 1))
    n = min(k + 1, len(times) - 1)
    f = 0 if n == k else np.clip((t - times[k]) / (times[n] - times[k]), 0, 1)
    a, b = values[k], values[n]
    if turn:
        b = -b if a @ b < 0 else b
        q = a * (1 - f) + b * f
        return q / np.linalg.norm(q)
    return a * (1 - f) + b * f
