"""Makes app/data/tracks/survey-ebisuminami.json: Ebisu Minami from the laser heights and aerial photos of Japan's mapping agency (GSI) and OpenStreetMap.

  pip install numpy scipy pillow shapely
  python3 tools/survey/ebisu-minami.py --raw=folder    the folder with the tiles; without them it fetches them first (about 250 small files)

Everything traced by hand is in dem pixels of zoom 17, counted from tile 116638, 50719: 1 pixel = 0.9457 m, x to the east, y to the south.
The edges, kerbs, walls and buildings were traced on the photo of 2015, when the course was paved. The heights are measured, never drawn.
Sources: GSI Tiles (dem1a_png, dem_png, nendophoto2015, seamlessphoto), processed. Course outline checked with OpenStreetMap (ODbL).
"""
import base64, json, math, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import convolve1d, distance_transform_edt, gaussian_filter, map_coordinates
from shapely import contains_xy, distance, points as as_points
from shapely.geometry import LineString, Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = next((a[6:] for a in sys.argv if a.startswith('--raw=')), os.path.join(HERE, 'raw'))
TX, TY, Z = 116638, 50719, 17
METRE = 10.17                                   # game units
MPP = 156543.03392 * math.cos(math.radians(37.6413)) / 2 ** Z
U = MPP * METRE                                 # game units per pixel
AT = (1205, 865)                                # this pixel is 0, 0 in the game
SIZE = (400, 285)                               # pixels a car can go
LOW = 484.0                                     # metres above the sea: height 0 in the game

# ---- traced ----
ASPHALT = [ # outer edge, clockwise from the north-west corner
  (1257, 914), (1262, 911), (1270, 909.3), (1280, 908.3), (1290, 908), (1300, 908.6), (1310, 910), (1320, 912.8), (1328, 916), (1335, 920.3), (1342, 926), (1349, 932), (1356, 938), (1362, 944), (1368, 951),
  (1374, 958), (1381, 965), (1388, 972), (1395, 979), (1401, 985.5), (1406.5, 992), (1412, 996), (1418, 1000), (1424, 1003), (1430, 1007), (1440, 1011), (1450, 1015), (1460, 1017.5), (1470, 1020), (1480, 1022),
  (1488, 1024), (1495, 1027), (1501, 1029), (1507, 1033), (1513.5, 1039.3), (1524, 1042.6), (1535, 1046.2), (1541, 1047.2), (1547, 1047.6), (1553, 1049.6), (1560, 1053.8), (1567, 1059), (1573, 1064.5), (1577, 1069), (1578.8, 1073), (1579, 1080),
  (1577.5, 1086.5), (1574, 1093), (1568.5, 1100), (1561, 1107), (1552, 1112.8), (1541, 1117.5), (1530, 1121), (1520, 1123.6), (1510, 1124.8), (1500, 1124.4), (1490, 1123.4), (1482, 1122.4), (1477.5, 1112),
  (1450, 1096), (1434, 1087.5), (1402, 1069.8), (1398.5, 1065), (1395, 1058), (1395.3, 1043), (1393, 1036.5), (1389, 1030.5), (1383, 1024.5), (1378, 1018.5), (1372, 1010.8), (1365, 1006.2), (1357, 1001.3), (1351, 996), (1347, 989),
  (1344.3, 982), (1341, 973), (1336, 964), (1331, 956.5), (1325, 950.5), (1318.5, 946.3), (1312, 942.6), (1305, 941.2), (1298, 942.2), (1293, 945), (1290.6, 949), (1291.2, 953), (1294, 956), (1299, 953.5), (1303.5, 951.5),
  (1307, 954), (1310, 960), (1314, 967), (1317.8, 975), (1319.8, 982), (1318.8, 988), (1315, 994), (1310, 1001), (1305, 1007), (1300, 1012.5), (1297, 1013.3), (1288, 1008.6), (1284.5, 1003.5), (1278, 997), (1270, 988.5), (1262, 980),
  (1255, 972.3), (1248, 964.3), (1242, 959), (1237, 954), (1235.3, 949), (1237, 943), (1240, 938.5), (1243.5, 933.5), (1247, 927.5), (1251, 921), (1254, 916.8)]
