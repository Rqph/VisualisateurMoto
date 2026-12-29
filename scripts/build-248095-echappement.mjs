// Ligne d'échappement, dessin 248095. Usage : node scripts/build-248095-echappement.mjs
//
// Le manuel ne donne que les couples : tracé et sections relevés sur la vue de profil publiée par Benelli et sur le dessin.
import { assembly, bent, block, cylinder, flexible, front, hoseClamp, loft, nut, paint, pose, side, sleeve, socketScrew, washer } from './model-shapes.mjs';
import { carve } from './sculta.mjs';

const m = assembly({ file: 'echappement-248095', name: 'echappement', stages: 4, scale: 2.2, depth: 0.25, yaw: -122, anchor: { px: [205, 330], at: [690, 290, 60] } });
const right = [0, 0, 1];
const ports = [-39, 39];
// Bride inclinée vers l'avant : le conduit sort de la culasse vers l'avant et le bas.
const out = [0.94, -0.34, 0];

m.add(3, 4, paint(
  'acier', ports.map((z) => bent([[872, 636, z], [1000, 594, z], [1056, 490, z * 1.05], [1010, 330, z * 0.95 + 4], [930, 270, z * 0.6 + 12], [840, 264, z * 0.5 + 14]], 18, { bend: 90, sides: 26, inner: 16.4 })),
  pose(loft([[0, 0, 0, 22, 40, 3], [40, 0, 0, 25, 38, 2.6], [90, 0, 0, 25, 30, 2.2], [130, 0, 0, 23, 23, 2]], { around: 36 }), [-0.98, -0.1, 0.17], [-0.1, 0.99, 0], [858, 268, 12]),
  bent([[740, 252, 34], [660, 246, 52], [600, 262, 86]], 23, { bend: 60, sides: 24 }),
  pose(loft([[-8, 0, 0, 23, 23, 2], [20, 0, 0, 33, 40, 2.4], [130, 0, 0, 35, 43, 2.6], [165, 0, 0, 25, 27, 2]], { around: 40 }), [-0.82, 0.36, 0.45], [0.32, 0.93, -0.16], [610, 258, 82]),
  bent([[482, 316, 152], [404, 330, 176], [366, 420, 178], [292, 520, 178], [190, 576, 176]], 23, { bend: 70, sides: 26, inner: 21 }),
  'acier sombre', ports.map((z) => pose(front([[-15, -36], [15, -36], [22, 0], [15, 36], [-15, 36], [-22, 0]], -4, 4, { r: 12, bevel: 1.5, holes: [[0, 0, 19], [0, 29, 4.4], [0, -29, 4.4]] }), out, [0.34, 0.94, 0], [884, 632, z])),
  ports.map((z) => sleeve([1022, 556, z * 1.02], [1052, 570, z * 1.02], 6, 11, 28, 1)), bent([[560, 300, 128], [556, 344, 130], [530, 352, 140]], 5, { bend: 16 }), sleeve([526, 352, 134], [526, 352, 150], 5, 11, 28, 1),
  [[820, 262, 22], [752, 250, 34]].map(([x, y, z]) => block(4, 54, 54, [x, y, z], 24, 1.5))
), []);
m.add(1, 4, paint('acier sombre', sleeve([-1.6, 0, 0], [1.6, 0, 0], 16.5, 21, 48, 0.8), 'cuivre', sleeve([-2.2, 0, 0], [2.2, 0, 0], 17.6, 19.8, 48, 0.8)), [[874, 636, 39], [150, 240], out], [[874, 636, -39], [170, 246], out]);
m.add(2, 1, paint('acier', nut(8, 8, 9)), ...ports.flatMap((z, i) => [29, -29].map((d, k) => [[888, 631, z + d], [[[98, 361], [113, 365]], [[82, 350], [97, 353]]][1 - i][k], out])));
const probe = paint('acier', cylinder([-22, 0, 0], [0, 0, 0], 6, 24, 1), Array.from({ length: 4 }, (_, i) => cylinder([-20 + i * 3, 0, 0], [-18.6 + i * 3, 0, 0], 6.8, 20, 0.2)), cylinder([0, 0, 0], [9, 0, 0], 12, 6, 1), cylinder([9, 0, 0], [34, 0, 0], 8, 28, 1.5), 'plastique noir', flexible([[34, 0, 0], [120, 3, 0], [226, 0, 0]], 3.4), block(36, 17, 20, [244, 0, 0], 3));
m.add(6, 1, probe, [[1054, 571, 40], [56, 215], [0.55, 0.83, 0.1]], [[1054, 571, -40], [80, 218], [0.55, 0.83, -0.1]]);
m.add(8, 2, paint('caoutchouc', sleeve([-12, 0, 0], [12, 0, 0], 5.4, 11, 32, 1.5), sleeve([-4, 0, 0], [3, 0, 0], 5.4, 17, 36, 1.5)), [[526, 352, 150], [228, 331], right]);

