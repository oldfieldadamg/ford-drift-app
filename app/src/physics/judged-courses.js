// Zones as the pros really set them, for tracks where their layout is published. drift-line.js takes these in place of its own between two points of the track; everything else stays worked out. Sources: "Published layouts" in docs/drift-zones.md.
// from, to: points of the track whose own gates go away. gates: [kind, side (1: plus along T.nrm), first point, last point], kind as in drift-line.js, then true where a new run starts. The points count along T.pts, so a track that is measured again needs a look here (test/judging.test.js).
export const PUBLISHED = {
  // D1 Grand Prix: over the jump and sideways along the concrete wall behind it, then the outside of turn 1, then the inside after it
  ebisuminami: { from: 925, to: 985, gates: [['o', 1, 936, 966]] },
  // D1 Grand Prix 2025: outside at the end of the main straight, inside in turn 1
  tsukuba: { from: 185, to: 400, gates: [['o', -1, 188, 226], ['i', 1, 306, 310], ['t', -1, 392, 396]] },
  // Formula Drift: an inner clip in 10A at nearly 100 mph, then uphill along the rumble strips at the outside of 10B
  roadatlanta: { from: 4170, to: 4380, gates: [['i', -1, 4208, 4212], ['o', -1, 4296, 4350]] },
  // Formula Drift, finals of 2015: outside all round the big bank, inside in front of the stands, outside along the wall of the inner oval, inside where the course curls into the infield, where it ends. The second run is the infield of the course of 2011, whose drawing has no zones: these are ours (docs/irwindale.md)
  irwindale: { from: 0, to: 1783, gates: [['o', 1, 192, 552], ['i', 1, 690, 696], ['o', 1, 840, 1000], ['i', -1, 1058, 1064], ['i', 1, 1226, 1232, true], ['o', -1, 1336, 1492]] },
  // MotorLand SP: the circuit's own staff draw a clip at the inside where the south hairpin ends. The rest of their line goes where ours does
  motorland: { from: 130, to: 335, gates: [['o', 1, 145, 225], ['i', -1, 243, 248], ['o', -1, 270, 321]] },
};

/** Where real drift cars go: the middle of the darkest rubber on the road, read off the aerial photo of Japan's mapping agency every 2 m and evened out over 14 m. [x, y] in game units, a closed way in the direction of the lap. docs/tandem.md, "MotorLand SP". */
export const DRIVEN = {
  motorland: [[620,1514],[667,1580],[714,1645],[759,1713],[800,1785],[833,1860],[859,1938],[878,2018],[892,2098],[903,2178],[914,2258],[926,2337],[942,2416],[964,2493],[991,2569],[1028,2641],[1080,2703],[1144,2753],[1215,2792],[1295,2808],[1372,2785],[1424,2724],[1437,2648],[1407,2579],[1343,2541],[1265,2531],[1183,2510],[1123,2445],[1099,2364],[1080,2288],[1058,2208],[1082,2109],[1189,2082],[1252,2143],[1282,2218],[1318,2291],[1386,2339],[1472,2323],[1526,2256],[1547,2173],[1539,2089],[1512,2010],[1477,1937],[1447,1863],[1422,1787],[1405,1708],[1388,1629],[1345,1560],[1272,1526],[1192,1531],[1115,1553],[1035,1568],[954,1559],[879,1528],[815,1476],[778,1403],[771,1321],[790,1241],[836,1172],[902,1122],[975,1088],[1051,1060],[1124,1026],[1194,986],[1266,950],[1341,921],[1422,908],[1501,929],[1561,986],[1586,1063],[1589,1144],[1613,1221],[1682,1267],[1764,1280],[1846,1283],[1930,1268],[2005,1224],[2061,1162],[2111,1100],[2163,1039],[2209,971],[2251,903],[2305,843],[2366,790],[2423,733],[2477,672],[2527,608],[2567,535],[2591,455],[2590,371],[2560,293],[2511,227],[2443,179],[2363,155],[2280,158],[2202,186],[2133,230],[2071,281],[2024,346],[2017,424],[2043,499],[2079,571],[2107,646],[2115,726],[2095,804],[2051,871],[1994,929],[1919,960],[1838,945],[1772,895],[1721,832],[1672,770],[1616,714],[1550,673],[1472,666],[1396,691],[1323,726],[1250,759],[1175,787],[1096,799],[1015,803],[934,814],[856,823],[776,834],[696,852],[618,883],[549,933],[504,1003],[477,1078],[464,1155],[468,1231],[491,1304],[527,1374],[570,1441],[616,1507]],
};
