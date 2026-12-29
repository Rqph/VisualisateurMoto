// Bulle, supports et entourage de phare, dessin 248109. Usage : node scripts/build-248109-tete-de-fourche.mjs
//
// Contours relevés sur la vue de profil ; largeur et galbe estimés (voir bike-body.mjs). Solides taillés dans Sculta.
import { deck, plate, rolled } from './bike-body.mjs';
import { onSide, roundBadge } from './fairing-shapes.mjs';
import { assembly, bent, block, clipNut, cylinder, flangedBush, grommet, hexScrew, nut, paint, panScrew, side, turned } from './model-shapes.mjs';

const m = assembly({ file: 'headlight-fairing-248109', name: 'tete-de-fourche', stages: 4, scale: 1.9, depth: 0.2, yaw: -95, anchor: { px: [185, 245], at: [1400, 1160, 0] } });
const ahead = [1, 0, 0];

// ------------------------------------------------------------------ Bulle : bande basse opaque, haut transparent, arête centrale
// Rangées : milieu [x, y], bord [x, y], demi-largeur.
const screen = [[1474, 1170, 1436, 1174, 92], [1456, 1200, 1410, 1205, 102], [1437, 1230, 1383, 1240, 112], [1400, 1285, 1322, 1290, 126], [1350, 1345, 1244, 1342, 148], [1300, 1402, 1178, 1400, 168], [1252, 1465, 1160, 1456, 158], [1236, 1496, 1172, 1484, 134], [1226, 1513, 1190, 1501, 100]];
m.add(1, 4, paint('plastique noir', deck(screen.slice(0, 3), 3.6, { power: 1.6, steps: 5 }), 'verre', deck(screen.slice(2), 3.6, { power: 1.6, steps: 5 })), []);

// ------------------------------------------------------------------ Déflecteurs latéraux
const wing = [[1115, 1100], [1175, 1132], [1250, 1142], [1230, 1200], [1280, 1212], [1330, 1152], [1270, 1116], [1200, 1110]];
const wingDepth = rolled(wing, (x, y) => 176 - (x - 1115) * 0.13 - Math.max(0, y - 1130) * 0.22, 3, 12);
const arm = plate(wing, wingDepth, { r: 7, holes: [[1252, 1196, 3.4], [1300, 1160, 3.4], [1150, 1112, 3]] });
m.add(7, 3, paint('plastique noir', onSide(arm, -1)), [[], [293, 300]]);
m.add(8, 3, paint('plastique noir', onSide(arm, 1)), [[], [94, 300]]);

// Une fixation de bulle : vis, entretoise épaulée et silentbloc.
const out = (s) => [0.62, 0, 0.78 * s];
const seats = [
  [[1340, 1311, 72], out(1), [98, 200], [111, 208], [123, 216]], [[1290, 1369, 74], out(1), [84, 224], [100, 233], [112, 241]], [[1352, 1252, 112], out(1), [27, 259], [44, 262], [58, 265]], [[1384, 1216, 100], out(1), [26, 273], [43, 277], [58, 280]], [[1252, 1196, 146], [0, 0, 1], [16, 310], [36, 312], [51, 314]],
  [[1340, 1311, -72], out(-1), [215, 107], [215, 119], [215, 132]], [[1290, 1369, -74], out(-1), [205, 132], [205, 144], [205, 157]], [[1352, 1252, -112], out(-1), [330, 243], [318, 248], [305, 254]], [[1384, 1216, -100], out(-1), [311, 259], [299, 264], [287, 270]], [[1252, 1196, -146], [0, 0, -1], [374, 340], [353, 334], [338, 331]]
];
const slide = (at, dir, d) => at.map((v, i) => v + dir[i] * d);
m.add(2, 1, paint('acier', hexScrew(6, 25, 7)), ...seats.map(([at, dir, px]) => [slide(at, dir, 11), px, dir]));
m.add(3, 1, paint('acier', flangedBush(3.4, 5, 14, 11, 1.8)), ...seats.map(([at, dir, , px]) => [slide(at, dir, 9), px, dir]));
m.add(4, 2, paint('caoutchouc', grommet(5.4, 13, 16)), ...seats.map(([at, dir, , , px]) => [at, px, dir]));
m.add(6, 2, paint('acier', nut(6, 6, 8)), [[1326, 1311, 60], [176, 333], out(1)], [[1276, 1369, 62], [174, 348], out(1)], [[1326, 1311, -60], [210, 331], out(-1)], [[1276, 1369, -62], [198, 345], out(-1)]);

