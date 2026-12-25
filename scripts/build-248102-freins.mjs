// Freins avant et arrière, dessin 248102. Usage : node scripts/build-248102-freins.mjs
//
// Disque avant de 320 mm et arrière de 260 mm, ordre de dépose du manuel d'atelier (p. 115 à 138). Les volumes des étriers,
// des maîtres-cylindres et du bloc ABS, ainsi que le trajet des durites, sont relevés à vue sur les dessins.
import { aim, degrees, ring } from './model-kit.mjs';
import {
  assembly, bent, block, cylinder, flexible, hexScrew, loft, mirror, move, nut, paint, panScrew, pose, ribbed, side, sleeve, socketScrew,
  springWasher, top, turned, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'front-rear-brake-248102', name: 'freins', stages: 4, scale: 2.1, anchor: { px: [330, 286], at: [700, 640, 0] } });

/** Durite ou tube à raccords banjo : `a` et `b` donnent l'axe de l'œil à chaque bout. */
function brakeLine(points, a, b, { rigid = false, radius = rigid ? 3 : 4.6 } = {}) {
  const line = rigid ? bent(points, radius, { bend: 22, step: 5, sides: 10 }) : flexible(points, radius, { step: 11, sides: 10 });
  const ends = [[points[0], points[1], a], [points.at(-1), points.at(-2), b]].map(([tip, next, axis]) => {
    const length = Math.hypot(...next.map((n, i) => n - tip[i]));
    const along = (d) => tip.map((t, i) => t + ((next[i] - t) * d) / length);
    return [
      aim(ring(-5, 5, 5.2, 9.5, 0.6, 28), axis, tip),
      sleeve(along(8), along(20), 1, 5, 16), sleeve(along(19), along(42), 1, 7, 18)
    ];
  });
  return paint(rigid ? 'acier sombre' : 'caoutchouc', line, 'acier', ends);
}
const banjoBolt = (length = 24) => paint('acier', hexScrew(10, length, 9.5));
const copper = paint('cuivre', washer(5.2, 8.6, 1.6));

// ------------------------------------------------------------------ Bloc ABS
const [ax, ay] = [700, 640];
m.add(16, 4, paint(
  'aluminium', block(66, 92, 74, [ax - 6, ay, 0], 5),
  [[-20, -22], [14, -22], [-20, 20], [14, 20]].map(([x, z]) => sleeve([ax - 6 + x, ay + 45, z], [ax - 6 + x, ay + 50, z], 5, 10, 24)),
  [-26, 26].map((z) => cylinder([ax + 26, ay - 32, z], [ax + 30, ay - 32, z], 6)),
  'acier', cylinder([ax + 26, ay - 2, 0], [ax + 78, ay - 2, 0], 29, 48, 3), cylinder([ax + 24, ay - 2, 0], [ax + 32, ay - 2, 0], 33, 48, 1),
  'plastique noir', block(40, 100, 92, [ax - 58, ay, 0], 8, 3), block(24, 46, 58, [ax - 60, ay + 6, 66], 6, 2), block(8, 60, 72, [ax - 80, ay - 4, 0], 5, 2),
  [-30, -15, 0, 15, 30].map((y) => block(3, 5, 80, [ax - 85, ay + y, 0], 1))
), [[], [330, 288]]);
const port = (x, z) => [ax - 6 + x, ay + 55.5, z];
const ports = { rearIn: port(-20, 20), rearOut: port(14, 20), frontOut: port(-20, -22), frontIn: port(14, -22) };

