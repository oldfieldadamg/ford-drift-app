"""Makes app/data/tracks/survey-motorland.json: MotorLand SP (Nanbu, Aomori) from the laser heights and aerial photos of Japan's mapping agency (GSI). The course behind Assetto Corsa's Drift track.

  pip install numpy scipy pillow shapely
  python3 tools/survey/motorland.py --raw=folder    the folder with the tiles; without them it fetches them first

The edges of the asphalt and the lap are in motorland-shape.json, in game units: found by colour on the photo (45 cm to a pixel), then smoothed; the paddock's edge under the parked cars is drawn by hand.
Heights are measured, never drawn. Sources: GSI Tiles (dem1a_png, dem_png, seamlessphoto), processed. What stands there (venue) comes from motorland-site.*.
"""
import base64, json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates, convolve1d
from shapely import contains_xy, distance, points as as_points
from shapely.geometry import LineString, Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = next((a[6:] for a in sys.argv if a.startswith('--raw=')), os.path.join(HERE, 'raw'))
Z, TX, TY = 17, 117013, 49409                   # 9 x 9 tiles, 2.1 km; everything below in their pixels
METRE = 10.17                                   # game units
LAT = 40.433
MPP = 156543.03392 * math.cos(math.radians(LAT)) / 2 ** Z
U = MPP * METRE                                 # game units per pixel
AT = (59912616 / 2 - TX * 256, 25299876 / 2 - TY * 256) # this pixel is 0, 0 in the game
SIZE = (310, 330)                               # pixels a car can go
S = json.load(open(os.path.join(HERE, 'motorland-shape.json')))
px = lambda q: [(x / U + AT[0], z / U + AT[1]) for x, z in q]