// ------------------------------------------------------------------ Entourage de phare et son capot
// L'entourage s'ouvre sur les deux optiques ; ses bras tubulaires montent tenir la bulle.
const surround = [[1508, 1026, 1402, 1058, 118], [1500, 1052, 1392, 1078, 138], [1488, 1094, 1372, 1108, 146], [1466, 1136, 1342, 1148, 146], [1434, 1166, 1314, 1184, 132]];
m.add(13, 3, paint(
  'plastique noir', deck(surround, 3, { power: 2, steps: 6, cut: (u, v) => v > 0.14 && v < 0.84 && Math.abs(Math.abs(u - 0.5) - 0.22) < 0.15 }),
  [-1, 1].flatMap((s) => [bent([[1384, 1120, s * 96], [1300, 1190, s * 92], [1300, 1262, s * 78], [1332, 1308, s * 62]], 6, { bend: 40 }), bent([[1300, 1230, s * 84], [1268, 1310, s * 72], [1282, 1366, s * 62]], 6, { bend: 40 }), side([[1318, 1160], [1350, 1160], [1344, 1196], [1326, 1196]], s * 46 - 1.5, s * 46 + 1.5, { r: 5, holes: [[1334, 1186, 3]] }), block(26, 34, 4, [1372, 1094, s * 141], 6)]), cylinder([1300, 1205, -92], [1300, 1205, 92], 6)
), [[], [556, 320]]);
m.add(10, 2, paint('peinture rouge', deck([[1531, 1040, 1524, 1042, 25], [1532, 1066, 1522, 1066, 29], [1523, 1096, 1508, 1094, 30], [1504, 1126, 1482, 1122, 42], [1484, 1148, 1436, 1146, 84], [1462, 1166, 1382, 1172, 124], [1424, 1184, 1332, 1196, 138], [1392, 1192, 1312, 1206, 122]], 3, { power: 2.2, steps: 5 }), 'plastique noir', deck([[1529, 1090, 1518, 1090, 14], [1518, 1112, 1508, 1111, 15], [1504, 1130, 1494, 1129, 20], [1494, 1140, 1482, 1140, 26]], 2.4, { power: 2 })), [[], [518, 240]]);
m.add(5, 1, roundBadge(21), [[1532, 1065, 0], [454, 296], ahead]);
const flat = turned([1, 0, 0], [0, 0, 1]);
m.add(9, 2, paint('acier', clipNut(5, 16, 12)), [[1400, 1184, 46], [510, 272], flat], [[1384, 1186, 0], [527, 270], flat], [[1400, 1184, -46], [574, 268], flat]);
m.add(11, 1, paint('acier', panScrew(5, 12)), [[1372, 1102, 146], [466, 348], [0, 0, 1]], [[1370, 1084, 146], [459, 368], [0, 0, 1]], [[1490, 1034, 0], [561, 373], [0, -1, 0]], [[1372, 1102, -146], [638, 366], [0, 0, -1]], [[1370, 1084, -146], [620, 394], [0, 0, -1]]);
m.add(12, 1, paint('acier', panScrew(5, 16)), [[1484, 1036, 40], [550, 373], [0, -1, 0]], [[1484, 1036, -40], [575, 358], [0, -1, 0]]);

await m.write();
