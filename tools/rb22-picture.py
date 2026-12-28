"""The picture of the F1 car (app/data/models/redbull_rb22_2026.webp), put together from the pictures in its author's file; called by tools/rb22.mjs, needs Pillow and numpy.
   python3 -I tools/rb22-picture.py <folder with 08.png, 12.png ...> <out.webp> <places.json>
What the numbers in it mean is in app/src/render/livery.js: alpha says how much of a logo there is, or, on the bodywork, where the player's own paint is."""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageFilter

folder, out, places = pathlib.Path(sys.argv[1]), sys.argv[2], json.loads(pathlib.Path(sys.argv[3]).read_text())
Image.MAX_IMAGE_PIXELS = None
FLOOR = 10  # the least alpha: a browser may forget the colour of what is quite clear


def bodywork(im):
    """Navy with its pattern becomes the player's paint: alpha 10 (black) to 100 (as bright as it gets). Yellow, red, white and bare carbon stay: 255."""
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    drawn = np.maximum(a[..., 0], a[..., 1]) > 8
    blue = np.clip(a[..., 2] / 60, 0, 1)
    alpha = np.where(drawn, 255, FLOOR + 90 * blue).astype(np.uint8)
    return Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')


def logos(im):
    """The colour of a logo goes on under what is clear around it, or its edge would be dark from far away."""
    im = im.convert('RGBA')
    a = np.asarray(im).astype(np.float32)
    colour, alpha = a[..., :3] * a[..., 3:] / 255, a[..., 3]
    got, sure = np.zeros_like(colour), np.zeros(alpha.shape, np.float32)
    for step in (0, 2, 6, 16):
        c, w = colour, alpha
        if step:
            f = ImageFilter.BoxBlur(step)
            c = np.dstack([np.asarray(Image.fromarray(colour[..., k].astype(np.uint8)).filter(f), np.float32) for k in range(3)])
            w = np.asarray(Image.fromarray(alpha.astype(np.uint8)).filter(f), np.float32)
        new = (sure == 0) & (w > (8 if step else 127))
        got[new] = np.clip(c[new] * 255 / w[new][:, None], 0, 255)
        sure[new] = 1
    return Image.fromarray(np.dstack([got, np.maximum(alpha, FLOOR)]).astype(np.uint8), 'RGBA')


def smaller(im, size):
    """Halving the picture mixes the colours by how much of each there is."""
    return im if im.size == tuple(size) else im.resize(size, Image.LANCZOS)


sheet = Image.new('RGBA', tuple(places['size']), (20, 20, 22, 255))
for p in places['list']:
    im = Image.open(folder / p['file'])
    if 'rows' in p:
        im = im.crop((0, p['rows'][0], im.width, p['rows'][1]))
    im = bodywork(im) if p['kind'] == 'body' else logos(im) if p['kind'] == 'logo' else im.convert('RGBA')
    x, y, w, h = p['at']
    sheet.paste(smaller(im, (w, h)), (x, y))
sheet.save(out, quality=80, alpha_quality=80, method=5, exact=True)
# What each point sees, for the small copies: 512 x 512 colours of every picture.
for f in sorted(folder.glob('*.png')):
    (folder / (f.stem + '.rgba')).write_bytes(Image.open(f).convert('RGBA').resize((512, 512), Image.BOX).tobytes())
