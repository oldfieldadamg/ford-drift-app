"""Puts the drawings of the second livery into the F1 car's pictures; called by redcow.mjs with a folder, needs Pillow and numpy."""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageFilter

folder = pathlib.Path(sys.argv[1])
job = json.loads((folder / 'redcow.json').read_text())
Image.MAX_IMAGE_PIXELS = None


def wider(mask, by):
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(by * 2 + 1))) > 0


def filled(a, gone):
    """What was there before the bulls, as far as one can tell: each empty point takes the colour next to it, from the outside in."""
    a, open_ = a.copy(), gone.copy()
    while open_.any():
        left = open_.sum()
        for axis, way in ((0, 1), (1, 1), (0, -1), (1, -1)):
            near, free = np.roll(a, way, axis), ~np.roll(open_, way, axis)
            take = open_ & free
            a[take] = near[take]
            open_ &= ~take
        if open_.sum() == left:
            break
    return a


def over(a, art):
    """art, with its alpha, on a."""
    k = art[..., 3:].astype(np.float32) / 255
    return (a * (1 - k) + art[..., :3] * k + 0.5).astype(np.uint8)


# The bodywork. Red and white are only in the bulls; yellow is the sun behind them.
S = 2048
where = np.fromfile(folder / 'where.f32', np.float32).reshape(S, S, 3)
name = job['files']['body']
a = np.asarray(Image.open(folder / name).convert('RGB').resize((S, S), Image.BOX)).copy()
r, g, b = (a[..., k].astype(int) for k in range(3))
bulls = wider(((r > 60) & (g < r * 0.55)) | ((b > 90) & (r > 90)), 3)
x, y, z = (np.nan_to_num(where[..., k], nan=99.) for k in range(3))
side = (x > -19) & (x < -1) & (y > 5) & (y < 13)
clean = filled(a, bulls)
v, u = np.mgrid[0:S, 0:S] * 2
sun = np.where(side, ((x + 5.6) / 3.1) ** 2 + ((y - 10.2) / 2.45) ** 2 < 1, (abs(u - 2765) < 325 - np.clip(3290 - v, 0, 170) * 0.5) & (v > 3124) & (v < 3700))
clean[bulls & sun] = (229, 168, 0)
clean[bulls & side & ~sun & (clean[..., 0] > 60)] = (0, 0, 46)
nose = np.asarray(Image.open(folder / 'nose-art.png').convert('RGBA').resize((S, S), Image.BOX))
out = over(clean, nose)
p = job['side']
art = Image.open(folder / 'side-art.png').convert('RGBA')
art = np.asarray(art.resize((art.width // 2, art.height // 2), Image.BOX))
dots = p['dots'] / 2
i, j = (np.clip((q * dots).astype(int), 0, n - 1) for q, n in (((p['y1'] - y), art.shape[0]), ((x - p['x0']), art.shape[1])))
seen = art[i, j] * side[..., None]
out = over(out, seen)
Image.fromarray(out).save(folder / name.replace('.png', '-redcow.png'))

# The logos: the old ones go, the new ones are drawn in the same boxes.
for kind in ('logos', 'wheel'):
    name = job['files'][kind]
    im = Image.open(folder / name).convert('RGBA')
    for x0, y0, x1, y1 in job['clear'][kind]:
        ground = im.getpixel((x0 - 1, (y0 + y1) // 2))
        im.paste(ground if x0 > 3900 and x1 < 4000 else (0, 0, 0, 0), (x0, y0, x1, y1))
    im.alpha_composite(Image.open(folder / f'{kind}-art.png').convert('RGBA'))
    im.save(folder / name.replace('.png', '-redcow.png'))
