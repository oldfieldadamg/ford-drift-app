"""Which parts of a person's picture are cloth that may get another colour: written into the picture's fourth channel (there it is free, only hair needs it for its holes)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from shape import BODY, LEGS, TOP


def chroma(rgb):
    r, g, b = (np.maximum(rgb[..., i], .02) for i in range(3))
    return np.stack([np.log(r / g), np.log(g / b)], -1)


def light(rgb):
    return rgb @ [.3, .59, .11]


def drawn(shape, uv, tri, value):
    """A map with value[k] where triangle k lies on the picture, 0 elsewhere."""
    h, w = shape
    im = Image.new('L', (w, h))
    d = ImageDraw.Draw(im)
    for t, v in zip(uv[tri].reshape(-1, 3, 2) * [w, h], value):
        d.polygon([tuple(q) for q in t], fill=int(v), outline=int(v))
    return np.asarray(im)


def dyed(im, q, tri, cast):
    """(picture, { top, legs: how light the cloth is, 0 to 1 })."""
    out, rgb = im.copy(), im[..., :3] / 255
    main = q['bones'][:, 0]
    cloth = np.isin(q['part'], [TOP, LEGS])
    t = tri.reshape(-1, 3)
    body, part = cloth[t].all(1), q['part']
    t = t[body]
    bone = drawn(im.shape[:2], q['uv'], t.reshape(-1), main[t[:, 0]] + 1)  # which bone a texel follows
    where = lambda *names: np.isin(bone, [i + 1 for i, b in enumerate(BODY) if b.split('.')[0] in names])
    hands, tone = where('hand', 'fingers', 'tips', 'thumb'), chroma(rgb)
    skin = np.median(tone[hands], 0)
    bare = (np.abs(tone - skin) < [.17, .2]).all(-1) & (bone > 0) & (not cast['long'])
    side = drawn(im.shape[:2], q['uv'], t.reshape(-1), np.where((part[t] == TOP).sum(1) >= 2, TOP, LEGS))
    mask = np.zeros(bone.shape, bool)
    ref = {}
    for k, name in ((TOP, 'top'), (LEGS, 'legs')):
        if name not in cast['dye']:
            ref[name] = 0
            continue
        mine = (side == k) & ~hands & ~where('foot', 'toes')
        if cast['only'] == 'blue':
            mine = (side == k) & (rgb[..., 2] > rgb[..., 0] * 1.3) & (rgb[..., 2] > rgb[..., 1] * 1.12)
        else:
            mine &= ~bare
        mask |= mine
        ref[name] = round(float(light(rgb[mine]).mean()), 3)
    soft = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.7)))
    out[..., 3] = np.where(bone > 0, soft, out[..., 3])
    # beside the cloth the mask goes on, so that no line shows where the pieces end
    return out, ref


def painted(im, q, cast, ref, top, legs):
    """The picture as it looks dyed, to check it here: what person-shader.js does."""
    rgb, a = im[..., :3] / 255, im[..., 3:] / 255
    return {TOP: rgb * (1 - a) + a * np.asarray(top) * np.minimum(light(rgb) / max(ref['top'], .01), 1.6)[..., None], LEGS: rgb * (1 - a) + a * np.asarray(legs) * np.minimum(light(rgb) / max(ref['legs'], .01), 1.6)[..., None]}
