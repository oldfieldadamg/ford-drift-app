"""One picture for a person: the clothes on the left, the head and all small pieces (eyes, hair, helmet) on the right."""
import numpy as np
from PIL import Image, ImageDraw

WIDE, HIGH = 1024, 512
CLOTHES = 512  # the square for the clothes
GAP = 4


def islands(uv, point):
    """Which piece of the picture each triangle belongs to. uv, point: per corner."""
    key = {}
    corner = [key.setdefault((p, round(u * 4096), round(v * 4096)), len(key)) for p, (u, v) in zip(point, uv)]
    up = list(range(len(key)))

    def top(a):
        while up[a] != a:
            up[a] = up[up[a]]
            a = up[a]
        return a
    for i in range(0, len(corner), 3):
        a, b, c = (top(k) for k in corner[i:i + 3])
        up[b] = up[a]
        up[top(c)] = up[a]
    return np.array([top(corner[i]) for i in range(0, len(corner), 3)])


def groups(uv, which):
    """Boxes of the pieces, joined where they overlap: [[x0, y0, x1, y1], [pieces]]."""
    boxes = []
    for k in np.unique(which):
        q = uv[np.repeat(which == k, 3)]
        boxes.append([*q.min(0), *q.max(0), {k}])
    joined = True
    while joined:
        joined = False
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                a, b = boxes[i], boxes[j]
                if min(a[2], b[2]) > max(a[0], b[0]) and min(a[3], b[3]) > max(a[1], b[1]):
                    boxes[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]), a[4] | b[4]]
                    del boxes[j]
                    joined = True
                    break
            if joined:
                break
    return boxes


def pack(sizes, wide, high):
    """Places boxes, the tallest first, on shelves around what is there. Returns places or None."""
    free, places = [(0, 0, wide, high)], [None] * len(sizes)
    for i in sorted(range(len(sizes)), key=lambda i: (-max(sizes[i]), -min(sizes[i]))):
        w, h = sizes[i]
        fits = [(min(f[2] - f[0] - w, f[3] - f[1] - h), f) for f in free if f[2] - f[0] >= w and f[3] - f[1] >= h]
        if not fits:
            return None
        x, y = min(fits)[1][:2]
        places[i] = (x, y)
        cut = []
        for f in free:
            if x >= f[2] or x + w <= f[0] or y >= f[3] or y + h <= f[1]:
                cut.append(f)
                continue
            cut += [r for r in ((f[0], f[1], x, f[3]), (x + w, f[1], f[2], f[3]), (f[0], f[1], f[2], y), (f[0], y + h, f[2], f[3])) if r[2] - r[0] > 2 and r[3] - r[1] > 2]
        free = [a for a in cut if not any(a != b and a[0] >= b[0] and a[1] >= b[1] and a[2] <= b[2] and a[3] <= b[3] for b in cut)]
        free = list(dict.fromkeys(free))
    return places


def filled(rgb, known):
    """Spreads the colours into what nothing uses, so that nothing foreign shows at the edges and the file gets smaller."""
    levels, c, w = [], rgb.astype(np.float64) * known[..., None], known.astype(np.float64)
    while min(w.shape) > 1:
        levels.append((c, w))
        pad = lambda a: np.pad(a, [(0, a.shape[0] % 2), (0, a.shape[1] % 2)] + [(0, 0)] * (a.ndim - 2), mode='edge')
        c, w = pad(c), pad(w)
        c, w = (sum(a[i::2, j::2] for i in (0, 1) for j in (0, 1)) for a in (c, w))
    low = c / np.maximum(w, 1e-9)[..., None]
    for c, w in reversed(levels):
        big = np.repeat(np.repeat(low, 2, 0), 2, 1)[:c.shape[0], :c.shape[1]]
        share = np.minimum(w, 1)[..., None]
        low = np.where(w[..., None] > 0, c / np.maximum(w, 1e-9)[..., None], big) * share + big * (1 - share)
    return low


def compose(p, change=None):
    """p: from read.person(). Returns the picture (HIGH, WIDE, 4) and new places on it for every corner. change(kind, picture): paints on a source picture first."""
    uv, kinds, out = p['uv'].copy(), p['kinds'], np.zeros((HIGH, WIDE, 3))
    alpha, known, new = np.full((HIGH, WIDE), 255.0), np.zeros((HIGH, WIDE), bool), np.zeros_like(uv)
    uv[:, 1] = 1 - uv[:, 1]  # from the top, as in a picture
    source, pieces = {}, []
    for m, kind in enumerate(kinds):
        im = Image.open(p['pictures'][kind])
        source[kind] = change(kind, im) if change else im
        mine = np.repeat(p['material'] == m, 3)
        if not mine.any():
            continue
        if kind == 'body':
            pieces.append((kind, mine, [0, 0, 1, 1], 1))
            continue
        which = np.zeros(len(mine), int) - 1
        which[mine] = np.repeat(islands(uv[mine], p['point'][mine]), 3)
        uv[mine] = uv[mine].clip(0, 1)
        for box in groups(uv[mine], which[mine][::3]):
            here = mine & np.isin(which, list(box[4]))
            pieces.append((kind, here, box[:4], here.sum()))
    small = [q for q in pieces if q[0] != 'body']
    face = max((q for q in small if q[0] == 'head'), key=lambda q: q[3])
    size = lambda q, k: tuple(int(np.ceil((q[2][i + 2] - q[2][i]) * source[q[0]].size[i] / 2048 * k)) + GAP for i in (0, 1))
    placed = None
    for step in range(60):  # the face as large as it gets, the rest smaller and smaller until everything fits
        k = 512 * .98 ** (step // 2)
        sizes = [size(q, k * (.985 if q is face else .9 ** (step / 2 + 2) * (1.3 if q[0] == 'opacity' else 1))) for q in small]
        placed = pack(sizes, WIDE - CLOTHES, HIGH)
        if placed:
            break
    jobs = [(q, (CLOTHES + x, y), s) for q, (x, y), s in zip(small, placed, sizes)] + [(q, (0, 0), (CLOTHES, CLOTHES)) for q in pieces if q[0] == 'body']
    for (kind, here, box, _), (x, y), (w, h) in jobs:
        im, gap = source[kind], 0 if kind == 'body' else GAP // 2
        W, H = im.size
        cut = im.resize((w - 2 * gap, h - 2 * gap), Image.LANCZOS, box=(box[0] * W, box[1] * H, box[2] * W, box[3] * H))
        cut = np.asarray(cut.convert('RGBA'), float)
        at = (slice(y + gap, y + gap + cut.shape[0]), slice(x + gap, x + gap + cut.shape[1]))
        out[at] = cut[..., :3]
        new[here] = ((uv[here] - box[:2]) / (np.array(box[2:]) - box[:2]) * [cut.shape[1], cut.shape[0]] + [x + gap, y + gap]) / [WIDE, HIGH]
        # what triangles really use of it
        mask = Image.new('L', (WIDE, HIGH))
        d = ImageDraw.Draw(mask)
        for t in (new[here] * [WIDE, HIGH]).reshape(-1, 3, 2):
            d.polygon([tuple(q) for q in t], fill=1, outline=1)
        used = np.asarray(mask)[at] > 0
        if kind == 'opacity':
            solid = used & (cut[..., 3] > 150)
            known[at] |= solid
            alpha[at] = np.where(used, cut[..., 3], 255)
        else:
            known[at] |= used
    return np.dstack([filled(out, known), alpha]).clip(0, 255).round().astype(np.uint8), new