ISLANDS = [
  [(1297, 929), (1295, 926), (1290, 926.8), (1284, 928.8), (1277, 932), (1271, 936), (1268, 941), (1267.8, 946), (1270, 950.5), (1273, 955), (1277, 959.5), (1283, 964.3), (1288, 968.3), (1293, 972), (1294.2, 970.6), (1291, 966), (1286, 960.5), (1281, 955), (1277.3, 950), (1275.6, 945), (1277, 940), (1281, 937), (1287, 934.6), (1293, 933.3), (1296.6, 931.5)],
  [(1311.5, 927), (1314, 924.6), (1319, 925.6), (1326, 928.6), (1333, 933), (1340, 938.6), (1346, 944.6), (1351, 951), (1351, 953.6), (1348, 952), (1343, 947.3), (1336, 942), (1329, 937.4), (1321, 933.2), (1313, 930.3)],
  [(1378, 982.8), (1373, 983.5), (1369, 986), (1366.6, 989), (1365.6, 992.5), (1366.6, 996), (1370, 999), (1375, 1001), (1382, 1004), (1390, 1007), (1396, 1010.5), (1401, 1015.2), (1405, 1021), (1407.3, 1027), (1407.8, 1032), (1407, 1037), (1405.6, 1042), (1405.6, 1047.5), (1408.5, 1048.5), (1415, 1046), (1420, 1037), (1427, 1026), (1424, 1021), (1418, 1018), (1410, 1012.6), (1402, 1005), (1395, 998), (1388, 991), (1382, 984.5)],
  [(1538, 1063.3), (1543, 1061.6), (1549, 1063), (1555, 1067), (1559, 1071.5), (1559.6, 1077), (1557, 1081.5), (1553, 1086), (1547, 1091), (1540, 1095.3), (1532, 1098.5), (1524, 1100.8), (1517.5, 1101.6), (1518, 1098), (1522, 1090), (1525, 1085), (1530, 1078), (1534, 1070)]]
GREEN = [ # painted run-off
  [(1371, 1009.4), (1381, 1014.3), (1387, 1019), (1391.6, 1025), (1394.4, 1032), (1395.4, 1042), (1393, 1036.5), (1389, 1030.5), (1383, 1024.5), (1378, 1018.5)],
  [(1405.8, 1047.8), (1407.6, 1047.8), (1412.5, 1055.5), (1411, 1057.6), (1408, 1055), (1405.8, 1051)],
  [(1418, 1059.5), (1417, 1063), (1419.5, 1066.5), (1427, 1070.3), (1440, 1077.5), (1452, 1084), (1464, 1090.8), (1476, 1097), (1478, 1095.2), (1468, 1089.8), (1458, 1084.6), (1448, 1079), (1438, 1073), (1430, 1068.8), (1422.5, 1064.8), (1420, 1062)],
  [(1507, 1094), (1513, 1092.6), (1519, 1090.6), (1524.5, 1086.5), (1522, 1090), (1518, 1098), (1517.5, 1101.4), (1510, 1102.4), (1503, 1102.4), (1507, 1099.4)],
  [(1575.5, 1073), (1577, 1078), (1576, 1084), (1572.5, 1091), (1567, 1098), (1560, 1104), (1555, 1107.5), (1556.5, 1108.6), (1562, 1105), (1568, 1099), (1573.4, 1092), (1577, 1085.5), (1578.4, 1079.5), (1578, 1073.5)],
  [(1512, 1121.6), (1520, 1119), (1528, 1116), (1529, 1119.4), (1520, 1122.6), (1513, 1123.8)]]
MIDDLE = [ # what the lap follows, from the start line: along the stands, down to the wall, back up, over the top, and down to the jump
  (1445, 1085.5), (1457, 1092), (1470, 1098.8), (1485, 1105), (1500, 1108.6), (1515, 1109.6), (1530, 1107.3), (1543, 1102.6), (1554, 1096), (1563, 1087), (1567.5, 1077), (1566, 1067), (1559, 1059.5), (1550, 1055.4), (1541, 1055.6), (1533.5, 1060.3),
  (1528, 1068), (1522.5, 1076), (1514, 1083), (1503, 1086.8), (1492, 1087.5), (1480, 1085), (1468, 1079.4), (1457, 1071.8), (1449, 1062.5), (1444.5, 1052), (1441.5, 1041.5), (1437.5, 1031), (1431, 1021.5), (1422.5, 1013), (1413, 1005), (1403, 996), (1393, 986.3), (1382, 975),
  (1370, 962.5), (1358, 949.5), (1346.5, 938), (1335, 928), (1322, 920.3), (1308, 916.4), (1293, 915.5), (1279, 918), (1267.5, 924), (1259, 933.5), (1255.5, 945.5), (1257.5, 957.5), (1263.5, 968.5), (1272, 978.8), (1282.5, 986.3), (1293.5, 988.6), (1303, 985.6), (1308, 978.6), (1306.6, 970),
  (1300, 963), (1291.6, 960.8), (1285, 954), (1283.2, 946.4), (1286, 940), (1293, 937), (1302, 936.4), (1312, 937), (1321.5, 940.8), (1330.5, 948), (1338.5, 957.8), (1345, 969), (1349.8, 980.5), (1353.8, 990), (1360.4, 998.6), (1370, 1005.4), (1381, 1011.4), (1391, 1018.6), (1397.2, 1028), (1399.8, 1038), (1400.6, 1048.6), (1405.4, 1059), (1414, 1066.8), (1424.5, 1073.6), (1434.5, 1079.6)]
