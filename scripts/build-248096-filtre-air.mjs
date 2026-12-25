// Filtre à air et absorbeur de vapeurs d'essence, dessin 248096. Usage : node scripts/build-248096-filtre-air.mjs
//
// Le manuel ne donne pas de cote : volumes et longueurs sont relevés sur le dessin, à l'échelle de la visserie M6.
// La place de l'absorbeur et de ses durites autour du boîtier est estimée.
import { ring } from './model-kit.mjs';
import {
  assembly, bent, block, cylinder, flexible, grommet, hexScrew, hoseClamp, move, paint, panScrew, pose, ribbed, side, sleeve, springClamp, stack, top
} from './model-shapes.mjs';

const m = assembly({ file: 'filtre-a-air-248096', name: 'filtre-air', stages: 4, scale: 2.05, anchor: { px: [158, 240], at: [700, 760, 0] } });
const up = [0, 1, 0];
const [cx, cy] = [700, 760];
const plan = [[-150, -30], [-140, 40], [-92, 108], [-20, 122], [70, 122], [150, 84], [158, -40], [96, -108], [40, -122], [-70, -118], [-128, -84]];
const here = (geometry) => move(geometry, cx, cy, 0);

// ------------------------------------------------------------------ Boîtier : bac, joint, couvercle
const horn = (z) => {
  const path = [[-14, -34, z], [-4, 2, z], [22, 25, z], [62, 30, z], [92, 24, z]];
  return [ribbed(path, 27, 11, 22), sleeve([90, 25, z], [102, 22, z], 24, 33, 40, 2)];
};
const outlet = (z) => [
  pose(ring(0, 30, 23, 27, 1, 44), [-0.9, -0.44, 0], [0, 0, 1], [-104, -66, z]),
  pose(ring(24, 34, 23, 34, 2, 44), [-0.9, -0.44, 0], [0, 0, 1], [-104, -66, z]),
  pose(ring(-6, 2, 23, 38, 2, 44), [-0.9, -0.44, 0], [0, 0, 1], [-104, -66, z])
];
m.add(3, 4, paint(
  'plastique noir',
  here(stack(plan, [[-102, 0.62, 0.62, 14, 0], [-96, 0.68, 0.7, 12, 0], [-52, 0.8, 0.82, 6, 0], [-16, 0.93], [-10, 1], [0, 1], [0, 0.94], [-8, 0.93], [-12, 0.92]], { r: 16 })),
  [-34, 40].map((z) => horn(z).map(here)),
  [-32, 30].map((z) => outlet(z).map(here)),
  Array.from({ length: 9 }, (_, i) => here(block(3, 5, 150, [-86 + i * 9, -9, 0], 1))), Array.from({ length: 8 }, (_, i) => here(block(80, 5, 3, [-50, -9, -66 + i * 19], 1))),
  [[-60, 100], [60, 104], [120, 52], [120, -56], [20, -100], [-90, -86]].map(([x, z]) => here(block(5, 60, 5, [x * 0.93, -40, z * 0.93], 1.5))),
  here(cylinder([64, -98, 24], [64, -124, 24], 9))
), []);
const seal = plan.map(([x, z]) => [x * 0.965, z * 0.965]);
m.add(3, 3, paint('caoutchouc', here(top(seal, 0, 4, { r: 16, holes: [seal.map(([x, z]) => [x * 0.965, z * 0.965])] }))), [[], [142, 131]]);
const fan = [[-96, -46], [-86, 40], [-40, 74], [36, 78], [52, 40], [92, 30], [96, -44], [40, -74], [-44, -72]];
m.add(17, 3, paint('papier', here(top(fan.map(([x, z]) => [x * 0.95, z * 0.95]), -2, 16, { r: 8 })), 'mousse', here(top(fan, 3, 11, { r: 8, holes: [fan.map(([x, z]) => [x * 0.93, z * 0.93])] })),
  'plastique gris', Array.from({ length: 7 }, (_, i) => here(block(2, 2, 116 - Math.abs(i - 3) * 8, [-66 + i * 22, 16.4, 0], 0.5)))), [[], [148, 163]]);
