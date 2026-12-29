// Garde-boue avant, supports et cache, dessin 248113. Usage : node scripts/build-248113-garde-boue.mjs
//
// Coques approchées : leur galbe est tendu entre des sections relevées sur le dessin, autour du rayon réel du pneu avant. La fourche,
// dessinée en gris au catalogue, n'appartient pas à cette vue ; elle a son propre modèle (248092).
import { evenly } from './model-kit.mjs';
import { assembly, bent, block, clipNut, cylinder, flangedBush, hexScrew, move, nut, paint, panScrew, shell, side, sleeve, springWasher, top, washer } from './model-shapes.mjs';

const m = assembly({ file: 'front-mudguard-248113', name: 'garde-boue-avant', stages: 4, scale: 1.75, depth: 0.2, yaw: -70, anchor: { px: [288, 305], at: [1490, 640, 0] } });
const right = [0, 0, 1];
const left = [0, 0, -1];
const up = [0, 1, 0];
const both = (make) => [-1, 1].map(make);
const [ax, ay] = [1510, 330];
/** Point à l'angle `deg` autour de l'axe de roue (0 vers l'avant), au rayon r. */
const polar = (deg, r, z) => [ax + r * Math.cos((deg * Math.PI) / 180), ay + r * Math.sin((deg * Math.PI) / 180), z];
/** Arceau : angles croissants d'avant en arrière et largeurs croissantes, la face extérieure est vers le haut. */
const arch = (rows, profile, thickness) => {
  const across = profile.length;
  const grid = Array.from({ length: across }, (_, k) => rows.map(([deg, r, w]) => polar(deg, r + profile[k][1] * (w / 80), profile[k][0] * w)));
  return shell(grid, thickness, { steps: 4 });
};

// ------------------------------------------------------------------ Garde-boue peint, avec ses jupes derrière les fourreaux
const section = [[-1, -44], [-0.94, -18], [-0.7, 0], [-0.3, 9], [0, 13], [0.3, 9], [0.7, 0], [0.94, -18], [1, -44]];
m.add(1, 4, paint(
  'peinture rouge', arch([[61, 350, 14], [65, 351, 44], [74, 352, 66], [86, 352, 77], [99, 353, 82], [112, 357, 84]], section, 3),
  'plastique noir', both((s) => {
    const rows = [[676, 1452, 1380], [628, 1474, 1392], [570, 1490, 1404], [510, 1504, 1424], [460, 1510, 1446], [436, 1506, 1462]].reverse();
    const grid = rows.map(([y, x0, x1], i) => [0, 0.5, 1].map((t) => [x1 + (x0 - x1) * t, y, s * (86 + 6 * Math.sin(Math.PI * t) - i * 0.5)]));
    return shell(s > 0 ? grid : grid.map((row) => [...row].reverse()), 3, { steps: 3 });
  }),
  both((s) => [480, 556].map((y) => sleeve([1440, y, s * 84], [1440, y, s * 100], 6, 14, 32, 2)))
), []);
m.add(20, 1, paint('acier sombre', top([[-12, -26], [12, -26], [12, 26], [-12, 26]], 0, 1, { r: 2, bevel: 0.2 }), 'acier', evenly(7).map((_, i) => block(8, 0.8, 4.4, [0, 1.2, -18 + i * 6], 0.8))), [polar(82, 366, 0), [232, 219]]);
m.add(2, 1, paint('plastique gris', side([[-12, -44], [8, -40], [14, -8], [10, 40], [-8, 46], [-14, 10]], -0.6, 0.6, { r: 6, bevel: 0.2 }), 'laqué noir', [-20, 0, 20].map((y) => block(12, 12, 1.6, [0, y, 0], 2))), [[1380, 500, 95], [200, 262]], [[1380, 500, -95], [375, 307]]);

// ------------------------------------------------------------------ Pattes de fixation aux fourreaux
const stay = (s) => paint('laqué noir', side([[-8, 74], [6, 76], [10, 40], [2, 0], [10, -40], [22, -78], [10, -82], [-4, -44], [-12, 0], [-6, 36]], -3, 3, { r: 5, bevel: 1.2, holes: [[-1, 64, 3], [14, -72, 2.8], [-5, 0, 3]] }), [[-1, 64], [-5, 0]].map(([x, y]) => sleeve([x, y, s * -2], [x, y, s * 8], 3, 7, 24, 1)));
m.add(4, 3, stay(1), [[1428, 494, 104], [209, 331]]);
m.add(4, 3, stay(-1), [[1428, 494, -104], [350, 361]]);
const stayHoles = [[1427, 558], [1423, 494]];
m.add(18, 1, paint('acier', panScrew(6, 15)), ...stayHoles.map(([x, y], i) => [[x, y, 115], [[172, 305], [178, 323]][i], right]), ...stayHoles.map(([x, y], i) => [[x, y, -115], [[378, 340], [372, 360]][i], left]), [[1359, 435, 136], [50, 273], right], [[1359, 435, -136], [599, 357], left]);
m.add(11, 2, paint('plastique clair', washer(3.3, 8, 1.4)), ...stayHoles.map(([x, y], i) => [[x, y, 113], [[192, 308], [194, 326]][i], right]), ...stayHoles.map(([x, y], i) => [[x, y, -113], [[364, 337], [360, 357]][i], left]));
m.add(3, 1, paint('acier', panScrew(5, 12)), ...[424, 414].map((y, i) => [[1442, y, 109], [[57, 321], [57, 327]][i], right]), ...[424, 414].map((y, i) => [[1442, y, -109], [[577, 401], [577, 407]][i], left]));
const reflectorPlate = (s) => paint('laqué noir', side([[-7, 34], [7, 34], [10, 12], [24, 10], [24, -4], [8, -6], [6, -36], [-6, -36]], -2, 2, { r: 5, bevel: 0.8, holes: [[0, 26, 3], [0, -28, 2.8], [17, 3, 3]] }), block(16, 4, 12, [16, -4, s * 6], 2));
m.add(17, 3, reflectorPlate(1), [[1359, 409, 130], [73, 285]]);
m.add(17, 3, reflectorPlate(-1), [[1359, 409, -130], [575, 365]]);
m.add(14, 2, paint('orange', cylinder([0, 0, 0], [6, 0, 0], 26, 56, 2), 'laqué noir', sleeve([-3, 0, 0], [4, 0, 0], 26, 28.5, 56, 1), cylinder([-14, 0, 0], [0, 0, 0], 4)), [[1376, 412, 146], [22, 271], right], [[1376, 412, -146], [637, 371], left]);