WHITE = [ # painted edge lines
  [(1347, 989), (1351, 996), (1357, 1001.3), (1365, 1006.2), (1371, 1009.4), (1381, 1014.3)], [(1384, 1004.4), (1390, 1007), (1396, 1010.5), (1401, 1015.2), (1405, 1021), (1407.3, 1027), (1407.8, 1032)],
  [(1417.4, 1064), (1420, 1066.8), (1428, 1070.8), (1440, 1077.6), (1452, 1084.2), (1464, 1090.8), (1477, 1097.4)], [(1436, 1053.5), (1438, 1060), (1442, 1067), (1446.5, 1073), (1452, 1077.4), (1460.5, 1082)],
  [(1457, 1070), (1464, 1073.5), (1471, 1077), (1479, 1080), (1488, 1081.8), (1498, 1081.8), (1505, 1080.6)], [(1484, 1113), (1490, 1115), (1498, 1116.6), (1507, 1116.8), (1515, 1115.8), (1523, 1114.8)],
  [(1529, 1058), (1533, 1053.6), (1540, 1049.2), (1546, 1048.4), (1552, 1050.2)], [(1567.6, 1062), (1570.4, 1068), (1571.6, 1074), (1571.6, 1080), (1569.6, 1084)], [(1505, 1093.4), (1513, 1092.2), (1519.5, 1089.8), (1525, 1085), (1529.6, 1078)], [(1534.4, 1069.6), (1537, 1064.4)]]
KERBS = [ # rows of painted blocks
  [(1378, 982.8), (1373, 983.5), (1369, 986), (1366.6, 989), (1365.6, 992.5), (1366.6, 996), (1370, 999), (1375, 1001), (1383, 1004)], [(1407.8, 1034), (1407, 1037), (1405.6, 1042), (1405.4, 1047.5), (1406.4, 1052), (1409, 1055.4)],
  [(1381, 1014.3), (1387, 1019), (1391.6, 1025), (1394.4, 1032), (1395.4, 1042)], [(1412.6, 1059.4), (1414.8, 1061.8), (1417.2, 1063.8)], [(1481, 1091), (1486, 1093), (1494, 1094), (1501, 1094.2), (1506.6, 1095.6)],
  [(1484, 1101.5), (1492, 1103.4), (1502, 1103.6), (1511, 1102.9), (1519, 1101.8), (1527, 1100.2), (1535, 1097.6), (1543, 1093.8), (1550, 1089), (1555.5, 1083.4), (1559, 1077.6), (1559.4, 1072), (1555.6, 1067.4), (1550, 1063.6), (1544, 1061.6)], [(1553, 1050.6), (1558, 1054), (1563, 1057.6), (1567.6, 1062)]]
