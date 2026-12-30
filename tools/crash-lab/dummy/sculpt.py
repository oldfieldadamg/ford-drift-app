"""The look of the crash test dummy: each of its parts modeled as a formula (how far a place is from its surface), cut into triangles and packed into tools/crash-lab/public/dummy.bin.
   pip install numpy scikit-image fast-simplification; python3 tools/crash-lab/dummy/sculpt.py      20 s
The shapes are our own, made after photos of the Hybrid III 50th percentile male; sizes and joints are those of app/src/crash/dummy/figure.js. Nothing may stand out of SKIN in skin.js by more than a few mm (but the nose), or belt and airbag cut into it.
Each part has its own axes, as in figure.js: standing with the arms down, x is to its left, y up, z forward, metres. The parts of the right side are the left ones, mirrored."""
import gzip, json, os, struct, sys
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

HERE = os.path.dirname(os.path.abspath(__file__))
VINYL, RUBBER, STEEL, SHOE, SOLE, DARK, BOLT = range(7)

# ---- formulas. p: n x 3
def V(*a): return np.array(a, float)
def sphere(p, c, r): return np.linalg.norm(p - V(*c), axis=1) - r
def egg(p, c, r):
    q = (p - V(*c)) / V(*r); l = np.linalg.norm(q, axis=1); g = np.linalg.norm(q / V(*r), axis=1); return l * (l - 1) / np.maximum(g, 1e-9)
def rod(p, a, b, r, r2=None):
    a, b = V(*a), V(*b); r2 = r if r2 is None else r2; d = b - a; h = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - h[:, None] * d, axis=1) - (r + (r2 - r) * h)
def box(p, c, half, rnd=0.0):
    q = np.abs(p - V(*c)) - V(*half) + rnd; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - rnd
