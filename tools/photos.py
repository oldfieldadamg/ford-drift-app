# The photographed surfaces of the game, from polyhaven.com (CC0, https://polyhaven.com/license), into app/data/photos.webp, reliefs.webp and photos.json.
# python3 tools/photos.py <folder for the downloads>     needs Pillow and numpy; about 20 s, the downloads are kept
# Every photo becomes a square of SIDE pixels: its colour as the difference from its own average (0.5 is the average), and the slopes of its surface (red: towards the right, green: downwards).
# The game reads them by the names here, see app/src/world/photo-shader.js. A new photo for a surface: change its id, then rebuild.
import json, sys, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image

SIDE = 512
# name in the game, Poly Haven id, how strong its colours, how strong its slopes, how much of the uneven brightness is taken out so that no repeat shows
# hue: how much of its differences in tint is kept, not only light and dark
# ripples: how many the wind has blown into the sand, worked out here; the photo has none
# metres: how wide the photo is drawn, where that is not its real width
PHOTOS = [
  dict(name='asphalt', id='asphalt_04', colour=1.3, slope=1.2, even=0.8),
  dict(name='grass', id='leafy_grass', hue=0.6, colour=1.6, slope=1.6, even=0.8, metres=4),
  dict(name='dirt', id='brown_mud_dry', hue=0.6, colour=1, slope=1.1, even=0.8, metres=2.6),
  dict(name='mud', id='brown_mud_03', colour=1.3, slope=1.3, even=0.8, metres=3),
  dict(name='gravel', id='rocky_trail', hue=0.4, colour=1, slope=1, even=0.8, metres=2.6),
  dict(name='sand', id='dense_sand', colour=1, slope=1, even=0.95, metres=3, ripples=22),
  dict(name='sandstone', id='sandstone_cracks', colour=1.2, slope=1.2, even=0.8, metres=4.5),
  dict(name='forest', id='forest_leaves_03', colour=0.9, slope=1, even=0.8, metres=3),
  dict(name='rock', id='rock_face_03', colour=1.1, slope=1.2, even=0.7, metres=4),
  dict(name='concrete', id='concrete_layers_02', colour=1.1, slope=1, even=0.8, metres=3),
  dict(name='steel', id='corrugated_iron_02', colour=1.2, slope=1, even=0.8),
  dict(name='field', id='aerial_grass_rock', colour=0.9, slope=1, even=0.5, hue=0.15),
  dict(name='plaster', id='plastered_wall_04', colour=1.3, slope=1, even=0.8),
  dict(name='brick', id='brick_wall_001', colour=0.8, slope=1, even=0.8),
]
AGENT = {'User-Agent': 'game-texture-build/1.0'}
data = Path(__file__).resolve().parent.parent / 'app/data'

def load(url, to):
    if not to.exists():
        with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60) as r: to.write_bytes(r.read())
    return to

def blurred(a, wide):  # goes on over the edges, as the photo does
    f = np.fft.rfft2(a, axes=(0, 1))
    y, x = np.fft.fftfreq(a.shape[0])[:, None], np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(f * np.exp(-2 * (np.pi * wide) ** 2 * (x * x + y * y))[..., None], s=a.shape[:2], axes=(0, 1))

def ripples(many):  # their shade and slopes; long crooked waves that run out here and there and meet at the edges of the photo
    noise = lambda seed, wide: (lambda a: a / np.abs(a).max())(blurred(np.random.default_rng(seed).normal(size=(SIDE, SIDE, 1)), wide)[..., 0])
    y = np.arange(SIDE)[:, None] / SIDE
    turn = 2 * np.pi * (many * y + 1.6 * noise(1, 60) + 0.35 * noise(2, 14))
    high = (np.sin(turn) + 0.25 * np.sin(2 * turn + 1)) * np.clip(0.6 + 0.9 * noise(3, 45), 0.12, 1)  # steeper on the side away from the wind
    down, right = [(np.roll(high, -1, i) - np.roll(high, 1, i)) / 2 for i in (0, 1)]
    return 1 + 0.07 * high[..., None], np.stack([-right, down], -1) * 1.5

def square(file): return np.asarray(Image.open(file).convert('RGB').resize((SIDE, SIDE), Image.LANCZOS), np.float32) / 255

def main(folder):
    folder.mkdir(parents=True, exist_ok=True)
    colours, slopes, layers = [], [], []
    for p in PHOTOS:
        info = json.loads(load(f"https://api.polyhaven.com/info/{p['id']}", folder / f"{p['id']}.info.json").read_text())
        files = json.loads(load(f"https://api.polyhaven.com/files/{p['id']}", folder / f"{p['id']}.files.json").read_text())
        photo = square(load(files['Diffuse']['1k']['jpg']['url'], folder / f"{p['id']}_diff.jpg"))
        normal = square(load(files['nor_gl']['1k']['jpg']['url'], folder / f"{p['id']}_nor.jpg"))
        flat = photo.mean((0, 1)) * p['even'] / np.maximum(blurred(photo, SIDE / 10), 0.02) + (1 - p['even'])
        photo = photo * flat
        share = photo / photo.mean((0, 1))
        grey = share @ np.array([0.3, 0.55, 0.15], np.float32)
        share = grey[..., None] + (share - grey[..., None]) * p.get('hue', 1)
        share = 1 + (share - 1) * p['colour']
        if 'ripples' in p: share = share * ripples(p['ripples'])[0]
        share /= np.minimum(share, 2).mean((0, 1))
        colours.append(np.clip(share * 127.5 + 0.5, 0, 255).astype(np.uint8))
        n = normal * 2 - 1
        n = n[..., :2] / np.maximum(n[..., 2:], 0.25)
        n = (n - n.mean((0, 1))) * [1, -1] * p['slope']  # in the file green points up
        if 'ripples' in p: n = n + ripples(p['ripples'])[1] * [1, -1]
        out = np.full((SIDE, SIDE, 3), 128, np.uint8)
        out[..., :2] = np.clip(n * 127 + 128, 0, 255).astype(np.uint8)
        slopes.append(out)
        real = (info.get('dimensions') or [2000])[0] / 1000
        layers.append(dict(name=p['name'], metres=round(p.get('metres', real), 2)))
        print(p['name'], p['id'], real, 'm', ', '.join(info['authors']))  # they are named in README.md
    Image.fromarray(np.concatenate(colours)).save(data / 'photos.webp', quality=70, method=6)
    Image.fromarray(np.concatenate(slopes)).save(data / 'reliefs.webp', quality=70, method=6)
    (data / 'photos.json').write_text(json.dumps(dict(side=SIDE, layers=layers), separators=(',', ':')) + '\n')
    for f in ('photos.webp', 'reliefs.webp'): print(f, (data / f).stat().st_size // 1024, 'KB')

if __name__ == '__main__': main(Path(sys.argv[1]))
