# The asphalt photo and its relief for the scene of the test page, from the game's own: python3 tools/webgpu-test/pictures.py, 1 s (pip install pillow numpy)
import pathlib
import numpy as np
from PIL import Image
here = pathlib.Path(__file__).parent
data, out = here.parent.parent / 'app/data', here / 'public'
def layer(name): return np.asarray(Image.open(data / f'{name}.webp').convert('RGB').crop((0, 0, 512, 512))).astype(float)
Image.fromarray(layer('photos').astype('uint8')).save(out / 'ground.webp', quality=88)
s = (layer('reliefs')[..., :2] - 128) / 127 * 4  # slopes, as three.js wants them: a direction for each point
n = np.dstack([s, np.ones(s.shape[:2])])
n /= np.linalg.norm(n, axis=2, keepdims=True)
Image.fromarray(((n * 0.5 + 0.5) * 255).round().astype('uint8')).save(out / 'relief.webp', quality=92)