// ------------------------------------------------------------------ Étriers avant : axe du disque Z, Y vers l'extérieur du disque
function frontCaliper() {
  const arc = (radius, from, to, count = 9) => Array.from({ length: count }, (_, i) => {
    const angle = degrees(90 + from + ((to - from) * i) / (count - 1));
    return [radius * Math.cos(angle), radius * Math.sin(angle) - 140];
  });
  const cheek = [...arc(172, 24, -24), ...arc(112, -21, 21)];
  const half = (z0, z1, sign) => [
    side(cheek, z0, z1, { r: 10, bevel: 3 }),
    [-24, 24].flatMap((x) => [cylinder([x, 2, sign * 30], [x, 2, sign * 39], 19, 40, 2.5), cylinder([x, 2, sign * 38], [x, 2, sign * 41], 11, 32, 1.5)]),
    [-58, 58].map((x) => cylinder([x, -4, sign * 30], [x, -4, sign * 37], 8, 24, 1.5))
  ];
  const lug = (x) => [block(24, 30, 26, [x, -14, -30], 6, 2.5), sleeve([x, -30, -30], [x, 4, -30], 5.4, 13, 32, 1.5)];
  return paint(
    'laqué noir', half(10, 32, 1), half(-32, -10, -1),
    [-44, 0, 44].map((x) => block(x ? 26 : 20, 13, 64, [x, 27 - Math.abs(x) * 0.17, 0], 4, 2)), lug(-72), lug(72),
    'acier', [-36, 36].map((x) => cylinder([x, 26, -34], [x, 26, 36], 3.4, 16)), move(aim(hexScrew(6, 14), [0.3, 1, 0], [0, 0, 0]), 52, 34, 20),
    [-58, 58].map((x) => aim(socketScrew(8, 10), [0, 0, 1], [x, -4, 36])),
    // Attache des plaquettes : tôle à deux branches visible sous l'étrier.
    side([...arc(120, 30, -30), ...arc(108, -30, 30)], -7, -4.6, { r: 4, bevel: 0.3 })
  );
}
const padShape = [[-46, -14], [-40, -24], [40, -24], [46, -14], [44, 14], [30, 22], [-30, 22], [-44, 14]];
const pad = (points, plate, lining) => paint(
  'acier sombre', side(points, 0, plate, { r: 4, holes: [[-32, 14, 3], [32, 14, 3]] }),
  'fonte', side(points.map(([x, y]) => [x * 0.88, y * 0.8 - 2]), plate, plate + lining, { r: 4 }), move(block(1.2, 34, 0.8, [0, -2, 0], 0.3), 0, 0, plate + lining)
);
// L'étrier est derrière le tube de fourche, tourné de 25° autour de l'axe de roue.
const caliperTurn = turned([Math.cos(degrees(65)), Math.sin(degrees(65)), 0], [-Math.sin(degrees(65)), Math.cos(degrees(65)), 0]);
const caliperAt = (z) => [1510 - 140 * Math.sin(degrees(65)), 330 + 140 * Math.cos(degrees(65)), z];
m.add(15, 3, frontCaliper(), [caliperAt(82), [482, 385], caliperTurn]);
m.add(14, 3, paint(...frontCaliper().map(({ material, geometry }) => [material, mirror(geometry)])), [caliperAt(-82), [542, 368], caliperTurn]);
m.add(18, 4, pad(padShape, 4.5, 4.5),
  [caliperAt(72.5), [350, 366], caliperTurn], [caliperAt(-91.5), [350, 393], caliperTurn]);
m.add(18, 4, paint(...pad(padShape, 4.5, 4.5).map(({ material, geometry }) => [material, mirror(geometry)])),
  [caliperAt(91.5), [350, 377.5], caliperTurn], [caliperAt(-72.5), [350, 405], caliperTurn]);

// ------------------------------------------------------------------ Étrier arrière, à droite
const rearAt = [-20, 322 + 118, 92];
const rearTurn = turned([1, 0.17, 0], [-0.17, 1, 0]);
m.add(6, 3, paint(
  'laqué noir',
  side([[-62, 2], [-44, 24], [-10, 32], [34, 28], [58, 8], [54, -22], [22, -34], [-40, -32], [-60, -18]], 12, 40, { r: 8, bevel: 3 }),
  side([[-46, 4], [-32, 24], [30, 26], [46, 6], [42, -26], [-40, -26]], -30, -12, { r: 8, bevel: 3 }),
  block(56, 11, 62, [-2, 28, 5], 4, 2), cylinder([0, -3, 38], [0, -3, 50], 23, 44, 3), cylinder([0, -3, 49], [0, -3, 52], 14, 36, 1.5),
  sleeve([-58, 14, -8], [-58, 14, 34], 4.4, 9, 28, 1), sleeve([54, 14, -8], [54, 14, 34], 4.4, 9, 28, 1),
  'acier', side([[-78, 10], [-60, 26], [58, 26], [74, 8], [70, -46], [54, -54], [44, -34], [-46, -34], [-66, -20]], -10, -5, { r: 6, bevel: 0.6 }),
  cylinder([-20, 26, -32], [-20, 26, 44], 3, 14), aim(hexScrew(7, 14), [-0.4, 1, 0], [-38, 30, 28]),
  'caoutchouc', [-58, 54].map((x) => ribbed([[x, 14, -8], [x, 14, -20]], 8, 4))
), [rearAt, [212, 287], rearTurn]);
const rearPad = [[-38, -14], [-34, -24], [34, -24], [38, -14], [34, 16], [16, 22], [-22, 22], [-36, 12]];
m.add(7, 4, pad(rearPad, 4, 4.5), [[rearAt[0], rearAt[1], rearAt[2] - 11.5], [196, 252], rearTurn]);
m.add(7, 4, paint(...pad(rearPad, 4, 4.5).map(({ material, geometry }) => [material, mirror(geometry)])), [[rearAt[0], rearAt[1], rearAt[2] + 11.5], [219, 246], rearTurn]);
m.add(20, 2, paint('acier', springWasher(4.2, 8, 2)), [[rearAt[0] - 60, rearAt[1] + 4, rearAt[2] + 36], [128, 261], [0, 0, 1]], [[rearAt[0] + 51, rearAt[1] + 23, rearAt[2] + 36], [154, 251], [0, 0, 1]]);
const m8 = paint('acier', socketScrew(8, 25));
m.add(21, 1, m8, [[rearAt[0] - 60, rearAt[1] + 4, rearAt[2] + 37], [116, 264], [0, 0, 1]], [[rearAt[0] + 51, rearAt[1] + 23, rearAt[2] + 37], [141, 254], [0, 0, 1]]);

