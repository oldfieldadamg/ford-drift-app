"""The parts that the desert models are made of: boards, pipes, rock walls, leaves. Lengths are metres, Z is up."""
import math
import random

import bmesh
from mathutils import Matrix, Vector as V, noise

KINDS = {'plain': 0, 'metal': 10, 'rock': 9, 'glass': 4, 'leaf': 40, 'lamp': 2, 'ribbed': 3, 'concrete': 7}  # material numbers of world/build/mesh.js; 40: sways, with a ragged outline
TAU = 2 * math.pi

def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
def clamp(v, a=0, b=1): return max(a, min(b, v))
def ease(t): t = clamp(t); return t * t * (3 - 2 * t)
def bumps(x, y=0, z=0): return noise.noise(V((x, y, z)))

class Piece:
    """Faces with a colour for each corner. smooth: neighbours that meet at a small angle are lit as one round surface."""
    rough = False  # for `far` shapes of things that were not given one: no cut edges, half the sides, small parts left out
    def __init__(s, seed=1): s.faces = []; s.r = random.Random(seed); s.boxes = []; s.rounds = []; s.cloth = []; s.people = []  # people: (x, y, height of the feet, turn, job), boxes: (x, y, half length, half width, turn), rounds: (x, y, radius): what stops a car

    def shade(s, c, k=.1): f = 1 + s.r.uniform(-k, k); return tuple(clamp(v * f) for v in c)

    def face(s, pts, colour, kind='plain', smooth=False, normal=None):
        s.faces.append(([V(p) for p in pts], colour if isinstance(colour, list) else [colour] * len(pts), kind, smooth, normal))

    def box(s, m, size, colour, kind='plain', chamfer=0):
        """m: where its middle is. chamfer: the long edges along x are cut, so that they catch the light."""
        x, y, z = (a / 2 for a in size); q = lambda *p: m @ V(p); e = chamfer
        if s.rough and max(size) < .3: return
        if s.rough: e = 0
        ring = [(y, z - e), (y - e, z), (-y + e, z), (-y, z - e), (-y, -z + e), (-y + e, -z), (y - e, -z), (y, -z + e)] if e else [(y, z), (-y, z), (-y, -z), (y, -z)]
        for i, a in enumerate(ring): b = ring[(i + 1) % len(ring)]; s.face([q(-x, *a), q(-x, *b), q(x, *b), q(x, *a)], colour, kind)
        s.face([q(x, *a) for a in ring], colour, kind); s.face([q(-x, *a) for a in ring[::-1]], colour, kind)

    def beam(s, a, b, wide, deep, colour, kind='plain', chamfer=0, up=(0, 0, 1)):
        a, b, up = V(a), V(b), V(up); x = (b - a).normalized()
        if abs(x.dot(up)) > .95: up = V((0, 1, 0))
        y = up.cross(x).normalized(); z = x.cross(y); m = Matrix((x, y, z)).transposed().to_4x4(); m.translation = (a + b) / 2
        s.box(m, ((b - a).length, wide, deep), colour, kind, chamfer)

    def tube(s, path, radii, sides, colour, kind='plain', cap=True, smooth=True, shape=None, tint=None, start=0):
        """shape(i, j): times the radius. tint(i, j): colour of a corner."""
        if s.rough: sides = max(3, (sides + 1) // 2)
        rings, last = [], None; path = [V(p) for p in path]; n = len(path)
        for i, p in enumerate(path):
            d = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
            y = V((0, 1, 0)) if last is None and abs(d.y) < .9 else V((1, 0, 0)) if last is None else last
            y = (y - d * d.dot(y)).normalized(); last = y; x = y.cross(d)
            rings.append([p + (x * math.cos(t) + y * math.sin(t)) * radii[i] * (shape(i, j) if shape else 1) for j in range(sides) for t in [start + TAU * j / sides]])
        c = tint or (lambda i, j: colour)
        for i in range(n - 1):
            for j in range(sides): k = (j + 1) % sides; s.face([rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]], [c(i, j), c(i, k), c(i + 1, k), c(i + 1, j)], kind, smooth)
        if cap: s.face(rings[-1], [c(n - 1, j) for j in range(sides)], kind); s.face(rings[0][::-1], [c(0, j) for j in range(sides)][::-1], kind)
        return rings

    def boulder(s, at, size, colour, wide=1.2, high=.75, cuts=9, turn=None, bevel=.09, kind='rock'):
        """A block with flat faces and worn edges: a ball cut by a few planes."""
        r = s.r; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1)
        for _ in range(cuts):
            d = V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(); g = bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=d * r.uniform(.52, .84), plane_no=d, clear_outer=True)
            e = [x for x in g['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
            if e: bmesh.ops.edgeloop_fill(b, edges=e)
        bmesh.ops.dissolve_limit(b, angle_limit=.3, verts=b.verts[:], edges=b.edges[:])
        if bevel and not s.rough: bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=1, affect='EDGES', profile=.5, clamp_overlap=True)
        t = r.uniform(0, TAU) if turn is None else turn; m = Matrix.Translation(at) @ Matrix.Rotation(t, 4, 'Z') @ Matrix.Rotation(r.uniform(-.2, .2), 4, 'X') @ Matrix.Diagonal((size * wide, size, size * high, 1)); flip = r.uniform(0, 99)
        for f in b.faces:
            pts = [m @ v.co for v in f.verts]; c = [mix(colour, (.36, .21, .15), clamp(.45 * bumps(q.x * .7 / size + flip, q.y * .7 / size, q.z * 1.6 / size) + .1, 0, .4)) for q in pts]; s.face(pts, c, kind, True)
        b.free()

    def skin(s, rows, kind='rock', closed=True, smooth=True):
        """rows: lists of (place, colour), all of the same length."""
        for a, b in zip(rows, rows[1:]):
            n = len(a)
            for k in range(n if closed else n - 1):
                j = (k + 1) % n; q = [a[k], a[j], b[j], b[k]]
                for t in ((0, 1, 2), (0, 2, 3)): s.face([q[i][0] for i in t], [q[i][1] for i in t], kind, smooth)

    def blade(s, a, b, wide, colour, tip=None, side=None, normal=None, kind='leaf'):
        """One leaf: a thin triangle."""
        a, b = V(a), V(b); d = b - a; w = V(side) if side else d.cross(V((s.r.gauss(0, 1), s.r.gauss(0, 1), s.r.gauss(0, .4)))); w = w.normalized() * wide / 2
        s.face([a - w, a + w, b], [colour, colour, tip or colour], kind, False, normal)

    def sheet(s, picture, corners, wind=0, both=True):
        """A flag, banner or board with a picture (cloths.py). corners: bottom left, bottom right, top right, top left as it is read. wind: 1 ripples."""
        s.cloth.append([picture, [round(v, 3) for q in corners for v in (q[0], q[2], -q[1])], wind, int(both)])

    def block(s, c, size, colour, kind='plain', chamfer=0, turn=0): s.box(at(*c, turn), size, colour, kind, chamfer)

    def disc(s, a, b, radius, sides, colour, kind='plain', inner=None): s.tube([a, b], [radius, radius if inner is None else inner], sides, colour, kind)

def at(x, y, z=0, turn=0): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, 'Z')