const screwSpots = [[-126, 34], [-84, 96], [0, 112], [88, 104], [140, 66], [146, -34], [88, -96], [10, -112], [-76, -104], [-124, -60]];
m.add(3, 3, paint(
  'plastique noir', here(stack(plan, [[4, 0.94], [4, 1], [16, 1], [19, 0.98], [50, 0.9, 0.9, 6, 0], [66, 0.76, 0.76, 16, 4], [70, 0.7, 0.7, 17, 4], [70, 0.01, 0.01, 17, 4]], { r: 16 })),
  here(stack([[-70, -60], [60, -60], [76, 0], [60, 66], [-50, 66]], [[64, 0.9, 0.9, 22, 4], [76, 0.8, 0.8, 24, 4], [78, 0.74, 0.74, 24, 4]], { r: 18 })),
  screwSpots.map(([x, z]) => here(sleeve([x, 2, z], [x, 21, z], 3, 8, 20))),
  here(top([[-176, 40], [-140, 20], [-118, 70], [-162, 74]], 6, 14, { r: 9, holes: [[-156, 54, 7]] })), here(top([[40, 110], [84, 110], [78, 146], [46, 146]], 6, 14, { r: 9, holes: [[62, 130, 7]] })),
  here(sleeve([96, 54, -60], [104, 72, -66], 5, 13, 28))
), [[], [150, 80]]);
m.add(3, 1, paint('acier', panScrew(5, 26)), ...screwSpots.map(([x, z], i) => [[cx + x, cy + 21, z],
  [[94, 72], [119, 97], [162, 87], [197, 68], [206, 43], [171, 34], [129, 44], [110, 72], [76, 62], [84, 48]][i], up]));
m.add(19, 2, paint('caoutchouc', grommet(3.5, 9, 12)), [[cx - 156, cy + 10, 54], [66, 54], up], [[cx + 62, cy + 10, 130], [116, 58], up]);
m.add(15, 1, paint('acier', hexScrew(6, 12, 9)), [[cx - 156, cy + 17, 54], [64, 30], up], [[cx + 62, cy + 17, 130], [115, 31], up]);
m.add(2, 2, paint('plastique noir', cylinder([0, 0, 0], [22, 0, 0], 7), block(20, 16, 22, [30, 0, 0], 3), block(14, 10, 14, [46, 0, 0], 2), 'acier', ring(-8, 0, 0.01, 5.5, 0.5, 6), cylinder([-20, 0, 0], [-8, 0, 0], 4, 20, 1.5), 'caoutchouc', ring(0, 3, 7, 9, 0.8, 24)), [[cx + 104, cy + 71, -66], [251, 41], [0.4, 0.9, -0.3]]);

// ------------------------------------------------------------------ Purge et manchons
m.add(14, 2, paint('acier', springClamp(11, 8)), [[cx + 64, cy - 128, 24], [159, 307], up], [[cx + 208, cy - 214, 110], [244, 396], [0.7, -0.5, 0.3]]);
m.add(13, 3, paint('caoutchouc', bent([[64, -122, 24], [66, -160, 26], [150, -186, 80], [214, -222, 112]].map(([x, y, z]) => [cx + x, cy + y, z]), 11, { inner: 8, bend: 34, sides: 20 })), [[], [196, 346]]);
m.add(1, 1, paint('acier', hoseClamp(35, 10)), ...[-32, 30].map((z, i) => [[cx - 122, cy - 75, z], [[184, 313], [211, 323]][i], [-0.9, -0.44, 0]]));