// ------------------------------------------------------------------ Maître-cylindre arrière, son contacteur et son bocal
const [px, py, pz] = [545, 420, 128];
m.add(5, 4, paint(
  'laqué noir', pose(loft([[-52, 0, 0, 11, 11, 2], [-44, 0, 0, 13, 13, 2], [-10, 0, 0, 14, 14, 3], [18, 0, 0, 14, 14, 3], [40, 0, 0, 12, 12, 2], [48, 0, 0, 10, 10, 2]]), [0, 1, 0], [1, 0, 0], [px, py, pz]),
  side([[-16, -34], [16, -34], [16, 34], [-16, 34]], 0, 12, { r: 6, holes: [[0, 22, 3.2], [0, -22, 3.2]] }).translate(px + 16, py, pz - 6),
  cylinder([px, py + 26, pz], [px - 30, py + 34, pz], 7), cylinder([px - 26, py + 33, pz], [px - 40, py + 37, pz], 5),
  'caoutchouc', ribbed([[px, py - 48, pz], [px, py - 72, pz]], 11, 5),
  'acier', cylinder([px, py - 66, pz], [px, py - 100, pz], 4), move(aim(nut(7, 7), [0, 1, 0], [0, 0, 0]), px, py - 86, pz),
  block(14, 20, 9, [px, py - 104, pz], 3)
), [[], [151, 84]]);
m.add(8, 3, paint('laiton', cylinder([px, py + 47, pz], [px, py + 58, pz], 6, 6), 'acier', cylinder([px, py + 40, pz], [px, py + 48, pz], 5), 'plastique noir', cylinder([px, py + 57, pz], [px, py + 72, pz], 8, 28, 2), cylinder([px, py + 71, pz], [px, py + 80, pz], 4.5)), [[], [155, 34]]);
m.add(17, 1, paint('acier', hexScrew(6, 20)), [[px + 16, py + 22, pz + 6], [181, 73], [0, 0, 1]], [[px + 16, py - 22, pz + 6], [181, 83], [0, 0, 1]]);
const cup = [505, 520, 135];
m.add(24, 3, paint(
  'plastique clair', cylinder(cup, [cup[0], cup[1] + 34, cup[2]], 23, 40, 3), cylinder([cup[0], cup[1] - 12, cup[2]], cup, 7),
  'plastique noir', cylinder([cup[0], cup[1] + 33, cup[2]], [cup[0], cup[1] + 47, cup[2]], 26, 12, 2), cylinder([cup[0], cup[1] + 46, cup[2]], [cup[0], cup[1] + 49, cup[2]], 18, 36, 1),
  block(10, 16, 14, [cup[0] + 26, cup[1] + 22, cup[2]], 3),
  'caoutchouc', flexible([[cup[0], cup[1] - 8, cup[2]], [cup[0] - 1, cup[1] - 32, cup[2] + 1], [cup[0] - 3, cup[1] - 60, cup[2] - 2]], 6)
), [[], [105, 64]]);
m.add(30, 2, paint('acier', panScrew(5, 16)), [[cup[0] + 31, cup[1] + 22, cup[2]], [126, 64], [1, 0, 0]]);

