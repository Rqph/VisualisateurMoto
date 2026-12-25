// Bulle, supports et entourage de phare, dessin 248109. Usage : node scripts/build-248109-tete-de-fourche.mjs
//
// Contours relevés sur le dessin ; profondeur et galbe approchés, positions sur la moto estimées (voir fairing-shapes.mjs).
import { blend, crease, onSide, panel, roundBadge, tracer } from './fairing-shapes.mjs';
import { assembly, block, clipNut, cylinder, flangedBush, grommet, hexScrew, nut, paint, panScrew, shell, side, turned } from './model-shapes.mjs';

const m = assembly({ file: 'headlight-fairing-248109', name: 'tete-de-fourche', stages: 4, scale: 1.9, depth: 0.2, yaw: -95, anchor: { px: [185, 245], at: [1400, 1160, 0] } });
const trace = tracer(1.9);

const ahead = [1, 0, 0];

/** Coque symétrique vue de face : rangées [x, y, demi-largeur, recul des bords, chute des bords], de bas en haut. */
const hull = (rows, thickness, { power = 2, middle = 0, ...options } = {}) => shell(rows.map(([x, y, w, back, drop = 0]) => [1, 0.8, 0.5, 0.18, 0, -0.18, -0.5, -0.8, -1].map((t) => {
  const bend = Math.abs(t) ** power;
  return [x - back * bend + (Math.abs(t) < 0.2 ? middle : 0), y - drop * bend, t * w];
})), thickness, { steps: 5, ...options });

// ------------------------------------------------------------------ Bulle : bas opaque, haut fumé, bande centrale en relief
const screen = [[1462, 966, 70, 4, -20], [1462, 990, 138, 28, -16], [1454, 1030, 168, 52, -6], [1438, 1084, 158, 56], [1418, 1136, 150, 54], [1398, 1180, 158, 56], [1374, 1226, 196, 74], [1350, 1268, 206, 78], [1328, 1306, 176, 60, 4], [1314, 1330, 138, 40, 10]];
m.add(1, 4, paint('plastique noir', hull(screen.slice(0, 6), 3.4, { middle: 9, power: 1.6 }), 'verre', hull(screen.slice(5), 3.4, { middle: 9, power: 1.6 })), []);

// ------------------------------------------------------------------ Supports de bulle
const armAt = (list) => trace(list, [257, 322], [1420, 900]);
const armLine = armAt([[256, 321], [260, 300], [248, 287], [264, 268], [276, 278], [300, 285], [318, 286], [322, 294], [304, 311], [326, 313], [337, 320], [322, 331], [282, 330], [279, 316]]);
const armDepth = blend((x) => 134 + (1420 - x) * 0.18, crease(armAt([[262, 298], [286, 284], [316, 290]]), 8, 12));
const arm = panel(armLine, armDepth, { r: 5, holes: [[...armAt([[256, 286]])[0], 3], [...armAt([[268, 274]])[0], 3], [...armAt([[309, 325]])[0], 8]] });
m.add(7, 3, paint('plastique noir', onSide(arm, -1)), [[], [293, 300]]);
m.add(8, 3, paint('plastique noir', onSide(arm, 1)), [[], [94, 300]]);

