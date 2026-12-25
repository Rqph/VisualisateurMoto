// Béquilles latérale et centrale, dessin 248107. Usage : node scripts/build-248107-bequilles.mjs
//
// Ordre de dépose : manuel d'atelier, partie-cycle. Aucune cote n'y figure : longueurs relevées sur le dessin, à l'échelle de la visserie.
import { assembly, bent, block, cylinder, flexible, hexScrew, move, nut, paint, panScrew, side, sleeve, spring, springWasher, washer } from './model-shapes.mjs';

const m = assembly({ file: 'bequille-centrale-248107', name: 'bequilles', stages: 4, scale: 1.75, depth: 0.2, yaw: -75, anchor: { px: [160, 292], at: [470, 150, 0] } });
const right = [0, 0, 1];
const left = [0, 0, -1];
const both = (make) => [-1, 1].map(make);

// ------------------------------------------------------------------ Béquille centrale : X vers l'avant, axe des oreilles à (560, 262)
m.add(15, 4, paint(
  'laqué noir', both((s) => [
    bent([[556, 236, s * 118], [520, 120, s * 122], [490, 10, s * 132]], 15, { bend: 60, sides: 20 }), side([[540, 226], [572, 226], [580, 262], [562, 288], [546, 262]], s * 118 - 5, s * 118 + 5, { r: 9, bevel: 1.5, holes: [[562, 264, 6]] }),
    side([[442, -6], [520, -2], [536, 6], [500, 14], [444, 8]], s * 134 - 18, s * 134 + 18, { r: 6, bevel: 2 }), side([[522, 128], [560, 116], [562, 104], [516, 106]], s * 108 - 2, s * 108 + 2, { r: 4 }),
    cylinder([548, 170, s * 116], [566, 168, s * 106], 5)
  ]),
  cylinder([516, 112, -122], [516, 112, 122], 14, 32), bent([[494, 24, -132], [420, 20, -190], [330, 60, -226]], 12, { bend: 50, sides: 18 }), cylinder([500, 40, 118], [404, 24, -196], 9, 24),
  'caoutchouc', cylinder([352, 50, -219], [318, 65, -230], 17, 32, 3), 'laqué noir', side([[528, 210], [506, 216], [504, 170], [522, 160]], -112, -98, { r: 5 })
), []);
m.add(18, 3, paint('caoutchouc', block(24, 14, 26, [0, 0, 0], 4, 3), cylinder([0, -14, 0], [0, -4, 0], 5)), [[510, 224, -105], [165, 201]]);
m.add(19, 1, paint('acier', panScrew(10, 30)), [[562, 264, 126], [18, 217], right], [[562, 264, -126], [337, 254], left]);
m.add(16, 2, paint('acier sombre', spring([566, 168, 100], [640, 290, 100], 9, 1.9, 13, true)), [[], [77, 230]]);
m.add(16, 2, paint('acier sombre', spring([566, 168, -100], [640, 290, -100], 9, 1.9, 13, true)), [[], [133, 228]]);
m.add(17, 3, paint('acier', nut(6, 7, 8)), [[562, 264, 110], [111, 232], right]);
m.add(17, 3, paint('acier', sleeve([-5, 0, 0], [5, 0, 0], 6.4, 12, 32, 1), sleeve([-5, 0, 0], [-3, 0, 0], 6.4, 15, 32, 0.6)), [[562, 264, 102], [96, 227], right]);

// ------------------------------------------------------------------ Béquille latérale, à gauche
const pivot = [612, 232];
m.add(10, 4, paint(
  'laqué noir', side([[548, 300], [580, 296], [600, 262], [640, 236], [630, 200], [590, 204], [566, 236], [540, 262]], -164, -152, { r: 10, bevel: 1.5, holes: [[562, 284, 5.4], [584, 222, 5.4], [...pivot, 6.4]] }),
  sleeve([562, 284, -174], [562, 284, -146], 5.4, 21, 40, 2), sleeve([...pivot, -172], [...pivot, -146], 6.4, 17, 36, 1.5), cylinder([640, 204, -152], [640, 204, -188], 5), side([[580, 262], [606, 262], [606, 282], [580, 282]], -178, -152, { r: 4, holes: [[592, 272, 3]] })
), [[], [446, 269]]);
m.add(12, 1, paint('acier', hexScrew(10, 60, 11)), [[562, 284, -176], [563, 263], left]);
m.add(6, 1, paint('acier', hexScrew(10, 40, 11)), [[584, 222, -166], [542, 274], left]);
m.add(1, 3, paint(
  'laqué noir', side([[594, 250], [630, 250], [634, 214], [618, 194], [598, 206]], -186, -178, { r: 10, bevel: 1.5, holes: [[...pivot, 6.4]] }), side([[594, 250], [630, 250], [634, 214], [618, 194], [598, 206]], -204, -196, { r: 10, bevel: 1.5, holes: [[...pivot, 6.4]] }),
  bent([[614, 204, -191], [600, 110, -222], [560, 8, -270]], 14, { bend: 60, sides: 20 }), cylinder([606, 128, -216], [616, 124, -190], 5), cylinder([594, 96, -226], [640, 60, -262], 6),
  move(side([[-52, -6], [34, -6], [46, 2], [34, 9], [-46, 9]], -26, 26, { r: 6, bevel: 2 }), 560, 2, -278), 'caoutchouc', cylinder([632, 66, -256], [648, 54, -268], 8)
), [[], [522, 300]]);
m.add(2, 1, paint('acier', cylinder([-34, 0, 0], [0, 0, 0], 6.3, 28, 0.8), cylinder([-50, 0, 0], [-34, 0, 0], 5, 24, 0.8), hexScrew(12, 10, 14)), [[...pivot, -206], [543, 224], left]);
m.add(3, 2, paint('acier', washer(6.6, 14, 2)), [[...pivot, -205], [518, 240], left]);
m.add(11, 2, paint('acier', nut(12, 10, 0)), [[...pivot, -144], [407, 303], right]);
m.add(13, 2, paint('acier', springWasher(6.6, 11, 2.4)), [[...pivot, -145], [420, 295], right]);
m.add(5, 2, paint('acier', panScrew(6, 8)), [[626, 262, -178], [469, 261], left]);
m.add(7, 2, paint('acier', washer(3.4, 8, 1.6)), [[626, 262, -176], [484, 257], left]);
m.add(4, 2, paint('acier sombre', spring([616, 124, -192], [640, 204, -184], 11, 2.1, 13, true)), [[], [481, 303]]);
m.add(14, 2, paint('acier sombre', spring([616, 124, -192], [640, 204, -184], 7.4, 1.6, 16, true)), [[], [498, 301]]);
m.add(9, 3, paint('plastique noir', block(28, 34, 22, [592, 262, -188], 5, 2), cylinder([592, 244, -188], [592, 214, -188], 8), cylinder([592, 216, -188], [592, 208, -188], 4), block(12, 12, 40, [592, 262, -188], 4), flexible([[590, 278, -186], [580, 320, -180], [520, 330, -170], [470, 300, -165], [440, 240, -165], [452, 200, -165]], 3.4), block(26, 14, 16, [454, 192, -165], 3)), [[], [372, 290]]);
m.add(8, 1, paint('acier', panScrew(5, 12)), [[592, 276, -202], [424, 249], left], [[592, 248, -202], [421, 266], left]);

await m.write();