# kind, height in metres, points. low: concrete blocks, blocks: two rows of big ones, wall: concrete with a fence on it, net: with blue netting on the fence, rail: guard rail. Blocks and net are from photos beside the track
WALLS = [
  ['low', 0.8, [(1294, 927), (1288, 930), (1282, 933), (1276, 936.4), (1272, 940.6), (1271, 945), (1273, 950), (1276, 956), (1282, 962), (1288, 967), (1293.4, 971.4)]],
  ['low', 0.8, [(1257, 913.6), (1254, 916.4), (1250.6, 921), (1246.6, 927.5), (1243, 933.5), (1239.6, 938.6), (1236.4, 943), (1234.8, 949), (1236.6, 954.4)]],
  ['low', 0.8, [(1304, 951), (1307.4, 954), (1310.4, 960), (1314.4, 967), (1318.2, 975), (1320.2, 982), (1319.2, 988.4), (1315.4, 994.4), (1310.4, 1001.4), (1305.4, 1007.4), (1300.4, 1013), (1296.6, 1013.8)]],
  ['low', 0.8, [(1304, 951), (1299, 954.2), (1293.8, 956.8), (1290.4, 953.4), (1289.8, 949), (1292.4, 944.4), (1298, 941.6), (1305, 940.6), (1312.2, 942), (1318, 945.6)]],
  ['rail', 0.8, [(1318, 945.6), (1325.4, 950), (1331.6, 956), (1336.6, 963.6), (1341.4, 972.6), (1344.6, 981.6), (1346.4, 988.6)]],
  ['low', 0.6, [(1406.8, 991.6), (1412, 995.6), (1418, 999.6), (1424, 1002.6), (1430, 1006.6), (1440, 1010.6), (1450, 1014.6), (1460, 1017.1), (1470, 1019.6), (1480, 1021.6), (1488, 1023.6), (1495, 1026.6), (1501, 1028.6), (1507, 1032.6), (1513.5, 1038.9)]],
  ['wall', 1.2, [(1513.5, 1038.9), (1524, 1042.2), (1535.4, 1045.8), (1537, 1044)]],
  ['low', 0.8, [(1537, 1044), (1541, 1046.6), (1547, 1047), (1553.2, 1049)]],
  ['wall', 1.5, [(1553.2, 1049), (1560.4, 1053.2), (1567.4, 1058.4), (1573.4, 1064), (1577.6, 1068.6), (1579.5, 1073), (1579.7, 1080), (1578, 1086.8), (1574.5, 1093.4), (1569, 1100.5), (1561.4, 1107.6), (1552.2, 1113.5), (1541.2, 1118.2), (1530.1, 1121.7), (1520, 1124.3), (1510, 1125.5), (1500, 1125.1), (1490, 1124.1), (1481.6, 1123)]],
  ['tyres', 1.1, [(1481.6, 1123), (1486.4, 1116.6)]],
  ['wall', 1.4, [(1486.4, 1116.6), (1477.6, 1111.4), (1450, 1095.4), (1434, 1086.9), (1402, 1069.2), (1398, 1064.6), (1394.4, 1057.8)]],
  ['blocks', 1.1, [(1394.4, 1057.8), (1394.8, 1043.4)]],
  ['net', 1, [(1394.8, 1043.4), (1392.5, 1036.9), (1388.5, 1030.9), (1382.5, 1024.9), (1377.5, 1018.9), (1371.5, 1011.2)]],
  ['wall', 1, [(1371.5, 1011.2), (1364.6, 1006.8), (1356.6, 1001.9), (1350.4, 996.5), (1346.4, 988.6)]],
  ['low', 0.9, [(1422.6, 1059.8), (1421, 1062), (1424, 1064.8), (1432, 1068.8), (1440, 1073.3), (1450, 1079), (1460, 1084.6), (1470, 1089.8), (1478, 1094.4), (1485, 1097.2), (1493, 1098.2), (1501, 1098)]],
  ['low', 0.9, [(1454, 1062), (1460, 1065.8), (1469, 1071), (1477, 1075.3), (1486, 1077.8), (1494, 1077.9), (1501, 1075.6), (1506, 1072), (1511, 1066), (1516, 1058), (1521, 1049)]],
  ['tyres', 1.1, [(1296.6, 1013.8), (1288.4, 1009.2)]],
  ['rail', 0.8, [(1288.4, 1009.2), (1284, 1004), (1277.5, 997.5), (1269.5, 989), (1261.5, 980.5), (1254.5, 972.8), (1247.5, 964.8), (1241.5, 959.5), (1236.6, 954.4)]]]
# Stands: the front edge as cars see it from the left end to the right one, how deep, the rows, and how high the first row is, in metres
STANDS = [
  [[(1434, 1086.2), (1403, 1069)], 9, 7, 1.7], [[(1477, 1110.6), (1451, 1095.4)], 9, 7, 1.7],
  [[(1509.5, 1127.5), (1479, 1125.5)], 7, 6, 0.8], [[(1559, 1112), (1547, 1117.4)], 5.5, 5, 0.8], [[(1571, 1101.6), (1562.4, 1109.6)], 6, 5, 0.8], [[(1579.6, 1088), (1572.4, 1100.2)], 6, 5, 0.8], [[(1582, 1072), (1580.8, 1086)], 7, 6, 0.8],
  [[(1522, 1038.4), (1541, 1044)], 6, 5, 0.6]]