def drum(p, a, b, r, rnd=0.002, r2=None):
    """A cylinder from a to b with edges rounded by rnd; r2: its radius at b."""
    a, b = V(*a), V(*b); d = b - a; L = np.linalg.norm(d); u = d / L; h = (p - a) @ u; w = np.linalg.norm(p - a - h[:, None] * u, axis=1); rr = r if r2 is None else r + (r2 - r) * np.clip(h / L, 0, 1)
    q = np.stack([w - rr + rnd, np.abs(h - L / 2) - L / 2 + rnd], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - rnd
def smin(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def groove(d, dist, wide, deep): return d + deep * np.exp(-(dist / wide) ** 2)

# ---- the parts. Each gives a list of (what it is made of, formula)
def head(p):
    x, y, z = p.T; ax = np.abs(x); m = np.stack([ax, y, z], 1)
    d = smin(egg(p, (0, 0.036, -0.006), (0.0755, 0.076, 0.094)), rod(p, (0, -0.012, 0.030), (0, -0.068, 0.043), 0.060, 0.034), 0.035)
    d = smin(d, rod(m, (0.040, -0.040, 0.010), (0.022, -0.070, 0.044), 0.026, 0.022), 0.03)  # jaw
    d = smin(d, rod(m, (0.0, 0.026, 0.074), (0.040, 0.020, 0.062), 0.016), 0.022)  # brow
    d = smax(d, -egg(m, (0.032, 0.002, 0.098), (0.020, 0.012, 0.017)), 0.012)  # eyes: shallow hollows
    d = smin(d, egg(m, (0.031, 0.000, 0.0705), (0.013, 0.0095, 0.0125)), 0.004)
    d = smin(d, rod(m, (0.047, -0.020, 0.052), (0.040, -0.030, 0.062), 0.016), 0.03)  # cheeks
    d = smin(d, rod(p, (0, 0.010, 0.084), (0, -0.020, 0.099), 0.0065, 0.0098), 0.010); d = smin(d, sphere(m, (0.0085, -0.0225, 0.091), 0.0062), 0.006)
    d = smin(d, egg(p, (0, -0.0425, 0.0805), (0.025, 0.0070, 0.0080)), 0.010); d = smin(d, egg(p, (0, -0.0525, 0.0785), (0.021, 0.0072, 0.0082)), 0.010)
    d = groove(d, np.hypot(y + 0.0474 + 0.0016 * (ax / 0.02) ** 2, np.maximum(ax - 0.021, 0)) + np.where(z < 0.05, 1, 0), 0.0013, 0.0020)
    d = smin(d, egg(p, (0, -0.078, 0.070), (0.021, 0.014, 0.014)), 0.012)  # chin
    d = groove(d, z + 0.036 - 0.08 * (y - 0.03), 0.0014, 0.0022)  # the seam of the skull cap, which comes off at the back
    d = np.maximum(d, -(y + 0.080 + 0.9 * np.maximum(z - 0.012, 0)))  # open below
    d = np.maximum(d, -drum(p, (0, -0.2, -0.014), (0, -0.052, -0.014), 0.050, 0.004))
    return [(VINYL, d), (STEEL, drum(p, (0, -0.075, -0.014), (0, -0.045, -0.014), 0.030))]

def lathe(rings, k, sides=44):
    """A body of revolution about the neck's axis, which leans forward 9.2 degrees in its own axes. rings: (height, radius, slope of the outside)."""
    u, v, w = V(0, 0.9873, 0.1595), V(1, 0, 0), V(0, -0.1595, 0.9873); t = np.linspace(0, 2 * np.pi, sides, endpoint=False); a = []; g = []; f = []
    for i, (h, r, up) in enumerate(rings):
        for c, s in zip(np.sin(t), np.cos(t)): out = v * c + w * s; a.append(u * h + out * r); n = out * np.cos(up) + u * np.sin(up); g.append(n)
        if i:
            for j in range(sides): p, q = (i - 1) * sides + j, (i - 1) * sides + (j + 1) % sides; f += [(p, q, p + sides), (q, q + sides, p + sides)]
    return k, np.array(a), np.array(g), np.array(f)
def neck():
    L = 0.0439 / 2; m = 0.0062; q = np.pi / 2; c = np.linspace(-1, 1, 9)
    return [lathe([(h * (L - m), 0.0405 - 0.0055 * (1 - h * h) ** 0.7, np.clip(-h * 0.7, -1, 1)) for h in c], RUBBER)] + [lathe([(s * L * 0.999 - (m if s > 0 else 0), 0.030, -q), (s * L * 0.999 - (m if s > 0 else 0), 0.0430, -q), (s * L * 0.999 - (m if s > 0 else 0), 0.0430, -0.5), (s * L * 0.999 - (m if s > 0 else 0) + 0.0008, 0.0437, 0), (s * L * 0.999 + (0 if s > 0 else m) - 0.0008, 0.0437, 0), (s * L * 0.999 + (0 if s > 0 else m), 0.0430, 0.5), (s * L * 0.999 + (0 if s > 0 else m), 0.0430, q), (s * L * 0.999 + (0 if s > 0 else m), 0.0, q)], STEEL) for s in (-1, 1)]

def thorax(p):
    x, y, z = p.T; ax = np.abs(x); m = np.stack([ax, y, z], 1); q = p.copy(); q[:, 0] *= 1 + 0.10 * np.clip((-y - 0.02) / 0.12, 0, 1)
    d = box(q, (0, -0.002, 0.0150), (0.159, 0.150, 0.1095), 0.086)
    d = smin(d, rod(m, (0.045, 0.149, -0.008), (0.140, 0.119, -0.016), 0.050, 0.049), 0.018)
    d = smax(d, -egg(p, (0, -0.02, 0.155), (0.035, 0.16, 0.042)), 0.05)  # breastbone: a shallow valley
    d = smax(d, -egg(m, (0.215, 0.085, -0.016), (0.062, 0.080, 0.075)), 0.012)  # arm holes
    d = groove(d, np.where(z < 0, np.abs(x), 1), 0.0022, 0.003)  # zipper down the back
    d = groove(d, np.where(ax > 0.10, np.abs(z - 0.004), 1), 0.0016, 0.002)  # side seams
    hem = np.abs(np.linalg.norm((m - V(0.215, 0.085, -0.016)) / V(0.074, 0.092, 0.087), axis=1) - 1) * 0.08; d = groove(d, hem, 0.0016, 0.0018)
    d = np.maximum(d, -drum(p, (0, 0.145, -0.005), (0, 0.26, 0.02), 0.058, 0.006)); d = np.maximum(d, -(y + 0.135))
    s = drum(m, (0.120, 0.112, -0.018), (0.187, 0.112, -0.018), 0.030, 0.004); s = np.minimum(s, drum(m, (0.187, 0.112, -0.018), (0.193, 0.112, -0.018), 0.017, 0.002))
    base = np.minimum(drum(p, (0, 0.150, -0.007), (0, 0.186, -0.005), 0.047, 0.003), box(p, (0, 0.150, -0.010), (0.066, 0.012, 0.040), 0.004))
    return [(VINYL, d), (STEEL, s), (DARK, base)]

def abdomen(p):
    d = box(p, (0, 0, 0.003), (0.147, 0.10, 0.106), 0.084); d = smax(d, np.abs(p[:, 1]) - 0.085, 0.01); return [(VINYL, d)]

def pelvis(p):
    x, y, z = p.T; m = np.stack([np.abs(x), y, z], 1); d = box(p, (0, -0.003, -0.004), (0.170, 0.095, 0.097), 0.062); d = smin(d, sphere(m, (0.088, -0.036, 0.026), 0.066), 0.02); d = smin(d, sphere(m, (0.076, -0.045, -0.040), 0.068), 0.02)
    d = groove(d, np.where(z < 0.02, np.abs(x), 1), 0.006, 0.009); d = smax(d, y - 0.088, 0.01)
    return [(VINYL, d)]

def cuff(p, y0, y1, r0, r1, flat=0.0, back=0.0, rnd=0.010):
    """Flesh around a bone, from y0 down to y1, with rounded ends. back: how much the calf swells."""
    x, y, z = p.T; t = np.clip((y0 - y) / (y0 - y1), 0, 1); r = r0 + (r1 - r0) * t; c = back * np.sin(np.pi * np.clip(t * 1.25, 0, 1)); w = np.hypot(x * (1 + flat), z + c * 0.55) - r - c * 0.45
    q = np.stack([w + rnd, np.abs(y - (y0 + y1) / 2) - (y0 - y1) / 2 + rnd], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - rnd
def fork(p, y, to, half, w, r):
    """The two plates of a joint around a bolt at height y, down (or up) to `to`."""
    m = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1); a, b = min(y, to), max(y, to); plate = np.maximum(np.abs(m[:, 0] - half) - w, np.minimum(np.hypot(p[:, 1] - y, p[:, 2]) - r, np.maximum(np.abs(p[:, 2]) - r * 0.8, np.maximum(a - p[:, 1], p[:, 1] - b)))); return plate - 0.0008
def bolt(p, y, x, r): m = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1); return drum(m, (0, y, 0), (x, y, 0), r, 0.0015)

def upperarm(p):
    return [(VINYL, cuff(p, 0.108, -0.092, 0.0475, 0.0420, back=-0.004)), (STEEL, np.minimum(fork(p, 0.136, 0.09, 0.0235, 0.0045, 0.024), fork(p, -0.136, -0.08, 0.0225, 0.004, 0.0205))), (STEEL, drum(p, (0, 0.10, 0), (0, 0.118, 0), 0.028)), (BOLT, bolt(p, -0.136, 0.034, 0.0085)), (BOLT, bolt(p, 0.136, 0.034, 0.010))]
def forearm(p):
    d = cuff(p, 0.082, -0.108, 0.0405, 0.0275, back=0.003); return [(VINYL, d), (STEEL, np.minimum(drum(p, (0, 0.075, 0), (0, 0.112, 0), 0.0165), drum(p, (-0.0165, 0.114, 0), (0.0165, 0.114, 0), 0.019))), (STEEL, np.minimum(drum(p, (0, -0.10, 0), (0, -0.128, 0), 0.014), fork(p, -0.134, -0.112, 0.0135, 0.003, 0.0125))), (BOLT, bolt(p, -0.134, 0.021, 0.006))]

def hand(p):
    """Closed around a steering wheel that runs along z at (0, -0.055)."""
    d = box(p, (0.020, -0.020, 0.001), (0.0125, 0.040, 0.040), 0.012); d = smin(d, rod(p, (0.010, 0.022, 0), (0.014, 0.045, 0), 0.026, 0.021), 0.02)
    for i, z in enumerate((0.033, 0.0115, -0.0105, -0.031)):
        r = (0.0098, 0.0102, 0.0100, 0.0088)[i]; long = (0.97, 1.05, 1.0, 0.88)[i]; a = (0.021, -0.052, z); b = (0.0165, -0.083 * (0.95 + 0.05 * long), z); c = (-0.010 * long, -0.0935, z * 0.97); e = (-0.031 * long, -0.0755, z * 0.95)
        f = np.minimum(np.minimum(rod(p, a, b, r * 1.05, r), rod(p, b, c, r, r * 0.96)), rod(p, c, e, r * 0.95, r * 0.86)); d = smin(d, f, 0.006)
    t = np.minimum(rod(p, (0.012, 0.005, 0.030), (-0.010, -0.018, 0.046), 0.0135, 0.0118), rod(p, (-0.010, -0.018, 0.046), (-0.028, -0.048, 0.043), 0.0115, 0.0095)); d = smin(d, t, 0.010)
    return [(VINYL, d), (STEEL, np.minimum(drum(p, (0, 0.040, 0), (0, 0.062, 0), 0.0145), drum(p, (-0.009, 0.065, 0), (0.009, 0.065, 0), 0.0115)))]

def thigh(p):
    x, y, z = p.T; d = cuff(p, 0.158, -0.150, 0.0745, 0.0585, flat=0.03, rnd=0.022); d = smin(d, sphere(p, (0, 0.125, -0.010), 0.072), 0.02)
    k = smin(sphere(p, (0, -0.203, 0.004), 0.0555), drum(p, (0, -0.165, 0), (0, -0.200, 0), 0.050, 0.012), 0.012); k = np.maximum(k, np.abs(x) - 0.046); k = np.maximum(k, -np.maximum(np.abs(np.abs(x) - 0.036) - 0.0066, np.where(z < 0.018, -1, 1)))
    k = np.maximum(k, -(z + 0.034))  # flat behind, where the shin folds in
    return [(VINYL, d), (VINYL, k), (STEEL, drum(p, (0, -0.14, 0), (0, -0.175, 0), 0.036)), (BOLT, bolt(p, -0.206, 0.0500, 0.015))]
def shin(p):
    d = cuff(p, 0.108, -0.172, 0.0500, 0.0370, back=0.013, rnd=0.012); return [(VINYL, d), (STEEL, np.minimum(fork(p, 0.183, 0.095, 0.036, 0.0046, 0.0215), drum(p, (0, 0.090, 0), (0, 0.128, 0), 0.036))), (STEEL, np.minimum(drum(p, (0, -0.165, 0), (0, -0.215, 0), 0.0185), drum(p, (-0.020, -0.222, 0), (0.020, -0.222, 0), 0.0165)))]

def foot(p):
    x, y, z = p.T; c = 0.006 * np.clip((z - 0.02) / 0.1, 0, 1); w = np.interp(z, [-0.115, -0.09, -0.03, 0.05, 0.10, 0.135, 0.152], [0.020, 0.034, 0.033, 0.045, 0.046, 0.036, 0.014]); top = np.interp(z, [-0.12, -0.10, -0.03, 0.02, 0.07, 0.11, 0.15], [0.0, 0.030, 0.034, 0.022, 0.004, -0.008, -0.030])
    up = np.maximum(np.maximum(np.abs(x - c) - w, y - top), np.maximum(-0.047 - y, np.maximum(-0.112 - z, z - 0.150))); up = smax(np.abs(x - c) - w, y - top + 0.004 * (x - c) ** 2 / 0.0016, 0.026); up = smax(up, smax(-0.112 - z, z - 0.150, 0.02), 0.014); up = np.maximum(up, -0.048 - y); up = np.where(up > 0, up * 0.7, up)
    up = smin(up, drum(p, (0, 0.0, -0.052), (0, 0.050, -0.052), 0.041, 0.010), 0.016); up = np.maximum(up, -drum(p, (0, 0.018, -0.052), (0, 0.09, -0.052), 0.030, 0.004))
    lace = np.minimum.reduce([rod(p, (-0.016, 0.0355 - 0.0075 * i, -0.008 + 0.017 * i), (0.016, 0.0355 - 0.0075 * i, -0.008 + 0.017 * i), 0.0022) for i in range(4)]); up = groove(up, z - 0.088 + 6 * x * x, 0.0014, 0.0014)
    s = np.maximum(np.abs(x - c) - w - 0.003, np.maximum(-0.059 - y, y + 0.046)); s = np.maximum(s, np.maximum(-0.116 - z, z - 0.153)); s = np.maximum(s, -np.maximum(np.abs(z + 0.028) - 0.022, y + 0.053)); s = np.where(s > 0, s * 0.8, s)
    return [(SHOE, up), (SOLE, s), (DARK, lace), (STEEL, drum(p, (0, 0.0, -0.05), (0, 0.030, -0.05), 0.020))]

# name: formula, its box, grid (m), triangles
PARTS = {
    'head': (head, (-0.09, -0.11, -0.12), (0.09, 0.13, 0.13), 0.0016, 8000), 'neck1': neck, 'neck2': neck, 'neck3': neck,
    'thorax': (thorax, (-0.21, -0.17, -0.12), (0.21, 0.22, 0.15), 0.0026, 6000), 'abdomen': (abdomen, (-0.17, -0.12, -0.12), (0.17, 0.12, 0.13), 0.004, 1200), 'pelvis': (pelvis, (-0.19, -0.14, -0.14), (0.19, 0.12, 0.14), 0.003, 3000),
    'upperarmL': (upperarm, (-0.065, -0.18, -0.065), (0.065, 0.18, 0.065), 0.0017, 2200), 'forearmL': (forearm, (-0.06, -0.16, -0.06), (0.06, 0.15, 0.06), 0.0016, 2000), 'handL': (hand, (-0.06, -0.12, -0.06), (0.06, 0.09, 0.07), 0.0013, 3200),
    'thighL': (thigh, (-0.10, -0.28, -0.10), (0.10, 0.23, 0.10), 0.0022, 3200), 'shinL': (shin, (-0.075, -0.26, -0.085), (0.075, 0.22, 0.075), 0.002, 2400), 'footL': (foot, (-0.07, -0.075, -0.13), (0.07, 0.07, 0.17), 0.0017, 3000),
}

def build(name, fn, lo, hi, h, want):
    ax = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); shape = G.shape[:3]; P = G.reshape(-1, 3); vals = [np.concatenate(c) for c in zip(*[[d for _, d in fn(chunk)] for chunk in np.array_split(P, max(1, len(P) // 400000))])]; kinds = [k for k, _ in fn(P[:2])]
    out, layers = [], {}
    for k, v in zip(kinds, vals): layers.setdefault(k, []).append(v)
    verts, faces = {}, {}
    for k, v in layers.items():
        d = np.minimum.reduce(v).reshape(shape)
        if d.min() >= 0: continue
        a, f, _, _ = marching_cubes(d, 0.0, spacing=(h, h, h)); verts[k], faces[k] = a + V(*lo), f
    area = {k: np.linalg.norm(np.cross(verts[k][f[:, 1]] - verts[k][f[:, 0]], verts[k][f[:, 2]] - verts[k][f[:, 0]]), axis=1).sum() for k, f in faces.items()}; all_ = sum(area.values())
    for k, f in faces.items():
        n = int(want * (0.25 / len(faces) + 0.75 * area[k] / all_))
        a = verts[k].astype(np.float32); f = f[:, ::-1].astype(np.int32)
        for agg in (1.5, 2.5, 4):  # slow and exact first
            if len(f) > n * 1.02: a, f = fast_simplification.simplify(a, f, 1 - n / len(f), agg=agg)
        e = h * 0.6; g = np.zeros_like(a, float); pick = [i for i, q in enumerate(kinds) if q == k]
        for i in range(3):
            s = np.zeros(3); s[i] = e; both = [np.minimum.reduce([fn(a + s * sg)[j][1] for j in pick]) for sg in (1, -1)]; g[:, i] = both[0] - both[1]
        g /= np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None]
        # which way round the triangles go: outward
        c = np.cross(a[f[:, 1]] - a[f[:, 0]], a[f[:, 2]] - a[f[:, 0]]); 
        if (np.einsum('ij,ij->i', c, g[f[:, 0]]) > 0).mean() < 0.5: f = f[:, ::-1]
        out.append((k, a, g, f))
    return out

def main():
    made = {}
    for name, spec in PARTS.items():
        if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
        made[name] = spec() if callable(spec) else build(name, *spec); print(name, sum(len(f) for *_, f in made[name]), 'triangles', {k: len(f) for k, *_, f in made[name]})
    for name in list(made):
        if name.endswith('L'): made[name[:-1] + 'R'] = [(k, a * V(-1, 1, 1), g * V(-1, 1, 1), f[:, ::-1]) for k, a, g, f in made[name]]
    pack(made, 'dummy.bin', 60000)

def pack(made, name, scale):
    """All parts into one file: a head in JSON, corners in 16 bits, triangles, directions, materials."""
    parts, pos, nor, kind, idx, at = [], [], [], [], [], 0
    for part, list_ in made.items():
        start, tri = at, sum(len(i) for i in idx)
        for k, a, g, f in list_: pos.append(a); nor.append(g); kind.append(np.full(len(a), k)); idx.append(f + at); at += len(a)
        parts.append({'name': part, 'from': int(tri * 3), 'count': int(sum(len(f) for *_, f in list_) * 3), 'first': int(start), 'verts': int(at - start)})
    pos, nor, kind, idx = np.concatenate(pos), np.concatenate(nor), np.concatenate(kind), np.concatenate(idx); assert at < 65536, at; assert np.abs(pos * scale).max() < 32767
    head_ = json.dumps({'count': int(at), 'index': int(idx.size), 'scale': 1 / scale, 'parts': parts}).encode(); head_ += b' ' * (-len(head_) % 4)
    data = struct.pack('<I', len(head_)) + head_ + np.round(pos * scale).astype('<i2').tobytes() + idx.astype('<u2').tobytes(); data += np.round(nor * 127).astype('i1').tobytes() + kind.astype('u1').tobytes()
    out = os.path.join(HERE, '..', 'public', name); open(out, 'wb').write(gzip.compress(data, 9, mtime=0)); print(name, at, 'corners', idx.size // 3, 'triangles', os.path.getsize(out) // 1024, 'KB')

if __name__ == '__main__': main()
