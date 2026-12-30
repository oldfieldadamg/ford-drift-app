// Where the game's cars are cut into panels, along the gaps their models show. Read off straight views of each model; a trace says which picture: its left edge, its top edge and dots a unit.
// Units and axes of the game's models: x forward, y up, z to the right. All of it is mirrored to the other side.
const trace = (left, top, dots, points) => points.map(([a, b]) => [left + a / dots, top - b / dots]);
const FAR = 40;

/**
 * scale: metres a unit, so that the wheelbase is the real one. paint: the colour here. also: a second colour of the model that is paint too. rim: share of the wheel's size where the tire starts. box: whole pieces of the model that lie inside [x from, to, y from, to, |z| from, to].
 * cuts, the first that fits: { group, view: 'side' | 'top' | 'back', poly, box, whole (only pieces that lie in it as a whole), only: the materials }. bits: parts that break or come off by themselves. Groups and bits that end in * are left or right.
 */
export const CUTS = {
  mustang: {
    scale: 2.718 / 29.112, paint: [172, 14, 26], rim: 0.76, also: '20,40,110',
    bits: [
      { bit: '* Mirror', box: [2.8, 6.2, 9.95, 12, 9.1, 13] }, { bit: 'Trunk Spoiler', box: [-26, -17, 10.36, 13, 0, 9], whole: true, only: [0, 10, 16] }, { bit: '* Tail Light', box: [-25.6, -21.5, 7.9, 10.4, 4.6, 10], only: [3] },
      { bit: '* Headlight Lens', box: [18, 25, 6.4, 8.4, 5, 10.2], only: [4, 2] }, { bit: '* Side Marker Light', box: [19, 21, 3.8, 5.6, 8, 12], only: [4] }, { bit: '* Side Marker Light Rear', box: [-20, -17, 3.8, 6, 8, 12], only: [4] }, { bit: 'Grille', box: [24.1, 25.8, 5.3, 7.7, 0, 4], whole: true }, { bit: 'Wiper', box: [6, 10.2, 9.9, 11.2, 0, 8], whole: true, only: [0] },
      { bit: 'Muffler', box: [-26, -21, 2.4, 4.2, 5, 7.8], whole: true }, { bit: 'Antenna', box: [-9.5, -7.5, 14.2, 15.2, 0, 0.6], whole: true },
    ],
    cuts: [
      { group: 'trunk', box: [-26, -17.5, 7.9, 13, 0, 8.3], whole: true },
      { group: 'bumperF', box: [22.5, 26, 5.5, 8.3, 0, 7], whole: true, only: [0, 1, 10] }, // the frame of the SC's grille and the painted edge over it lie below the hood
      { group: 'hood', view: 'top', high: 7, poly: trace(5, 1, 80, [[393, 80], [390, 200], [380, 330], [368, 430], [380, 490], [375, 520], [345, 585], [310, 630], [243, 715], [262, 752], [325, 790], [345, 794], [700, 785], [1000, 775], [1180, 757], [1360, 735], [1475, 628], [1512, 535], [1525, 420], [1540, 280], [1548, 180], [1554, 80]]) },
      { group: 'door*', view: 'side', wide: 4.5, poly: trace(-9, 15, 90, [[203, 408], [190, 440], [175, 500], [162, 572], [172, 620], [195, 705], [228, 800], [265, 890], [292, 955], [325, 1010], [365, 1055], [410, 1080], [450, 1092], [685, 1097], [1000, 1103], [1250, 1110], [1435, 1115], [1450, 1105], [1460, 1085], [1478, 980], [1492, 860], [1501, 700], [1500, 620], [1490, 550], [1472, 495], [1455, 465], [1430, 442], [1393, 424], [1270, 336], [1160, 266], [1060, 211], [960, 168], [860, 141], [740, 123], [620, 115], [520, 116], [360, 128], [133, 161]]) },
      { group: 'bumperF', view: 'side', poly: trace(6, 12, 90, [[1015, 427], [1165, 377], [1190, 367], [1450, 380], [1568, 390], [1607, 353], [1655, 338], [2200, 100], [2200, 1100], [1000, 1100]]) },
      { group: 'fender*', view: 'side', wide: 7.2, only: [1], poly: trace(6, 12, 90, [[45, 155], [103, 195], [135, 260], [150, 350], [152, 430], [145, 560], [130, 690], [113, 813], [445, 827], [800, 827], [1015, 427], [1165, 377], [1190, 367], [1450, 380], [1700, 380], [1700, -100], [185, -100], [185, 152]]) },
      { group: 'bumperR', view: 'side', poly: trace(-27, 13, 90, [[893, 590], [415, 355], [330, 422], [230, 428], [150, 455], [60, 430], [-200, 430], [-200, 1200], [893, 1200]]) },
    ],
    glass: [['Windshield Glass', [-1, 12, 10, 15, 0, 9.5]], ['Rear Window Glass', [-21, -9, 11, 15, 0, 7]], ['F* Door Glass', [-9, 8, 9, 15, 4, 10], 'door*'], ['R* Quarter Window Glass', [-14, -8, 9.5, 14, 4, 10]]],
  },
  ford_gt_2017: {
    scale: 2.710 / 29.367, paint: [18, 84, 172], rim: 0.75,
    bits: [
      { bit: '* Mirror', box: [4.4, 7.2, 8, 10, 7.9, 13], whole: true }, { bit: 'Rear Spoiler', box: [-25.5, -19, 7.9, 8.8, 0, 6.3], whole: true }, { bit: '* Tail Light', box: [-23.6, -21, 5.6, 8.3, 6.8, 9.6], whole: true }, { bit: '* Headlight Lens', box: [17, 24.6, 5.4, 8, 5.6, 10], only: [2] }, { bit: '* Side Marker Light', box: [-20, -18, 4, 6.3, 8, 12], only: [3] },
      { bit: 'Muffler', box: [-26, -23.5, 5.8, 7.8, 0, 2.2], whole: true }, { bit: 'Wiper', box: [8.5, 14.5, 7.8, 9.5, 0, 7], whole: true, only: [0] },
    ],
    cuts: [
      { group: 'shell', box: [-24.3, -19, 5.3, 8.7, 0, 2.1], whole: true }, // the struts of the wing
      { group: 'engine', box: [-24, -9, 4, 8.7, 0, 2.2], whole: true, only: [0, 10] },
      { group: 'trunk', box: [-22.6, -7.4, 7.8, 11.4, 0, 4.6], whole: true },
      { group: 'hood', view: 'top', high: 5.5, poly: trace(6, 1, 90, [[752, 90], [745, 200], [730, 280], [690, 420], [610, 575], [705, 568], [745, 545], [840, 465], [960, 370], [1040, 320], [1075, 312], [1383, 250], [1408, 90]]) },
      { group: 'door*', view: 'side', wide: 3.5, high: 1.4, poly: trace(-11, 12, 80, [[555, 262], [512, 320], [480, 392], [474, 412], [480, 455], [512, 565], [535, 608], [587, 760], [617, 848], [1690, 848], [1690, 720], [1705, 600], [1785, 457], [1465, 285], [1425, 262], [940, 70], [700, 85], [560, 104], [510, 130]]) },
      { group: 'bumperF', view: 'side', wide: 9, poly: [[16.85, 6.68], [18.25, 7.22], [18.25, FAR], [FAR, FAR], [FAR, -1], [16.85, -1]] },
      { group: 'bumperF', view: 'top', poly: trace(6, 1, 90, [[1408, 90], [1383, 250], [1420, 280], [1330, 550], [1270, 595], [1255, 632], [1085, 940], [1103, 970], [1003, 1042], [1003, 1300], [3000, 1300], [3000, 90]]) },
      { group: 'fender*', view: 'side', only: [1], wide: 4.2, poly: [[7.31, 8.44], [11.31, 6.29], [12, 3], [16, 3], [16.85, 6.68], [18.25, 7.22], [19, 4.5], [24, 4.5], [24, 12], [7.31, 12]] },
      { group: 'bumperR', view: 'side', poly: [[-17.6, 6.95], [-21.6, 7.12], [-22.6, 6], [-23.7, 5.85], [-FAR, 5.85], [-FAR, -1], [-17.6, -1]] },
    ],
    glass: [['Windshield Glass', [2, 16, 7, 12, 0, 8]], ['Rear Window Glass', [-17, -7, 8, 12, 0, 4.6], 'trunk'], ['F* Door Glass', [-6, 7, 8, 12, 4, 9], 'door*']],
  },
  f150_raptor_r: {
    grain: 1.45,
    scale: 3.693 / 39.871, paint: [138, 141, 142], rim: 0.5,
    bits: [
      { bit: '* Mirror', box: [10.5, 14.6, 14, 17.9, 10.75, 14] }, { bit: '* Headlight Lens', box: [25, 31, 9.5, 14.2, 5.5, 10.4], whole: true, only: [4, 0, 2] }, { bit: '* Tail Light', box: [-31.2, -26.5, 9.5, 14.4, 8.7, 11], whole: true }, { bit: 'Grille', box: [29.2, 32, 9.3, 14.2, 0, 7.5], whole: true }, { bit: 'Wiper', box: [14, 21, 14.5, 17.2, 0, 9], whole: true, only: [10, 0] }, { bit: 'Antenna', box: [16, 18, 15, 24, 8, 9.5], whole: true },
      { bit: 'High Mount Light', box: [-11.2, -9.8, 20.8, 22, 0, 2.6], only: [4, 0, 3, 10] },
    ],
    cuts: [
      { group: 'trunk', box: [-32.5, -29.25, 8.75, 16, 0, 8.83] },
      { group: 'hood', view: 'top', high: 13.5, poly: trace(13, 1, 100, [[685, 100], [670, 330], [640, 560], [600, 700], [510, 970], [455, 990], [500, 1035], [570, 1060], [700, 1066], [1060, 1045], [1500, 1002], [1555, 995], [1700, 822], [1762, 672], [1792, 400], [1802, 100]]) },
      { group: 'door*', view: 'side', wide: 6, poly: trace(0, 23, 60, [[80, 118], [87, 460], [98, 600], [92, 1036], [872, 1036], [888, 870], [898, 650], [895, 500], [880, 420], [855, 385], [700, 285], [560, 185], [480, 145], [385, 128], [200, 121]]) },
      { group: 'bumperF', view: 'side', poly: [[26.7, 9.2], [27.7, 9.25], [27.7, 10.2], [30.9, 10.05], [FAR, 10.05], [FAR, 3.4], [25.4, 3.4], [25.4, 4.9], [27, 5.9]] },
      { group: 'fender*', view: 'side', wide: 8.2, poly: [[14.92, 14.67], [14.97, 12.17], [14.8, 8.5], [14.5, 5.8], [15, 5], [16.5, 5], [18, 8.6], [21.6, 11.95], [25, 9.8], [27, 5.5], [26.7, 9.2], [27.7, 9.25], [27.7, 10.2], [FAR, 10.2], [FAR, 18], [14.6, 18], [14.6, 16]] },
      { group: 'bumperR', view: 'side', poly: [[-FAR, 8.75], [-29.33, 8.75], [-29.1, 6.8], [-29.1, 4.4], [-FAR, 4.4]] },
    ],
    glass: [['Windshield Glass', [7, 20, 14.5, 22, 0, 10]], ['Rear Window Glass', [-11, -7.5, 14.5, 22, 0, 9.3]], ['F* Door Glass', [1.3, 13.5, 14, 21.5, 6.5, 11], 'door*'], ['R* Quarter Window Glass', [-9, 1.3, 14, 21.5, 6.5, 11]]],
    // what turns with the wheels or belongs to the rear axle
    axle: true,
  },
};
CUTS.ford_mustang_dark_horse_2024 = CUTS.mustang; // the SC's body is made from the regular car's: the same gaps