// ------------------------------------------------------------------ Maître-cylindre avant : le guidon est parallèle à Z
const [hx, hy, hz] = [1130, 1130, 260];
m.add(13, 4, paint(
  'laqué noir', pose(loft([[-34, 0, 0, 12, 12, 2.4], [-22, 0, 0, 15, 15, 3], [30, 0, 0, 15, 15, 3], [44, 0, 0, 11, 11, 2]]), [0, 0, 1], [0, 1, 0], [hx + 34, hy, hz]),
  side([[-20, -17], [12, -15], [18, 0], [12, 16], [-20, 17]], -10, 10, { r: 4, bevel: 1.5 }).translate(hx + 20, hy, hz),
  top([[-6, -30], [30, -36], [44, -14], [42, 32], [-6, 36], [-14, 4]], 14, 40, { r: 9, bevel: 2.5 }).translate(hx + 32, hy, hz),
  top([[2, 28], [40, 26], [50, 44], [36, 60], [6, 56]], -9, 3, { r: 8, bevel: 2, holes: [[29, 46, 4]] }).translate(hx + 34, hy, hz),
  'plastique noir', top([[-9, -33], [31, -39], [47, -15], [45, 34], [-8, 39], [-17, 4]], 40, 46, { r: 9, bevel: 1.5 }).translate(hx + 32, hy, hz),
  'verre', cylinder([hx + 24, hy + 27, hz + 16], [hx + 15, hy + 27, hz + 16], 8),
  'acier', [[4, -24], [36, 25]].map(([x, z]) => aim(panScrew(5, 8), [0, 1, 0], [hx + 32 + x, hy + 46, hz + z]))
), [[], [482, 137]]);
const lever = [[0, -8], [14, -10], [24, 6], [20, 30], [14, 60], [16, 100], [26, 140], [33, 158], [28, 166], [18, 160], [6, 132], [-2, 96], [-3, 60], [0, 34], [-12, 18], [-10, 0]];
m.add(25, 3, paint(
  'laqué noir', top(lever.map(([x, z]) => [x, z]), -7, 7, { smooth: true, bevel: 3, holes: [[5, 6, 4]] }).translate(hx + 58, hy - 3, hz + 40),
  'aluminium', cylinder([hx + 64, hy - 3, hz + 74], [hx + 82, hy - 3, hz + 66], 7, 18, 1.5), sleeve([hx + 63, hy - 11, hz + 46], [hx + 63, hy + 5, hz + 46], 3.2, 7.5)
), [[], [432, 166]]);
m.add(23, 2, paint('acier', panScrew(6, 26), cylinder([-14, 0, 0], [0, 0, 0], 4)), [[hx + 63, hy + 7, hz + 46], [482, 113], [0, 1, 0]]);
m.add(26, 2, paint('acier', nut(6, 6, 6.5)), [[hx + 63, hy - 13, hz + 46], [444, 184], [0, -1, 0]]);
m.add(28, 2, paint('plastique noir', block(26, 12, 20, [hx + 34, hy - 20, hz + 14], 3), block(12, 8, 10, [hx + 50, hy - 20, hz + 20], 2), 'laiton', [-5, 5].map((z) => block(2, 9, 5, [hx + 30, hy - 29, hz + 14 + z], 0.4)), 'acier', cylinder([hx + 56, hy - 20, hz + 20], [hx + 60, hy - 20, hz + 20], 2.2, 12)), [[], [442, 151]]);
m.add(27, 1, paint('acier', panScrew(4, 16)), [[hx + 34, hy - 26, hz + 6], [419, 184], [0, -1, 0]]);
m.add(29, 2, paint('laqué noir', side([[-20, -24], [-13, -24], [-11.4, -4], [-14, 0], [-11.4, 4], [-13, 24], [-20, 24], [-27, 12], [-27, -12]], -11, 11, { r: 4, bevel: 1.5 }).translate(hx + 13.5, hy, hz)), [[], [456, 121]]);
m.add(21, 1, m8, [[hx - 13, hy + 18, hz], [428, 78], [-1, 0, 0]], [[hx - 13, hy - 18, hz], [447, 73], [-1, 0, 0]]);