// ------------------------------------------------------------------ Absorbeur de vapeurs
const can = [1030, 640, 40];
const lug = (x, y, z) => [can[0] + x, can[1] + y, can[2] + z];
m.add(8, 4, paint(
  'plastique noir', cylinder(lug(-58, 0, 0), lug(58, 0, 0), 40, 56, 5), [-44, -16, 14, 42].map((x) => cylinder(lug(x - 5, 0, 0), lug(x + 5, 0, 0), 43.5, 56, 2)),
  cylinder(lug(56, 0, 0), lug(66, 0, 0), 30, 48, 3), cylinder(lug(64, 4, 0), lug(82, 4, 0), 6), cylinder(lug(-56, 14, 14), lug(-80, 14, 14), 5), cylinder(lug(-56, -14, -8), lug(-80, -14, -8), 5),
  [-26, 24].map((x) => block(26, 12, 32, lug(x, 44, 0), 3))
), [[], [490, 243]]);
m.add(11, 3, paint(
  'acier sombre', side([[-24, 52], [-24, 60], [30, 60], [30, 168], [20, 176], [12, 176], [12, 72], [-24, 66]], can[2] - 20, can[2] - 17, { r: 3, bevel: 0.4 }).translate(can[0], can[1], 0),
  block(66, 3, 34, lug(0, 53, 0), 3, 0.6), side([[6, 50], [40, 50], [36, 170], [6, 170]], can[2] - 17, can[2] - 14, { r: 5, holes: [[21, 118, 6], [21, 86, 5]] }).translate(can[0], can[1], 0),
  top([[-14, -30], [44, -30], [44, 14], [-14, 14]], 168, 171, { r: 5, holes: [[2, -4, 3.4], [30, -4, 3.4]] }).translate(can[0], can[1], can[2]),
  side([[36, 60], [74, 62], [78, 118], [60, 122], [52, 84], [36, 80]], can[2] - 17, can[2] - 14, { r: 5, holes: [[66, 106, 4]] }).translate(can[0], can[1], 0),
  side([[-40, 54], [-12, 54], [-10, 116], [-30, 120], [-40, 104]], can[2] - 30, can[2] - 27, { r: 5, holes: [[-24, 104, 4]] }).translate(can[0], can[1], 0)
), [[], [549, 180]]);
m.add(18, 1, paint('acier', hexScrew(6, 12, 8)), [lug(2, 171, -4), [526, 118], up], [lug(30, 171, -4), [542, 117], up]);
const valve = [870, 690, 60];
const near = (x, y, z) => [valve[0] + x, valve[1] + y, valve[2] + z];
m.add(10, 3, paint('plastique noir', cylinder(near(-14, 0, 0), near(24, 0, 0), 15, 36, 2), cylinder(near(-46, 0, 0), near(-14, 0, 0), 5), cylinder(near(-20, 0, 0), near(-12, 0, 0), 9), cylinder(near(24, -5, 0), near(46, -5, 0), 5),
  block(26, 14, 24, near(4, 20, 0), 3), block(18, 12, 18, near(-10, 24, 0), 2), [0, 8, 16].map((x) => cylinder(near(x - 2, 0, 0), near(x + 2, 0, 0), 17, 36, 0.8))), [[], [368, 220]]);
m.add(4, 3, paint('caoutchouc', bent([near(-34, 0, 0), near(-74, 0, 0), near(-80, -90, 10), near(-44, -112, 40)], 7, { inner: 5, bend: 22 })), [[], [308, 232]]);
m.add(9, 3, paint('caoutchouc', bent([near(34, -5, 0), near(76, -6, 0), near(66, -58, 0), [can[0] - 66, can[1] - 14, can[2] - 8]], 7, { inner: 5, bend: 24 })), [[], [402, 249]]);
const roll = [955, 760, 45];
m.add(6, 3, paint('plastique noir', cylinder([roll[0], roll[1] - 12, roll[2]], [roll[0], roll[1] + 12, roll[2]], 15, 36, 2), block(36, 6, 26, [roll[0], roll[1] + 14, roll[2]], 3), cylinder([roll[0] - 12, roll[1] + 4, roll[2]], [roll[0] - 32, roll[1] + 4, roll[2]], 4), cylinder([roll[0] - 12, roll[1] - 8, roll[2]], [roll[0] - 32, roll[1] - 8, roll[2]], 4)), [[], [468, 180]]);
m.add(5, 3, paint('caoutchouc', bent([[roll[0] - 22, roll[1] + 4, 45], [roll[0] - 74, roll[1] + 6, 45], [roll[0] - 70, roll[1] + 24, 45], [roll[0] - 34, roll[1] + 32, 45], [roll[0] - 36, roll[1] + 72, 45]], 5, { inner: 3, bend: 14 })), [[], [421, 143]]);
m.add(7, 3, paint('caoutchouc', bent([[roll[0] - 22, roll[1] - 8, 45], [roll[0] - 62, roll[1] - 12, 45], [roll[0] - 52, roll[1] - 84, 50], [can[0] - 68, can[1] + 14, can[2] + 14]], 5, { inner: 3, bend: 18 })), [[], [413, 195]]);
m.add(12, 2, paint('acier', springClamp(5, 6)), [[roll[0] - 36, roll[1] + 66, 45], [426, 120], up], [[roll[0] - 28, roll[1] + 4, 45], [429, 164], [1, 0, 0]], [[roll[0] - 28, roll[1] - 8, 45], [430, 178], [1, 0, 0]], [[can[0] - 74, can[1] + 14, can[2] + 14], [434, 225], [1, 0, 0]]);
m.add(16, 2, paint('acier', springClamp(7, 7)), [near(-38, 0, 0), [331, 216], [1, 0, 0]], [near(38, -5, 0), [397, 231], [1, 0, 0]], [[can[0] - 72, can[1] - 14, can[2] - 8], [363, 257], [1, 0, 0]], [near(-50, -108, 36), [446, 299], [1, -0.6, 0.6]]);

await m.write();
