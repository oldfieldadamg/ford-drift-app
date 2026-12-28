"""The east of the off-road park: Timber Ridge, a wooded mountain with a creek at its foot and snow on top. Used by make.py. It is real ground, 1 m laser heights of the U.S. Geological Survey (3D Elevation Program, public domain, prd-tnm.s3.amazonaws.com):

naches-1m.npy  1080 x 1620 m around the Naches Trail and Meadow Creek, a wagon road of 1853 over the Cascades and today a 4x4 trail, Washington:
               WA_KingCounty_2021_B21, and WA_EasternCascades_2019_B19 where that has nothing, top left corner at 620820 E, 5217660 N (UTM 10 N)
A copy lies in the project's files, offroad-park/tools-data/. Metres; x to the right, z down the map.
"""
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates

FROM = 1300                      # here the older part of the park ends
WIDER = 800                      # and so much comes on
LEFT, TOP, SEA = 1240, -90, 1380.  # where the piece lies in the park, and which height above the sea is 0 here
JOINS = 1262                     # from here on it takes over
ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))


def extend(old, OUT, folder):
    """Returns the ground out to x = FROM + WIDER: { ground, share: how much of it is this piece }."""
    rows = old.shape[0]
    Z, X = np.mgrid[-OUT:rows - OUT, -OUT:FROM + WIDER + OUT + 1].astype(float)
    real = np.load(folder / 'naches-1m.npy').astype(float) - SEA
    real = map_coordinates(real, [Z - TOP, X - LEFT], order=1, mode='nearest')
    before = np.hstack([old, np.repeat(old[:, -1:], WIDER, 1)])
    # The mountain's west side lies up to 100 m above the plain: its foot is let down to it, less and less over 480 m. Its own shape stays
    side = gaussian_filter1d(real[:, JOINS + OUT:JOINS + OUT + 40].mean(1) - before[:, JOINS + OUT], 45)
    real = real - side[:, None] * (1 - ease((X - JOINS) / 480))
    rng = np.random.default_rng(21)
    n = gaussian_filter(rng.standard_normal(Z.shape), 22, mode='wrap'); n /= n.std()
    k = ease((X - JOINS - 6 - 6 * n) / 60)
    return {'ground': before * (1 - k) + real * k, 'share': k}


# ---- where the trails run. The loops begin at the trailhead, TH
TH = (1296, 962)
ROAD = [(1240, 566), (1249, 640), (1244, 720), (1252, 800), (1262, 880), (1278, 930), TH]                    # from the Meadow Loop
WAGON = [TH, (1340, 930), (1420, 878), (1500, 832), (1580, 806), (1640, 790), (1700, 782), (1760, 792), (1830, 822), (1900, 848), (1960, 846), (2020, 836), (2050, 864), (2054, 910), (2072, 950), (2050, 996), (1996, 1040),
         (1930, 1064), (1850, 1086), (1760, 1106), (1660, 1106), (1570, 1078), (1500, 1052), (1440, 1018), (1392, 1000), (1346, 984)]
CREEK = [(1860, 1096), (1900, 1130), (1938, 1168), (1930, 1204), (1896, 1234), (1860, 1266), (1800, 1290), (1740, 1318), (1700, 1354), (1640, 1374), (1570, 1348), (1500, 1322), (1450, 1342), (1410, 1360), (1360, 1352),
         (1322, 1330), (1302, 1290), (1304, 1230), (1318, 1170), (1338, 1120), (1326, 1060), (1332, 1010), (1318, 982)]
SNOW = [(1610, 786), (1650, 762), (1690, 712), (1746, 676), (1752, 630), (1726, 540), (1690, 470), (1702, 416), (1760, 452), (1840, 494), (1920, 520), (1990, 520), (2040, 486), (2034, 444), (2012, 452), (2006, 476), (1970, 478), (1900, 462), (1820, 432), (1740, 384),
        (1660, 300), (1620, 230), (1606, 150), (1622, 92), (1652, 72), (1672, 104), (1690, 150), (1712, 186), (1726, 210)]
DOWN = [(1804, 226), (1840, 238), (1880, 252), (1912, 268), (1936, 294), (1966, 326), (2010, 348), (2042, 364), (2064, 394), (2070, 440), (2072, 490), (2072, 540), (2066, 576), (2062, 606), (2010, 640), (1950, 664), (1900, 694), (1908, 736), (1960, 762), (1964, 806), (1930, 838)]
LAB = (1732, 176, 1800, 242)     # the level ground of the Snow Lab: left, top, right, bottom
LEDGE = 130.5                    # and its height