// ------------------------------------------------------------------ Durites
const pumpOut = [hx + 34, hy, hz - 44];
const pumpAxis = [0, 0, 1];
const frontBolt = (side) => [1398, 432, side * 82];
const rearBolt = [rearAt[0] - 82, rearAt[1] + 6, rearAt[2] + 26];
const pumpRear = [px, py + 34, pz - 20];
const lineUp = (point, d) => [point[0], point[1] + d, point[2]];
m.add(3, 3, brakeLine([lineUp(ports.rearIn, 0), [ax - 60, ay + 58, 45], [ax - 90, ay + 20, 100], [ax - 130, ay - 90, 108], [px + 6, py + 90, pz - 20], pumpRear], [0, 1, 0], [0, 0, 1], { rigid: true }), [[], [272, 165]]);
m.add(4, 3, brakeLine([lineUp(ports.rearOut, 0), [ax + 52, ay + 52, 34], [ax + 50, ay - 40, 62], [ax - 40, ay - 150, 84], [320, 440, 92], [120, 470, 105], rearBolt], [0, 1, 0], [1, 0, 0], { rigid: true }), [[], [236, 278]]);
m.add(10, 3, brakeLine([ports.frontIn, [ax + 90, ay + 44, -30], [ax + 230, ay + 30, -20], [ax + 400, ay + 190, 40], [hx + 60, hy - 160, 130], [hx + 74, hy - 40, 190], pumpOut], [0, 1, 0], pumpAxis), [[], [450, 228]]);
m.add(12, 3, brakeLine([ports.frontOut, [ax + 60, ay + 70, -36], [ax + 300, ay + 90, -20], [1180, 660, 40], [1330, 560, 78], frontBolt(1)], [0, 1, 0], [-1, 0.2, 0]), [[], [417, 262]]);
m.add(11, 3, brakeLine([[1391, 433, 88], [1370, 520, 84], [1380, 640, 50], [1390, 660, 0], [1380, 640, -50], [1370, 520, -80], frontBolt(-1)], [-1, 0.2, 0], [-1, 0.2, 0]), [[], [508, 283]]);

m.add(1, 2, banjoBolt(), [lineUp(ports.rearIn, 7), [334, 178], [0, 1, 0]], [lineUp(ports.frontOut, 7), [329, 211], [0, 1, 0]], [lineUp(ports.rearOut, 7), [331, 243], [0, 1, 0]], [lineUp(ports.frontIn, 7), [341, 243], [0, 1, 0]]);
m.add(22, 2, banjoBolt(), [[pumpOut[0], pumpOut[1], pumpOut[2] - 7], [545, 160], [0, 0, -1]], [[1383, 435, 83], [465, 287], [-1, 0.2, 0]], [[rearBolt[0] - 7, rearBolt[1], rearBolt[2]], [118, 302], [-1, 0, 0]]);
m.add(19, 2, paint('acier', hexScrew(10, 24, 9.5), cylinder([9, 0, 0], [15, 0, 0], 3.5, 6), 'caoutchouc', cylinder([15, 0, 0], [24, 0, 0], 5, 20, 1.5)), [[1391, 433, -82], [508, 275], [-1, 0.2, 0]]);
const seat = (point, axis, d) => point.map((value, i) => value + axis[i] * d);
const up = [0, 1, 0];
m.add(9, 3, copper,
  ...[[ports.rearIn, 334, 190, 202], [ports.frontOut, 329, 223, 235], [ports.rearOut, 331, 256, 268], [ports.frontIn, 341, 256, 268]].flatMap(([point, x, y1, y2]) => [[seat(point, up, 6), [x, y1], up], [seat(point, up, -6), [x, y2], up]]),
  [seat(pumpOut, [0, 0, -1], 6), [519, 156], [0, 0, 1]], [seat(pumpOut, [0, 0, 1], 6), [500, 151], [0, 0, 1]],
  [[1386, 434, 83], [468, 299], [-1, 0.2, 0]], [[1403, 431, 83], [480, 345], [-1, 0.2, 0]],
  [[1392, 433, -82], [513, 292], [-1, 0.2, 0]], [[1403, 431, -82], [518, 316], [-1, 0.2, 0]],
  [seat(rearBolt, [-1, 0, 0], 6), [133, 298], [1, 0, 0]], [seat(rearBolt, [1, 0, 0], 6), [163, 290], [1, 0, 0]],
  [seat(pumpRear, [0, 0, 1], 6), [257, 45], up], [seat(pumpRear, [0, 0, -1], 6), [257, 57], up]);
m.add(2, 1, paint('plastique noir', sleeve([1186, 660, 34], [1200, 654, 38], 5, 9, 28, 1), move(block(14, 16, 9, [0, 0, 0], 2), 1193, 668, 36), move(ring(-4, 4, 3, 7, 0.5, 20), 1193, 680, 36)), [[], [93, 161]]);

await m.write();