def fetch(layer, z, ext, box):
    k = 2.0 ** (z - Z); todo = [(x, y) for x in range(int(box[0] * k), int(box[2] * k) + 1) for y in range(int(box[1] * k), int(box[3] * k) + 1)]
    os.makedirs(RAW, exist_ok=True)
    def one(at):
        path = os.path.join(RAW, f'{layer}_{z}_{at[0]}_{at[1]}.{ext}')
        if not os.path.exists(path):
            r = urllib.request.Request(f'https://cyberjapandata.gsi.go.jp/xyz/{layer}/{z}/{at[0]}/{at[1]}.{ext}', headers={'User-Agent': 'track-tool'})
            try: data = urllib.request.urlopen(r, timeout=30).read()
            except urllib.error.HTTPError as e:
                if e.code != 404: raise
                return at, None
            with open(path, 'wb') as f: f.write(data)
        return at, np.asarray(Image.open(path).convert('RGB'))
    with ThreadPoolExecutor(8) as pool: got = list(pool.map(one, todo))
    x0, y0 = min(a[0] for a, _ in got), min(a[1] for a, _ in got); none = sum(im is None for _, im in got)
    if none: print(layer, none, 'of', len(got), 'tiles do not exist')
    out = np.zeros(((max(a[1] for a, _ in got) - y0 + 1) * 256, (max(a[0] for a, _ in got) - x0 + 1) * 256, 3), np.uint8); out[..., 0] = 128
    for (x, y), im in got:
        if im is not None: out[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = im
    return out, x0, y0
def heights(im):
    v = im[..., 0].astype(np.int64) * 65536 + im[..., 1].astype(np.int64) * 256 + im[..., 2]
    h = np.where(v > 8388608, v - 16777216, v) * 0.01; bad = v == 8388608
    return h, bad
def filled(h, bad): return h[tuple(distance_transform_edt(bad, return_distances=False, return_indices=True))] if bad.any() else h # nearest measured point
def sample(a, x, y, order=1): return map_coordinates(a, [np.subtract(y, 0.5), np.subtract(x, 0.5)], order=order, mode='nearest')
def pack(a, kind): return base64.b64encode(a.astype(kind).tobytes()).decode()
def mesh(x0, y0, G, nx, ny): return np.meshgrid(x0 + np.arange(nx) * G, y0 + np.arange(ny) * G)

near, nx0, ny0 = fetch('dem1a_png', 17, 'png', (TX, TY, TX + 8, TY + 8)); assert (nx0, ny0) == (TX, TY)
H, bad = heights(near)
lon = 141.396990; tx = lambda lon: (lon + 180) / 360 * 2 ** Z; ty = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** Z
F, fx0, fy0 = fetch('dem_png', 13, 'png', (tx(lon - 0.13), ty(LAT + 0.09), tx(lon + 0.13), ty(LAT - 0.09))); F = filled(*heights(F))
k13 = 2.0 ** (13 - Z)
if bad.any(): # no laser flight there: the older, coarser map, moved to the same height
    yy, xx = np.nonzero(bad); H = H.copy(); H[yy, xx] = sample(F, (TX * 256 + xx + 0.5) * k13 - fx0 * 256, (TY * 256 + yy + 0.5) * k13 - fy0 * 256, 1); print('not measured by laser: %.0f%% of 2.1 km' % (bad.mean() * 100))
photo, px0, py0 = fetch('seamlessphoto', 16, 'jpg', (TX, TY, TX + 8, TY + 8))
close, cx0, cy0 = fetch('seamlessphoto', 18, 'jpg', (TX + 3, TY + 4, TX + 5, TY + 6))

course = Polygon(px(S['outer']), [px(i) for i in S['islands']]).buffer(0); assert course.geom_type == 'Polygon', course.geom_type
X0, Y0, NX, NY = round(AT[0]) - 16, round(AT[1]) - 16, SIZE[0] + 32, SIZE[1] + 32
gx, gy = mesh(X0 + 0.5, Y0 + 0.5, 1, NX, NY)
off = distance(as_points(gx, gy), course.boundary) * np.where(contains_xy(course, gx, gy), -1, 1) # pixels from the edge of the asphalt
raw = H[Y0:Y0 + NY, X0:X0 + NX]; assert not bad[Y0:Y0 + NY, X0:X0 + NX].any()
LOW = math.floor(raw[off < 0].min()) - 1.0      # metres above the sea: height 0 in the game
# Asphalt is laid smooth, and the scanner's noise would shake the car like cobblestones: evened out over about 3 m, and smaller shapes come back only where they stand out from the noise (as in ebisu-minami.py).
inside = (off < 0).astype(float)
def even(h, by): return gaussian_filter(h * inside, by) / np.maximum(gaussian_filter(inside, by), 1e-9)
def curve(h):
    f = lambda a: convolve1d(convolve1d(a, [1 / 8, 3 / 4, 1 / 8], 0), [1 / 8, 3 / 4, 1 / 8], 1); return f(h * inside) / np.maximum(f(inside), 1e-9)
def twice(by): once = even(raw, by); return once + even(raw - curve(once), by)
base, detail = twice(3.2), twice(1.2); detail = detail - base
power = even(detail ** 2, 2.5); noise = np.median(power[off < -2]); keep = even(np.clip(1 - 3 * noise / np.maximum(power, 1e-12), 0, 1), 1)
smooth = base + keep * detail; k = np.clip(0.5 - off, 0, 1); fine = raw * (1 - k) + smooth * k
print(f'asphalt {course.area * MPP ** 2:.0f} m2; smoothing moved it by {np.std((smooth - raw)[off < -1]) * 100:.1f} cm on average, {np.abs((smooth - raw)[off < -1]).max() * 100:.0f} cm at most; noise {noise ** 0.5 * 100:.1f} cm')

WG, WN = 16, 143
wide = sample(gaussian_filter(H, 3), *mesh(8, 8, WG, WN, WN))
FG, FN = 128, 150; gx2, gy2 = mesh(AT[0] + 155 - FG * 75, AT[1] + 165 - FG * 75, FG, FN, FN)
far = sample(gaussian_filter(F, 3), (TX * 256 + gx2) * k13 - fx0 * 256, (TY * 256 + gy2) * k13 - fy0 * 256)

# What grows there, from the photo: 0 meadow, 1 to 8 how much forest, 9 road or bare ground. Dead grass is tan, asphalt grey, trees dark or green
def cover_of(photo, x, y, soft):
    p = photo.astype(float); s = [gaussian_filter(p[..., c], soft) for c in range(3)]; light = (s[0] + s[1] + s[2]) / 3; warm = s[0] - s[2]; green = s[1] - (s[0] + s[2]) / 2; rough = gaussian_filter(np.abs(p.mean(2) - gaussian_filter(p.mean(2), 1.5)), soft * 2)
    v = np.clip((118 - light) / 5 + (rough - 5) * 0.6, 0, 8); v = np.where((warm < 5) & (green < 5) & (light > 95) & (rough < 6), 9, v)
    return sample(v, x, y, 0).round().astype(np.uint8)
cx, cy = mesh(4, 4, 8, 287, 287); cover = cover_of(photo, (TX * 256 + cx) / 2 - px0 * 256, (TY * 256 + cy) / 2 - py0 * 256, 1.5)
bx, by = mesh(X0 + 1, Y0 + 1, 2, NX // 2, NY // 2); beside = cover_of(close, (TX * 256 + bx) * 2 - cx0 * 256, (TY * 256 + by) * 2 - cy0 * 256, 3)

lap = np.array(S['lap']); length = np.hypot(*np.diff(np.vstack([lap, lap[:1]]), axis=0).T).sum() / METRE
up = sample(fine, lap[:, 0] / U + AT[0] - X0, lap[:, 1] / U + AT[1] - Y0); step = max(1, round(len(lap) / (length * METRE / 40)))
room = [min(course.boundary.distance(LineString([p, p])), 99) * MPP for p in px(lap)]
print(f'lap {length:.0f} m, the middle is {min(room):.1f} to {max(room):.1f} m from the edge; heights on it {up.min():.1f} to {up.max():.1f} m, base {LOW}')
site = os.path.join(HERE, 'motorland-site.json'); venue = json.load(open(site)) if os.path.exists(site) else dict(green=[], white=[], kerbs=[], walls=[], stands=[], buildings=[], open=[])
def grid(x0, y0, G, h, step):
    d = np.round((h - LOW) * METRE / step); assert np.abs(d).max() < 32767, np.abs(d).max()
    return dict(x0=round((x0 - AT[0]) * U, 3), z0=round((y0 - AT[1]) * U, 3), G=round(G * U, 6), nx=h.shape[1], nz=h.shape[0], step=step, d=pack(d, '<i2'))
track = dict(
  name='MotorLand SP', stars=2, width=84, theme='minami', real='JP', tags=['drift', 'race'], rural=True,
  desc=f'Real place, real scale: the drift and kart course near Hachinohe in Aomori, Japan, that many know from other games. {length / 1000:.2f} km with hairpins, an oval and quick changes of side. Slopes are measured by laser from the air.',
  src='Heights and photos: GSI Tiles of the Geospatial Information Authority of Japan, processed.',
  ww=round(SIZE[0] * U), wh=round(SIZE[1] * U), ctrl=[[round(x, 1), round(z, 1)] for x, z in lap[::step]],
  survey=dict(fine=grid(X0 + 0.5, Y0 + 0.5, 1, fine, 0.02), wide=grid(8, 8, WG, wide, 0.2), far=grid(gx2[0, 0], gy2[0, 0], FG, far, 0.5),
    edge=dict(x0=round((X0 + 0.5 - AT[0]) * U, 3), z0=round((Y0 + 0.5 - AT[1]) * U, 3), G=round(U, 6), nx=NX, nz=NY, d=pack(np.clip(np.round(off * MPP * 10), -127, 127), 'i1')),
    cover=dict(x0=round((4 - AT[0]) * U, 1), z0=round((4 - AT[1]) * U, 1), G=round(8 * U, 5), nx=287, nz=287, d=pack(cover, 'u1')),
    beside=dict(x0=round((X0 + 1 - AT[0]) * U, 1), z0=round((Y0 + 1 - AT[1]) * U, 1), G=round(2 * U, 5), nx=NX // 2, nz=NY // 2, d=pack(beside, 'u1'))),
  venue=dict(islands=S['islands'], **venue))
out = os.path.join(HERE, '../../app/data/tracks/survey-motorland.json')
with open(out, 'w') as f: json.dump(track, f, separators=(',', ':'), ensure_ascii=False); f.write('\n')
print(os.path.getsize(out) // 1024, 'KB')
if '--look' in sys.argv:
  k = np.linspace(0, len(lap), 27)[:-1].astype(int); print('heights along the lap:', [round(float(v), 1) for v in up[k]])
  g = np.clip((np.where(off < 0, smooth, raw) - LOW) / (np.percentile(raw, 98) - LOW), 0, 1) * 255
  Image.fromarray(np.hstack([g.astype(np.uint8), np.repeat(np.repeat(beside, 2, 0), 2, 1)[:NY, :NX] * 28])).resize((NX * 6, NY * 3), 0).save('/tmp/motorland.png')
