// Ligne d'échappement, dessin 248095. Usage : node scripts/build-248095-echappement.mjs
//
// Le manuel ne donne que les couples : tracé et sections relevés sur le dessin, longueur calée entre la culasse et la roue arrière.
import { assembly, bent, block, cylinder, flexible, front, hoseClamp, loft, nut, paint, pose, side, sleeve, socketScrew, washer } from './model-shapes.mjs';

const m = assembly({ file: 'echappement-248095', name: 'echappement', stages: 4, scale: 2.2, depth: 0.25, yaw: -122, anchor: { px: [205, 330], at: [690, 290, 60] } });
const right = [0, 0, 1];
const ports = [-39, 39];
// Bride inclinée vers l'avant : le conduit sort de la culasse vers l'avant et le bas.
const out = [0.94, -0.34, 0];

m.add(3, 4, paint(
  'acier', ports.map((z) => bent([[872, 636, z], [936, 612, z], [952, 470, z * 1.05], [930, 330, z * 0.9 + 6], [840, 262, z * 0.5 + 14]], 18, { bend: 70, sides: 24, inner: 16.4 })),
  pose(loft([[0, 0, 0, 22, 40, 3], [40, 0, 0, 25, 38, 2.6], [90, 0, 0, 25, 30, 2.2], [130, 0, 0, 23, 23, 2]], { around: 36 }), [-0.98, -0.1, 0.17], [-0.1, 0.99, 0], [858, 268, 12]),
  bent([[740, 252, 34], [660, 246, 52], [600, 262, 86]], 23, { bend: 60, sides: 24 }),
  pose(loft([[-8, 0, 0, 23, 23, 2], [20, 0, 0, 33, 40, 2.4], [130, 0, 0, 35, 43, 2.6], [165, 0, 0, 25, 27, 2]], { around: 40 }), [-0.82, 0.36, 0.45], [0.32, 0.93, -0.16], [610, 258, 82]),
  bent([[482, 316, 152], [440, 336, 172], [424, 420, 176], [410, 498, 176], [350, 522, 176]], 23, { bend: 60, sides: 24, inner: 21 }),
  'acier sombre', ports.map((z) => pose(front([[-15, -36], [15, -36], [22, 0], [15, 36], [-15, 36], [-22, 0]], -4, 4, { r: 12, bevel: 1.5, holes: [[0, 0, 19], [0, 29, 4.4], [0, -29, 4.4]] }), out, [0.34, 0.94, 0], [884, 632, z])),
  ports.map((z) => sleeve([936, 556, z * 1.02], [962, 566, z * 1.02], 6, 11, 28, 1)), bent([[560, 300, 128], [556, 344, 130], [530, 352, 140]], 5, { bend: 16 }), sleeve([526, 352, 134], [526, 352, 150], 5, 11, 28, 1),
  [[820, 262, 22], [752, 250, 34]].map(([x, y, z]) => block(4, 54, 54, [x, y, z], 24, 1.5))
), []);
m.add(1, 4, paint('acier sombre', sleeve([-1.6, 0, 0], [1.6, 0, 0], 16.5, 21, 48, 0.8), 'cuivre', sleeve([-2.2, 0, 0], [2.2, 0, 0], 17.6, 19.8, 48, 0.8)), [[874, 636, 39], [150, 240], out], [[874, 636, -39], [170, 246], out]);
m.add(2, 1, paint('acier', nut(8, 8, 9)), ...ports.flatMap((z, i) => [29, -29].map((d, k) => [[888, 631, z + d], [[[98, 361], [113, 365]], [[82, 350], [97, 353]]][1 - i][k], out])));
const probe = paint('acier', cylinder([-22, 0, 0], [0, 0, 0], 6, 24, 1), Array.from({ length: 4 }, (_, i) => cylinder([-20 + i * 3, 0, 0], [-18.6 + i * 3, 0, 0], 6.8, 20, 0.2)), cylinder([0, 0, 0], [9, 0, 0], 12, 6, 1), cylinder([9, 0, 0], [34, 0, 0], 8, 28, 1.5), 'plastique noir', flexible([[34, 0, 0], [120, 3, 0], [226, 0, 0]], 3.4), block(36, 17, 20, [244, 0, 0], 3));
m.add(6, 1, probe, [[964, 567, 40], [56, 215], [0.3, 0.95, 0.1]], [[964, 567, -40], [80, 218], [0.3, 0.95, -0.1]]);
m.add(8, 2, paint('caoutchouc', sleeve([-12, 0, 0], [12, 0, 0], 5.4, 11, 32, 1.5), sleeve([-4, 0, 0], [3, 0, 0], 5.4, 17, 36, 1.5)), [[526, 352, 150], [228, 331], right]);