# Buildings: a side and how deep it goes to its right, in pixels; height in metres; kind
BUILDINGS = [
  [(1426.5, 1092), (1447.5, 1103.6), 11, 7.5, 'tower'], [(1375.4, 1031), (1390, 1040.6), 16.5, 5, 'house'], [(1338, 1042), (1377.5, 1091.5), 4.6, 3, 'shed'], [(1379.5, 1091.5), (1392.5, 1099.5), 5, 3, 'shed'], [(1335, 1078.4), (1383, 1122.6), 6.6, 3.4, 'shed'],
  [(1599.5, 1079), (1610, 1084.5), 16, 4, 'house']]
LIP = {'at': (1405.5, 1049), 'falls to': 75, 'breaks': 0.065, 'over': 2} # the jump: its edge starts at the tip of the island; degrees from east to south, how much steeper it goes on, and over how many metres
OPEN = [[(1290, 1016), (1320, 988), (1330, 988), (1345, 1008), (1360, 1015), (1380, 1022), (1398, 1050), (1400, 1070), (1480, 1118), (1500, 1138), (1470, 1140), (1430, 1122), (1395, 1110), (1330, 1035), (1300, 1024)]] # the paddock: no trees

# ---- tiles ----
def tx(lon): return (lon + 180) / 360 * 2 ** Z
def ty(lat): return (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * 2 ** Z
def fetch(layer, z, ext, box):
    """box: tiles of zoom 17, x0, y0, x1, y1"""
    k = 2.0 ** (z - Z)
    todo = [(x, y) for x in range(int(box[0] * k), int(box[2] * k) + 1) for y in range(int(box[1] * k), int(box[3] * k) + 1)]
    os.makedirs(RAW, exist_ok=True)
    def one(at):
        path = os.path.join(RAW, f'{layer}_{z}_{at[0]}_{at[1]}.{ext}')
        if not os.path.exists(path):
            r = urllib.request.Request(f'https://cyberjapandata.gsi.go.jp/xyz/{layer}/{z}/{at[0]}/{at[1]}.{ext}', headers={'User-Agent': 'track-tool'})
            data = urllib.request.urlopen(r, timeout=30).read()
            with open(path, 'wb') as f: f.write(data)
        return at, np.asarray(Image.open(path).convert('RGB'))
    with ThreadPoolExecutor(8) as pool: got = list(pool.map(one, todo))
    x0, y0 = min(a[0] for a, _ in got), min(a[1] for a, _ in got)
    out = np.zeros(((max(a[1] for a, _ in got) - y0 + 1) * 256, (max(a[0] for a, _ in got) - x0 + 1) * 256, 3), np.uint8)
    for (x, y), im in got: out[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = im
    return out, x0, y0
def heights(im):
    v = im[..., 0].astype(np.int64) * 65536 + im[..., 1].astype(np.int64) * 256 + im[..., 2]
    h = np.where(v > 8388608, v - 16777216, v) * 0.01
    bad = v == 8388608
    return h[tuple(distance_transform_edt(bad, return_distances=False, return_indices=True))] if bad.any() else h # nearest measured point

near, nx0, ny0 = fetch('dem1a_png', 17, 'png', (TX, TY, TX + 8, TY + 8))
assert (nx0, ny0) == (TX, TY)
H = heights(near)
F, fx0, fy0 = fetch('dem_png', 13, 'png', (tx(140.25), ty(37.72), tx(140.47), ty(37.565)))
F = heights(F)
old, ox0, oy0 = fetch('nendophoto2015', 18, 'png', (TX + 1200 / 256, TY + 860 / 256, TX + 1612 / 256, TY + 1152 / 256)) # the course while it was paved
photo, px0, py0 = fetch('seamlessphoto', 16, 'jpg', (tx(140.356), ty(37.65), tx(140.38), ty(37.6325)))

# ---- grids ----
def sample(a, x, y, order=1): return map_coordinates(a, [np.subtract(y, 0.5), np.subtract(x, 0.5)], order=order, mode='nearest')
def pack(a, kind): return base64.b64encode(a.astype(kind).tobytes()).decode()
def grid(x0, y0, G, nx, ny, h, step):
    """x0, y0, G in pixels; h in metres above LOW"""
    d = np.round(h * METRE / step)
    assert np.abs(d).max() < 32767, np.abs(d).max()
    return dict(x0=round((x0 - AT[0]) * U, 3), z0=round((y0 - AT[1]) * U, 3), G=round(G * U, 6), nx=nx, nz=ny, step=step, d=pack(d, '<i2'))
def mesh(x0, y0, G, nx, ny): return np.meshgrid(x0 + np.arange(nx) * G, y0 + np.arange(ny) * G)

course = Polygon(ASPHALT, ISLANDS).buffer(0)
assert course.geom_type == 'Polygon', course.geom_type
edge = course.boundary
X0, Y0, NX, NY = 1200, 860, 412, 292 # fine grid: the pixels themselves
gx, gy = mesh(X0 + 0.5, Y0 + 0.5, 1, NX, NY)
off = distance(as_points(gx, gy), edge) * np.where(contains_xy(course, gx, gy), -1, 1) # pixels from the edge of the asphalt
raw = H[Y0:Y0 + NY, X0:X0 + NX]
# Asphalt is laid smooth, and the scanner's noise (1 to 1.5 cm from one metre to the next) would shake the car like cobblestones. So the road is evened out over about 3 m, and
# smaller shapes come back only where they stand out from the noise, like the lip of the jump (a local Wiener filter). The banks beside it are not mixed in; everything else stays as measured.
inside = (off < 0).astype(float)
def even(h, by): return gaussian_filter(h * inside, by) / np.maximum(gaussian_filter(inside, by), 1e-9)
def curve(h): # what the game's own curve between the points does
    f = lambda a: convolve1d(convolve1d(a, [1 / 8, 3 / 4, 1 / 8], 0), [1 / 8, 3 / 4, 1 / 8], 1)
    return f(h * inside) / np.maximum(f(inside), 1e-9)
def twice(by): # what the first pass took away from real shapes is put back
    once = even(raw, by)
    return once + even(raw - curve(once), by)
# The lip of the jump. The scan has one height per metre, rounded to 10 cm, and cannot tell how sharp the edge is: a road that breaks by 6.5% there fits it as well as one without any break (3.8 and 3.9 cm).
# Cars do leave the ground there: in a photo the front tyres are about 20 cm up and the rear ones just off it, and D1 drivers came at 107 and nearly 130 km/h (ascii.jp/elem/000/004/077/4077090).
# So the edge is sharp, with the most the scan allows. Tyres then come off by 6 to 7 cm at 107 km/h and 10 to 11 cm at 130 km/h. Around it the road is up to 6 cm off the scan, elsewhere 1 to 3 cm.
def bend(s, over): return np.where(s < -over / 2, 0, np.where(s > over / 2, s, (s + over / 2) ** 2 / (2 * over)))
nx, ny = math.cos(math.radians(LIP['falls to'])), math.sin(math.radians(LIP['falls to'])); x, y = (gx - LIP['at'][0]) * MPP, (gy - LIP['at'][1]) * MPP
s, q = x * nx + y * ny, y * nx - x * ny # metres down the road from the edge, and along it from the island to the wall
def even_with(size): # the road around the lip as an even surface with this break in it: cubic along the road, to the fourth power across it
    m = (off < -0.5) & (np.abs(s) < 13) & (q > -12) & (q < 16); fade = np.clip((q + 12) / 8, 0, 1) # beside the island's tip the break ends
    terms = np.stack([(s / 13) ** a * (q / 13) ** b for a in range(4) for b in range(5) if a + b < 6]); y = raw + size * fade * bend(s, LIP['over'])
    out = np.tensordot(np.linalg.lstsq(terms[:, m].T, y[m], rcond=None)[0], terms, 1) - size * fade * bend(s, LIP['over'])
    m &= (np.abs(s) < 10) & (q > -4); return out, np.std((raw - out)[m]) * 100, m
for b in (0, 0.03, 0.05, LIP['breaks'], 0.09): print(f'lip that breaks by {b * 100:.1f}%: {even_with(b)[1]:.1f} cm between scan and road')
base, detail = twice(3.2), twice(1.2); detail = detail - base
power = even(detail ** 2, 2.5); noise = np.median(power[off < -2])
keep = even(np.clip(1 - 3 * noise / np.maximum(power, 1e-12), 0, 1), 1)
near = np.clip(1.3 - np.hypot(s, np.clip(np.abs(q - 4) - 12, 0, None)) / 10, 0, 1); near = near * near * (3 - 2 * near)
smooth = (base + keep * detail) * (1 - near) + even_with(LIP['breaks'])[0] * near
k = np.clip(0.5 - off, 0, 1)
fine = raw * (1 - k) + smooth * k
diff, m = even(smooth - raw, 1.5), even_with(0)[2]
print(f'around the lip the road is {diff[m].min() * 100:.1f} to {diff[m].max() * 100:+.1f} cm off the scan evened out over 1.5 m')
print(f'asphalt {course.area * MPP ** 2:.0f} m2; smoothing moved it by {np.std((smooth - raw)[off < -1]) * 100:.1f} cm on average, {np.abs((smooth - raw)[off < -1]).max() * 100:.0f} cm at most; noise {noise ** 0.5 * 100:.1f} cm, small shapes kept on {np.mean(keep[off < -1] > 0.5) * 100:.0f}% of it')

WG, WN = 16, 143
wx, wy = mesh(8, 8, WG, WN, WN)
wide = sample(gaussian_filter(H, 3), wx, wy)
FG, FN = 128, 150
gx2, gy2 = mesh(1400 - FG * 82, 1010 - FG * 74, FG, FN, FN) # further to the west: Mount Adatara
k13 = 2.0 ** (13 - Z)
far = sample(gaussian_filter(F, 3), ((TX * 256 + gx2) * k13 - fx0 * 256), ((TY * 256 + gy2) * k13 - fy0 * 256))

# ---- forest and roads around, from the photo: 0 meadow, 1 to 8 how much forest, 9 road or bare ground ----
def cover_of(photo, x, y, soft, grass, dark, step, bare):
    p = photo.astype(float); green = gaussian_filter(p[..., 1] - (p[..., 0] + p[..., 2]) / 2, soft); light = gaussian_filter(p.mean(2), soft)
    g, l = sample(green, x, y), sample(light, x, y)
    return np.where(g > grass, np.clip(8 - (l - dark) / step, 0, 8), np.where(l > bare, 9, 4)).round().astype(np.uint8)
cx, cy = mesh(4, 4, 8, 287, 287)
cover = cover_of(photo, (TX * 256 + cx) / 2 - px0 * 256, (TY * 256 + cy) / 2 - py0 * 256, 2, 9, 75, 6, 88)
nx, ny = mesh(1201, 861, 2, 206, 146)
beside = cover_of(old, (TX * 256 + nx) * 2 - ox0 * 256, (TY * 256 + ny) * 2 - oy0 * 256, 3, 6.1, 92, 3.5, 104)

def way(points): return [[round((x - AT[0]) * U, 1), round((y - AT[1]) * U, 1)] for x, y in points]
def soft(points):
    """The points and, between them, more of them on a curve"""
    q = np.array([points[0], *points, points[-1]], float); out = [q[1]]
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
        for t in np.linspace(0, 1, max(2, round(math.dist(b, c) / 1.5) + 1))[1:]: out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return out
def loop(points, step):
    """An even curve through the points (Catmull-Rom), a point about every step units"""
    q = np.array(points, float); n = len(q); t = np.linspace(0, 1, 40, endpoint=False)[:, None]; out = []
    for i in range(n):
        a, b, c, d = q[i - 1], q[i], q[(i + 1) % n], q[(i + 2) % n]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    q = np.vstack(out); q = np.array([np.convolve(np.r_[q[-60:, j], q[:, j], q[:60, j]], np.ones(61) / 61, 'same')[60:-60] for j in (0, 1)]).T
    q = np.vstack([q, q[:1]]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))] * U; m = round(s[-1] / step); u = np.linspace(0, s[-1], m, endpoint=False)
    return np.c_[np.interp(u, s, q[:, 0]), np.interp(u, s, q[:, 1])], s[-1]
