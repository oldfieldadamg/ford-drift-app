"""Seats and steering wheel of the crash lab's Ford GT, whose model has none, into tools/crash-lab/public/ford_gt_2017-cabin.bin.
   python3 tools/crash-lab/dummy/gt.py      5 s; needs what sculpt.py needs
Our own shapes after photos of the 2017 car: a carbon shell fixed to the tub with black pads, a wheel that is flat above and below. The lines of the seat are those of CABINS.ford_gt_2017 in app/src/crash/dummy/cabins.js, once it is set for the dummy (seatAt, wheelAt)."""
import numpy as np
from sculpt import V, box, build, drum, groove, pack, rod, smax, smin, sphere
PAD, CARBON, STEEL, RIM, BUTTON = range(5)
PAN, BACK = ([-0.22, 0.25], [0.15, 0.225]), ([0.15, 0.555, 0.695, 0.93], [-0.215, -0.42, -0.45, -0.462])  # z, y and y, z of the lines the dummy sits on
WHEEL, AXIS, R = V(0.263, 0.7076, 0.1832), V(0, 0.343, -0.939), 0.163

def lines(p):
    """How far in front of the seat's surface a place is, and how wide the seat is there."""
    x, y, z = p.T; pan = (y - np.interp(z, *PAN) + 0.6 * np.minimum(0, 0.25 - z) ** 2 * 20 * 0) * 0.988; back = (z - np.interp(y, *BACK)) * np.interp(y, [0.15, 0.5, 0.7], [0.89, 0.93, 0.99]); s = smin(pan, back, 0.05); return s, pan, back
def seat(p):
    x, y, z = p.T; x = x - 0.263; ax = np.abs(x); s, pan, back = lines(p); up = np.clip((y - 0.20) / 0.1, 0, 1)
    w = np.where(back < pan + 0.02, np.interp(y, [0.2, 0.45, 0.58, 0.70, 0.80, 0.90], [0.235, 0.245, 0.235, 0.165, 0.128, 0.105]), 0.235)
    side = np.interp(y, [0.18, 0.30, 0.45, 0.56, 0.66, 0.72], [0.050, 0.075, 0.080, 0.060, 0.022, 0.012]); rise = side * np.clip((ax - 0.150) / 0.075, 0, 1) ** 1.6  # bolsters
    top = s - rise; ends = np.maximum(z - 0.262, y - 0.885); foam = smax(smax(top, -0.052 - s, 0.012), ax - w + 0.014, 0.016); foam = smax(foam, ends + 0.012, 0.02)
    line = np.where(back < pan, (y - 0.18) / 0.075, (z + 0.2) / 0.075); foam = groove(foam, np.where((ax < 0.145) & (y < 0.66), np.abs(line - np.round(line)) * 0.075, 1), 0.0035, 0.0045); foam = groove(foam, np.where(y < 0.70, np.abs(ax - 0.150 + 0.02 * up), 1), 0.0028, 0.006); foam = groove(foam, np.where(back < pan, np.abs(y - 0.70), 1), 0.003, 0.007)
    outer = smax(smax(s - rise - 0.004, -0.078 - s, 0.02), ax - w, 0.012); inner = np.maximum(s + 0.048 - rise * 1.15, ax - w + 0.010); shell = smax(np.maximum(outer, -inner), ends, 0.012); shell = np.maximum(shell, -(y - 0.045))
    hole = np.maximum(np.hypot((ax - 0.055) / 1.7, y - 0.655) - 0.012, 0) * 0 + np.hypot((ax - 0.062) / 1.9, y - 0.700) - 0.010; shell = np.maximum(shell, -np.where(back < pan, hole, 1)); foam = np.maximum(foam, -np.where(back < pan, hole, 1))
    q = p.copy(); q[:, 0] = ax; foot = np.minimum(box(q, (0.17, 0.105, 0.17), (0.012, 0.055, 0.03), 0.005), box(q, (0.17, 0.095, -0.17), (0.012, 0.045, 0.03), 0.005))
    return [(PAD, foam), (CARBON, shell), (STEEL, foot)]
def wheel(p):
    side, up = V(1, 0, 0), V(0, 0.939, 0.343); d = p - WHEEL; u, v, a = d @ side, d @ up, d @ AXIS; q = np.stack([u, v, a], 1); au = np.abs(u); m = np.stack([au, v, a], 1)
    ring = np.hypot(np.maximum(np.hypot(u, v) - R, (np.abs(v) - 0.138) * 1.0) * 1.0, a); flat = smax(np.hypot(u, v) - R, np.abs(v) - 0.142, 0.03); rim = np.hypot(flat, a) - 0.0155 - 0.0025 * np.exp(-((np.arctan2(v, au) - 0.45) / 0.18) ** 2); del ring
    rim = groove(rim, np.abs(np.arctan2(v, u) - np.pi / 2), 0.004, 0.0015)
    pad = box(q, (0, 0.0, -0.002), (0.066, 0.052, 0.024), 0.022); spoke = smin(box(m, (0.105, 0.016, -0.004), (0.052, 0.019, 0.009), 0.008), box(m, (0.105, -0.020, -0.006), (0.050, 0.012, 0.008), 0.007), 0.01); low = box(m, (0.022, -0.095, -0.006), (0.010, 0.052, 0.007), 0.005)
    keys = np.minimum.reduce([drum(m, (0.088 + 0.021 * i, 0.017 + 0.011 * j, 0.003), (0.088 + 0.021 * i, 0.017 + 0.011 * j, 0.0085), 0.0068, 0.0015) for i in range(2) for j in (-1, 1)]); column = drum(q, (0, 0, -0.03), (0, -0.0, -0.30), 0.042, 0.008, 0.056)
    return [(RIM, rim), (CARBON, np.minimum(spoke, low)), (PAD, np.minimum(pad, column)), (BUTTON, keys)]

if __name__ == '__main__':
    L = build('seat', seat, (0.0, 0.04, -0.60), (0.53, 0.92, 0.29), 0.0042, 9000); W = build('wheel', wheel, (0.07, 0.46, 0.06), (0.46, 0.92, 0.50), 0.0021, 9000)
    pack({'seat': L, 'far seat': [(k, a * V(-1, 1, 1), g * V(-1, 1, 1), f[:, ::-1]) for k, a, g, f in L], 'wheel': W}, 'ford_gt_2017-cabin.bin', 30000)