// ------------------------------------------------------------------ Bavette intérieure et ses embouts
m.add(10, 3, paint(
  'plastique noir', arch([[103, 349, 70], [114, 351, 74], [126, 354, 72], [140, 358, 64], [151, 360, 46]], section.map(([z, r]) => [z, r * 0.8]), 2.6),
  both((s) => [bent([polar(112, 354, s * 76), polar(118, 322, s * 96), [1410, 500, s * 100]], 7, { bend: 40 }), bent([polar(126, 352, s * 70), polar(128, 318, s * 94), [1410, 506, s * 100]], 5, { bend: 40 }), sleeve([1410, 498, s * 92], [1410, 498, s * 108], 5, 13, 32, 1.5), sleeve([...polar(112, 356, s * 66)], [...polar(112, 356, s * 86)], 3.2, 9, 28, 1)]),
  [-1, 0, 1].map((k) => bent([107, 120, 134, 147].map((d) => polar(d, 358 + (d - 107) * 0.14, k * 26)), 2.4, { bend: 20 }))
), [[], [345, 192]]);
const seal = (s) => paint('caoutchouc', side([[-8, 40], [6, 40], [6, 26], [0, 22], [4, -6], [0, -40], [-10, -40], [-12, 0]], -4, 4, { r: 3, bevel: 1.2 }), block(14, 8, 14, [4, 34, s * 6], 2));
m.add(16, 2, seal(1), [[1390, 690, 92], [249, 169]]);
m.add(15, 2, seal(-1), [[1390, 690, -92], [427, 206]]);
const eye = (z) => polar(112, 356, z);
m.add(13, 2, paint('acier', nut(5, 5, 6)), [eye(62), [299, 157], left], [eye(-62), [389, 175], right]);
m.add(12, 2, paint('acier', flangedBush(2.8, 4.4, 10, 8)), [eye(87), [287, 155], right], [eye(-87), [397, 177], left]);
m.add(5, 1, paint('acier', panScrew(5, 14)), [eye(89), [273, 153], right], [eye(-89), [406, 178], left], ...[546, 538].map((y, i) => [[1359, y - 165, 134], [[52, 291], [52, 298]][i], right]), ...[546, 538].map((y, i) => [[1359, y - 165, -134], [[600, 377], [600, 384]][i], left]), [[1245, 846, 60], [184, 111], [0, -1, 0]], [[1245, 846, -60], [217, 116], [0, -1, 0]]);
const center = (r) => polar(104, r - 47, 0);
m.add(9, 3, paint('acier', clipNut(5, 16, 12)), [center(396), [370, 156]]);
m.add(8, 2, paint('acier', washer(2.8, 7, 1.2)), [center(415), [374, 146], up]);
m.add(7, 2, paint('acier', springWasher(2.8, 5, 1.4)), [center(416.5), [377, 135], up]);
m.add(6, 1, paint('acier', hexScrew(5, 12, 5)), [center(417.5), [382, 121], up]);

// ------------------------------------------------------------------ Cache intérieur, sous le té
m.add(19, 3, paint(
  'plastique noir', top([[1320, -100, 20], [1400, -120, 40], [1486, -96, 40], [1512, 0, 60], [1486, 96, 40], [1400, 120, 40], [1320, 100, 20], [1330, 52, 12], [1392, 50, 20], [1392, -50, 20], [1330, -52, 12]], 800, 806, { bevel: 2 }),
  bent([[1330, 806, -104], [1404, 806, -118], [1482, 806, -94], [1506, 806, 0], [1482, 806, 94], [1404, 806, 118], [1330, 806, 104]], 7, { bend: 40 }), both((s) => [block(60, 26, 6, [1350, 792, s * 98], 4), cylinder([1340, 787, s * 60], [1340, 803, s * 60], 8), side([[1330, 806], [1390, 806], [1370, 838], [1334, 834]], s * 76 - 2, s * 76 + 2, { r: 8 })])
).map(({ material, geometry }) => ({ material, geometry: move(geometry, -95, 60, 0) })), [[], [198, 64]]);

await m.write();