// Une fixation de bulle : vis, entretoise épaulée et silentbloc.
const out = (s) => [0.62, 0, 0.78 * s];
const seats = [
  [[1424, 1100, 78], out(1), [98, 200], [111, 208], [123, 216]], [[1436, 1050, 84], out(1), [84, 224], [100, 233], [112, 241]], [[1404, 1040, 146], out(1), [27, 259], [44, 262], [58, 265]], [[1410, 1010, 140], out(1), [26, 273], [43, 277], [58, 280]], [[1306, 896, 158], [0, 0, 1], [16, 310], [36, 312], [51, 314]],
  [[1424, 1100, -78], out(-1), [215, 107], [215, 119], [215, 132]], [[1436, 1050, -84], out(-1), [205, 132], [205, 144], [205, 157]], [[1404, 1040, -146], out(-1), [330, 243], [318, 248], [305, 254]], [[1410, 1010, -140], out(-1), [311, 259], [299, 264], [287, 270]], [[1306, 896, -158], [0, 0, -1], [374, 340], [353, 334], [338, 331]]
];
const slide = (at, dir, d) => at.map((v, i) => v + dir[i] * d);
m.add(2, 1, paint('acier', hexScrew(6, 25, 7)), ...seats.map(([at, dir, px]) => [slide(at, dir, 11), px, dir]));
m.add(3, 1, paint('acier', flangedBush(3.4, 5, 14, 11, 1.8)), ...seats.map(([at, dir, , px]) => [slide(at, dir, 9), px, dir]));
m.add(4, 2, paint('caoutchouc', grommet(5.4, 13, 16)), ...seats.map(([at, dir, , , px]) => [at, px, dir]));
m.add(6, 2, paint('acier', nut(6, 6, 8)), [[1408, 1100, 74], [176, 333], out(1)], [[1420, 1050, 80], [174, 348], out(1)], [[1408, 1100, -74], [210, 331], out(-1)], [[1420, 1050, -80], [198, 345], out(-1)]);

// ------------------------------------------------------------------ Entourage de phare et son capot
const surround = [[1500, 742, 150, 70, -40], [1530, 800, 156, 92, -30], [1552, 856, 150, 110, -16], [1552, 896, 138, 110, 0], [1520, 930, 120, 96, 10], [1470, 958, 108, 70, 22], [1424, 968, 90, 40, 26]];
m.add(13, 3, paint(
  'plastique noir', hull(surround, 3, { cut: (u, v) => v < 0.42 && Math.abs(u - 0.5) < 0.31 }), cylinder([1540, 884, 0], [1556, 886, 0], 23, 48, 3),
  [-1, 1].flatMap((s) => [side([[1424, 960], [1452, 962], [1446, 996], [1430, 994]], s * 46 - 1.5, s * 46 + 1.5, { r: 5, holes: [[1438, 982, 3]] }), block(26, 34, 4, [1420, 744, s * 146], 6)]), block(4, 30, 60, [1420, 972, 0], 6)
), [[], [556, 320]]);
m.add(10, 2, paint('peinture rouge', hull([[1586, 900, 44, 14, 6], [1572, 926, 88, 74, 14], [1536, 960, 116, 104, 22], [1480, 992, 124, 90, 34], [1430, 1010, 104, 50, 40], [1404, 1014, 70, 20, 30]], 3, { middle: 4 }), 'plastique noir', hull([[1577, 930, 34, 12, -14], [1557, 956, 44, 22, -10], [1540, 966, 40, 24, -14]], 2, { middle: 4 })), [[], [518, 240]]);
m.add(5, 1, roundBadge(21), [[1557, 886, 0], [454, 296], ahead]);
const flat = turned([1, 0, 0], [0, 0, 1]);
m.add(9, 2, paint('acier', clipNut(5, 16, 12)), [[1438, 996, 46], [510, 272], flat], [[1420, 990, 0], [527, 270], flat], [[1438, 996, -46], [574, 268], flat]);
m.add(11, 1, paint('acier', panScrew(5, 12)), [[1420, 754, 150], [466, 348], [0, 0, 1]], [[1420, 736, 150], [459, 368], [0, 0, 1]], [[1470, 940, 0], [561, 373], [0, -1, 0]], [[1420, 754, -150], [638, 366], [0, 0, -1]], [[1420, 736, -150], [620, 394], [0, 0, -1]]);
m.add(12, 1, paint('acier', panScrew(5, 16)), [[1450, 942, 40], [550, 373], [0, -1, 0]], [[1450, 942, -40], [575, 358], [0, -1, 0]]);

await m.write();