middle, length = loop(MIDDLE, 40)
line = LineString(np.vstack([middle, middle[:1]]))
room = [min(course.boundary.distance(LineString([a, a])), 99) * MPP for a in middle]
print(f'lap {length / METRE:.0f} m, the middle is {min(room):.1f} to {max(room):.1f} m from the edge')
lap = sample(np.pad(fine, 0), middle[:, 0] - X0, middle[:, 1] - Y0)
print(f'heights on the lap {lap.min():.1f} to {lap.max():.1f} m')

track = dict(
  name='Ebisu Minami (Drift Stadium)', stars=3, width=88, theme='minami', real='JP', tags=['drift', 'race'], rural=True,
  desc=f'Real place, real scale: the South Course of Ebisu Circuit as it was when D1 drove there. {length / METRE:.0f} m lap. Slopes and camber are measured by laser from the air: {lap.max() - lap.min():.0f} m from top to bottom, with the jump down to the straight along the stands.',
  src='Heights and photos: GSI Tiles of the Geospatial Information Authority of Japan, processed. Course: OpenStreetMap contributors (ODbL).',
  ww=round(SIZE[0] * U), wh=round(SIZE[1] * U), ctrl=[[round((x - AT[0]) * U, 1), round((y - AT[1]) * U, 1)] for x, y in middle],
  survey=dict(
    fine=grid(X0 + 0.5, Y0 + 0.5, 1, NX, NY, fine - LOW, 0.02),
    wide=grid(8, 8, WG, WN, WN, wide - LOW, 0.2), far=grid(gx2[0, 0], gy2[0, 0], FG, FN, FN, far - LOW, 0.5),
    edge=dict(x0=round((X0 + 0.5 - AT[0]) * U, 3), z0=round((Y0 + 0.5 - AT[1]) * U, 3), G=round(U, 6), nx=NX, nz=NY, d=pack(np.clip(np.round(off * MPP * 10), -127, 127), 'i1')),
    cover=dict(x0=round((4 - AT[0]) * U, 1), z0=round((4 - AT[1]) * U, 1), G=round(8 * U, 5), nx=287, nz=287, d=pack(cover, 'u1')),
    beside=dict(x0=round((1201 - AT[0]) * U, 1), z0=round((861 - AT[1]) * U, 1), G=round(2 * U, 5), nx=206, nz=146, d=pack(beside, 'u1'))),
  venue=dict(islands=[way(p) for p in ISLANDS], green=[way(p) for p in GREEN], white=[way(soft(p)) for p in WHITE], kerbs=[way(soft(p)) for p in KERBS], walls=[[kind, h, way(p)] for kind, h, p in WALLS],
    stands=[[way(p), round(deep * U, 1), rows, high] for p, deep, rows, high in STANDS], buildings=[[*way([a, b]), round(deep * U, 1), h, kind] for a, b, deep, h, kind in BUILDINGS], open=[way(p) for p in OPEN]))