// ------------------------------------------------------------------ Silencieux, collier et support
const muzzle = [330, 526, 176];
const sil = [-0.945, 0.327, 0];
const skew = [0.327, 0.945, 0];
const along = (d) => muzzle.map((v, i) => v + sil[i] * d);
const placed = (g) => pose(g, sil, skew, muzzle);
const shellSections = [[0, 0, 0, 25, 25, 2], [30, 0, 0, 26, 26, 2], [80, 4, 0, 50, 42, 3], [100, 6, 0, 62, 50, 4.4], [360, 18, 0, 70, 54, 4.6], [372, 18, 0, 70, 54, 4.6]];
m.add(5, 3, paint(
  'aluminium', placed(loft(shellSections.slice(3), { linear: true, steps: 2, around: 60 })),
  'acier', placed(loft(shellSections.slice(0, 3), { around: 48 })), placed(sleeve([-34, 0, 0], [4, 0, 0], 23.4, 25.4, 44, 0.6)), [0, 1, 2].map((i) => placed(block(24, 4, 3, [-20, 25 * Math.cos(i * 2.1), 25 * Math.sin(i * 2.1)], 0.8))),
  'plastique noir', placed(loft([[78, 4, 0, 52, 44, 3.2], [100, 6, 0, 65, 53, 4.4], [122, 7, 0, 66, 54, 4.4]], { around: 60 })), placed(loft([[352, 18, 0, 73, 57, 4.6], [396, 20, 0, 72, 56, 4.4], [424, 10, 0, 54, 44, 3.4]], { around: 60 })),
  'acier sombre', placed(sleeve([410, 0, 0], [432, 0, 0], 22, 27, 44, 1)), [120, 340].map((x) => placed(block(26, 8, 2, [x, 34, 56], 2)))
), [[], [442, 118]]);
m.add(12, 2, paint('acier', hoseClamp(27, 14)), [along(-20), [343, 196], sil]);
m.add(4, 2, paint(
  'laqué noir', [0, 26, 52].map((d) => pose(front([[-60, -62], [84, -62], [100, -30], [100, 30], [84, 62], [-60, 62]], -3, 3, { r: 26, bevel: 1.5, holes: [[[-52, -55], [78, -55], [92, -26], [92, 26], [78, 55], [-52, 55]]] }), sil, skew, along(208 + d))),
  [[-60, 0], [20, 64], [20, -64], [92, 40], [92, -40]].map(([y, z]) => placed(block(56, y > 80 || y < -50 ? 4 : 22, y > 80 || y < -50 ? 22 : 4, [234, y, z], 1.5))),
  placed(side([[212, 94], [256, 94], [246, 140], [222, 140]], -6, 6, { r: 9, bevel: 2 })), placed(sleeve([234, 134, -11], [234, 134, 11], 12, 21, 44, 2))
), [[], [362, 84]]);
const eye = along(234).map((v, i) => v + skew[i] * 134);
const outward = (z) => [eye[0], eye[1], eye[2] + z];
m.add(9, 2, paint('caoutchouc', sleeve([-14, 0, 0], [14, 0, 0], 6.4, 11.8, 36, 1), sleeve([-14, 0, 0], [-10, 0, 0], 6.4, 20, 40, 1.5), sleeve([10, 0, 0], [14, 0, 0], 6.4, 20, 40, 1.5)), [eye, [307, 41], right]);
m.add(10, 1, paint('acier', sleeve([-16, 0, 0], [13, 0, 0], 4.2, 6.3, 32, 0.6), sleeve([-16, 0, 0], [-14.4, 0, 0], 4.2, 9, 32, 0.4)), [eye, [286, 33], right]);
m.add(7, 1, paint('acier', washer(4.3, 19, 2.4)), [outward(15.6), [265, 27], right]);
m.add(11, 1, paint('acier', socketScrew(8, 25)), [outward(17), [245, 20], right]);

await m.write();