// ------------------------------------------------------------------ Silencieux, collier et support
const muzzle = [205, 570, 176];
const sil = [-0.9387, 0.3448, 0];
const skew = [0.3448, 0.9387, 0];
const along = (d) => muzzle.map((v, i) => v + sil[i] * d);
const placed = (g) => pose(g, sil, skew, muzzle);
// Corps en inox à section de tonneau, entre deux coiffes noires biseautées ; les coiffes sont recoupées par des plans obliques.
const wide = (x0, x1, grow) => loft([[x0, 0, 0, 82 + grow, 60 + grow, 3.6], [(x0 + x1) / 2, 0, 0, 87 + grow, 63 + grow, 3.6], [x1, 0, 0, 86 + grow, 62 + grow, 3.6]], { around: 72, steps: 4 });
const slant = (x, lean, way) => side([[x + lean * 200, 200], [x - lean * 200, -200], [x - lean * 200 + way * 400, -200], [x + lean * 200 + way * 400, 200]], -200, 200, { bevel: 0 });
const inletCap = carve(loft([[24, 0, 0, 27, 27, 2], [44, 0, 0, 44, 36, 2.6], [70, 0, 0, 74, 54, 3.2], [98, 0, 0, 84, 62, 3.6], [190, 0, 0, 86, 64, 3.6]], { around: 72 }), slant(122, 0.16, 1));
const outletCap = carve(loft([[480, 0, 0, 89, 65, 3.6], [560, 0, 0, 88, 64, 3.6], [578, 0, 0, 80, 57, 3.4], [592, 0, 0, 62, 44, 3]], { around: 72 }), slant(536, 0.16, -1), cylinder([570, 0, 0], [620, 0, 0], 27, 44, 0));
m.add(5, 3, paint(
  'aluminium', wide(100, 548, 0),
  'acier', (sleeve([-34, 0, 0], [30, 0, 0], 23.4, 25.4, 44, 0.6)), [0, 1, 2].map((i) => block(24, 4, 3, [-20, 25 * Math.cos(i * 2.1), 25 * Math.sin(i * 2.1)], 0.8)),
  'plastique noir', inletCap, outletCap,
  'acier sombre', sleeve([556, 0, 0], [588, 0, 0], 20, 26.6, 44, 1)
).map(({ material, geometry }) => ({ material, geometry: placed(geometry) })), [[], [442, 118]]);
m.add(12, 2, paint('acier', hoseClamp(27, 14)), [along(-20), [343, 196], sil]);
// Collier : le contour du silencieux, épaissi, moins le silencieux lui-même.
const collar = carve(front([[-94, -50], [-70, -70], [70, -70], [94, -50], [94, 50], [70, 70], [-70, 70], [-94, 50]], -3, 3, { r: 24, bevel: 1.2 }), loft([[-9, 0, 0, 87.6, 63.6, 3.6], [9, 0, 0, 87.6, 63.6, 3.6]], { around: 72, linear: true, steps: 1 }));
m.add(4, 2, paint(
  'laqué noir', [0, 26, 52].map((d) => pose(collar, sil, skew, along(329 + d))),
  [[-91, 0], [20, 66.5], [20, -66.5], [91, 30], [91, -30]].map(([y, z]) => placed(block(56, Math.abs(y) > 80 ? 4 : 22, Math.abs(y) > 80 ? 22 : 4, [355, y, z], 1.5))),
  placed(side([[333, 91], [377, 91], [367, 152], [343, 152]], -6, 6, { r: 9, bevel: 2 })), placed(sleeve([355, 146, -11], [355, 146, 11], 12, 21, 44, 2))
), [[], [362, 84]]);
const eye = along(355).map((v, i) => v + skew[i] * 146);
const outward = (z) => [eye[0], eye[1], eye[2] + z];
m.add(9, 2, paint('caoutchouc', sleeve([-14, 0, 0], [14, 0, 0], 6.4, 11.8, 36, 1), sleeve([-14, 0, 0], [-10, 0, 0], 6.4, 20, 40, 1.5), sleeve([10, 0, 0], [14, 0, 0], 6.4, 20, 40, 1.5)), [eye, [307, 41], right]);
m.add(10, 1, paint('acier', sleeve([-16, 0, 0], [13, 0, 0], 4.2, 6.3, 32, 0.6), sleeve([-16, 0, 0], [-14.4, 0, 0], 4.2, 9, 32, 0.4)), [eye, [286, 33], right]);
m.add(7, 1, paint('acier', washer(4.3, 19, 2.4)), [outward(15.6), [265, 27], right]);
m.add(11, 1, paint('acier', socketScrew(8, 25)), [outward(17), [245, 20], right]);

await m.write();