out = os.path.join(HERE, '../../app/data/tracks/survey-ebisuminami.json')
with open(out, 'w') as f: json.dump(track, f, separators=(',', ':'), ensure_ascii=False); f.write('\n')
print(os.path.getsize(out) // 1024, 'KB')
if '--look' in sys.argv:
  Image.fromarray(np.hstack([np.repeat(np.repeat(beside, 2, 0), 2, 1), np.repeat(np.repeat(cover, 2, 0), 2, 1)[:292]]) * 28).save('/tmp/cover.png')
if '--edges' in sys.argv: # where the lap comes too close to an edge, where the ground falls away without a wall, and how the smoothing changed the road
  from shapely.geometry import Point
  walls = [LineString(p) for _, _, p in WALLS]
  tight = [(round(a[0]), round(a[1]), round(r, 1)) for a, r in zip(middle, room) if r < 5]
  print('close', tight[::2])
  ring = course.exterior
  for ringname, rg in [('outer', course.exterior)] + [(f'I{i+1}', r) for i, r in enumerate(course.interiors)]:
    s = 0; out = []
    while s < rg.length:
      a, b = rg.interpolate(s), rg.interpolate(min(rg.length, s + 0.5)); n = np.array([b.y - a.y, a.x - b.x]) / 0.5
      if course.contains(Point(a.x + n[0], a.y + n[1])): n = -n
      hh = [float(sample(raw, [a.x + n[0] * k - X0], [a.y + n[1] * k - Y0])[0]) for k in (-1, 2, 4, 7)]
      w = min(l.distance(a) for l in walls)
      if w > 3: out.append(f'{a.x:.0f},{a.y:.0f}:{hh[1]-hh[0]:+.1f},{hh[2]-hh[0]:+.1f},{hh[3]-hh[0]:+.1f}')
      s += 6
    print(ringname, ' '.join(out))
  d = np.abs(smooth - raw) * (off < -1); j, i = np.unravel_index(np.argsort(-d.ravel())[:400:20], d.shape); print('smoothed most at', [(int(a) + X0, int(b) + Y0, round(float(d[b, a]) * 100)) for a, b in zip(i, j)])
