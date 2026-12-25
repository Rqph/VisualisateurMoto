// Arbres à cames, chaîne de distribution, cache et bobines, dessin 248080. Usage : node scripts/build-248080-distribution.mjs
//
// Repère du moteur : X vers la droite de la moto, Y vers le haut, Z vers l'arrière ; l'admission est à l'arrière.
// Du manuel d'atelier : hauteurs de came de 32,2 et 31,9 mm (p. 23), ordre de dépose (p. 259 à 267). Le reste est relevé sur
// le dessin ; le nombre de dents, le calage des cames et la longueur de la chaîne sont approchés.
import { Shape, Vector2 } from 'three';
import { circle, evenly, extrude, polar, revolve, ring, TAU } from './model-kit.mjs';
import {
  assembly, block, chainLoop, cylinder, flexible, gear, grommet, hexScrew, move, oRing, paint, panScrew, shell, sleeve, springWasher, stack, top
} from './model-shapes.mjs';

const m = assembly({ file: 'camshaft-timing-248080', name: 'distribution', stages: 5, scale: 1.5, anchor: { px: [145, 246], at: [10, 58, 0] } });
const up = [0, 1, 0];
const along = [1, 0, 0];
const intake = 36;
const exhaust = -36;
const cylinders = [-39, 39];
const chainX = -100;

// ------------------------------------------------------------------ Arbres à cames
/** Came de rayon de base 13,5 mm : `height` est la hauteur totale mesurée au palmer. */
function lobe(x, height, phase) {
  const lift = height - 27;
  const points = evenly(72).map((a) => {
    const t = Math.abs(((a + Math.PI) % TAU) - Math.PI);
    return polar(13.5 + (t < 1.1 ? lift * Math.cos((t / 1.1) * (Math.PI / 2)) ** 1.7 : 0), a + phase);
  });
  return extrude(new Shape(points), x - 6, x + 6, 0.4, 4);
}
const camshaft = (height, phase) => paint(
  'acier', cylinder([-92, 0, 0], [82, 0, 0], 9.5, 36, 1), [-66, 0, 66].map((x) => ring(x - 9, x + 9, 9, 12, 0.6, 40)), cylinder([-94, 0, 0], [-88, 0, 0], 21, 48, 1),
  cylinders.flatMap((x, i) => [-15, 15].map((d) => lobe(x + d, height, phase + i * Math.PI))),
  'acier sombre', cylinders.map((x) => ring(x - 6, x + 6, 9, 10.8, 0.3, 32)), cylinder([81, 0, 0], [82.4, 0, 0], 5, 24, 0.2)
);
m.add(11, 5, camshaft(32.2, 0.7), [[0, 0, intake], [421, 173]]);
m.add(16, 5, camshaft(31.9, -0.9), [[0, 0, exhaust], [453, 168]]);
m.add(12, 5, paint('acier', cylinder([-3, 0, 0], [3, 0, 0], 1.5, 14, 0.3)), [[-95, 15, intake], [384, 163], along], [[-95, 15, exhaust], [413, 149], along]);
const wheel = () => {
  const plate = gear(34, 35, 31.4, -3, 3, 15, { holes: 0 });
  return paint('acier sombre', plate, 'acier', evenly(2).map((a) => cylinder([3, 0, 0], [3.6, 0, 0], 2, 12, 0.1).translate(0, 25 * Math.cos(a), 25 * Math.sin(a))), ring(-3.4, 3.4, 13, 18, 0.5, 48));
};
m.add(13, 4, wheel(), [[chainX, 0, intake], [350, 153]]);
m.add(15, 4, wheel(), [[chainX, 0, exhaust], [380, 144]]);
m.add(14, 3, paint('acier', hexScrew(7, 14, 8.5)), ...[[intake, 8], [intake, -8], [exhaust, 8], [exhaust, -8]].map(([z, d], i) => [[chainX - 4, d, z], [[322, 135], [327, 154], [333, 126], [344, 131]][i], [-1, 0, 0]]));

// ------------------------------------------------------------------ Chaîne, patins, tendeur
const crank = [-262, 0];
m.add(20, 5, paint('acier sombre', chainLoop([[0, intake, 33.4], [0, exhaust, 33.4], [...crank, 17]], 6.35, 7)), [[chainX, 0, 0], [575, 215]]);
m.add(22, 4, paint('plastique noir', block(13, 6, 60, [chainX, 41, 0], 2), block(16, 3, 66, [chainX, 45, 0], 1), 'acier', [-24, 24].map((z) => cylinder([chainX, 46, z], [chainX, 48.5, z], 4, 18, 0.5))), [[], [530, 45]]);
const blade = (points, w, t) => shell(points.map(([y, z]) => [[-w / 2, y, z], [w / 2, y, z]]), t, { steps: 6 });
const taut = [[-240, 26], [-180, 42], [-120, 56], [-60, 65], [-14, 71]];
m.add(19, 4, paint('plastique noir', blade(taut, 13, 5), 'acier', blade(taut.map(([y, z]) => [y, z + 5.4]), 10, 1.4), sleeve([-7, -244, 28], [7, -244, 28], 3.4, 8, 28)), [[chainX, 0, 0], [383, 303], along]);
const guide = [[-240, -24], [-160, -40], [-80, -55], [-2, -70]];
m.add(21, 5, paint('plastique noir', blade(guide, 14, -6), 'acier sombre', blade(guide.map(([y, z]) => [y, z - 6.4]), 11, -2), cylinder([-9, 2, -74], [9, 2, -74], 5, 24)), [[chainX, 0, 0], [410, 316]]);
const tens = [-118, 66];
m.add(23, 3, paint('caoutchouc', extrude(flangeShape(), -0.8, 0.8, 0.1, 20)), [[chainX, tens[0], tens[1] + 12], [355, 326], [0, 0, 1]]);
m.add(18, 3, paint('aluminium', extrude(flangeShape(), 0, 7, 0.8, 24), revolve([[6, 0.01], [6, 15], [20, 14], [38, 9], [50, 6], [52, 0.01]], 40), 'acier', cylinder([-34, 0, 0], [1, 0, 0], 8.5, 32, 1), Array.from({ length: 9 }, (_, i) => ring(-32 + i * 3, -30.6 + i * 3, 8, 9.6, 0.3, 28)), cylinder([-38, 0, 0], [-33, 0, 0], 6)), [[chainX, tens[0], tens[1] + 13], [316, 343], [0, 0, 1]]);
function flangeShape() {
  const shape = new Shape().setFromPoints(new Shape().moveTo(-28, 0).splineThru([[-20, 9], [0, 16], [20, 9], [28, 0], [20, -9], [0, -16], [-20, -9], [-28, 0]].map(([a, b]) => new Vector2(a, b))).getPoints(8));
  shape.holes.push(circle(3.3, 22, 0), circle(3.3, 22, Math.PI), circle(9.4));
  return shape;
}
m.add(17, 2, paint('acier', hexScrew(6, 25, 8.5)), [[chainX, tens[0] + 22, tens[1] + 20.5], [291, 338], [0, 0, 1]], [[chainX, tens[0] - 22, tens[1] + 20.5], [323, 361], [0, 0, 1]]);

// ------------------------------------------------------------------ Cache d'arbres à cames
const plan = [[-116, -52], [-84, -66], [88, -66], [100, -50], [100, 50], [88, 66], [-84, 66], [-116, 52]];
const grown = (k, w = k) => plan.map(([x, z]) => [x * k, z * w]);
m.add(10, 4, paint('caoutchouc', top(grown(0.985), 27, 31, { r: 12, bevel: 0.6, holes: [grown(0.95, 0.92)] }), cylinders.map((x) => sleeve([x, 27, 0], [x, 31, 0], 15, 18.5, 40)), [-1, 1].flatMap((s) => cylinders.map((x) => block(3, 3, 44, [x + 1, 29, s * 38], 0.8)))), [[], [145, 285]]);
const wells = cylinders.map((x) => sleeve([x, 56, 0], [x, 74, 0], 16.5, 21, 44, 1.5));
const mounts = [[-86, -44], [-86, 44], [76, -44], [76, 44]];
m.add(9, 3, paint(
  'laqué noir', stack(plan, [[31, 0.95], [31, 1], [38, 1], [40, 0.97], [56, 0.94, 0.9], [64, 0.86, 0.78], [66, 0.8, 0.72]], { r: 14 }), wells,
  mounts.map(([x, z]) => cylinder([x, 40, z], [x, 66, z], 12, 32, 2)), Array.from({ length: 6 }, (_, i) => [-1, 1].map((s) => block(4, 16, 5, [-62 + i * 27, 47, s * 60], 1.5))), block(150, 5, 14, [2, 67, 0], 3),
  cylinder([0, 64, 0], [0, 76, 0], 6), 'acier', [0, 1, 2, 3].map((i) => cylinder([100, 45, -30 + i * 16], [108, 45, -30 + i * 16], 2, 12, 0.3))
), []);
m.add(5, 2, paint('caoutchouc', grommet(3.4, 10, 12), 'acier', ring(-6.6, 7, 3.3, 4.4, 0.2, 20)), ...mounts.map(([x, z], i) => [[x, 71, z], [[80, 198], [141, 194], [154, 213], [181, 208]][i], up]));
m.add(4, 1, paint('acier', panScrew(6, 25), ring(-1.4, 0, 3, 9.5, 0.3, 28)), ...mounts.map(([x, z], i) => [[x, 79, z], [[80, 185], [141, 182], [154, 201], [181, 195]][i], up]));
m.add(3, 2, paint('caoutchouc', oRing(17, 1.7)), ...cylinders.map((x, i) => [[x, 74, 0], [[139, 222], [165, 227]][i], up]));
m.add(2, 2, paint('caoutchouc', revolve([[-9, 13], [-9, 16.4], [0, 16.4], [1, 20], [5, 20.6], [6, 18], [8, 18], [9, 20.6], [13, 20], [13, 13]], 48)), ...cylinders.map((x, i) => [[x, 76, 0], [[139, 209], [165, 215]][i], up]));

// ------------------------------------------------------------------ Bougies et bobines crayon
m.add(24, 2, paint(
  'plastique clair', cylinder([6, 0, 0], [34, 0, 0], 5.2, 32, 1), 'acier', cylinder([-6, 0, 0], [0, 0, 0], 9.4, 6, 0.8), cylinder([0, 0, 0], [7, 0, 0], 8, 36, 1), cylinder([34, 0, 0], [44, 0, 0], 3, 16, 0.6),
  revolve([[-26, 0.01], [-26, 4.2], ...Array.from({ length: 12 }, (_, i) => [[-25.5 + i * 1.5, 4.4], [-24.8 + i * 1.5, 5]]).flat(), [-6, 5], [-6, 0.01]], 28), ring(-7.4, -6, 5, 8, 0.4, 32),
  cylinder([-28, 0, 0], [-26, 0, 0], 1.2, 12, 0.2), flexible([[-26, 4, 0], [-29.5, 3.6, 0], [-30.4, 1.6, 0], [-30.4, -0.8, 0]], 0.9, { sides: 8, step: 1 })
), ...cylinders.map((x, i) => [[x, -28, 0], [[140, 143], [165, 148]][i], up]));
const plug = () => paint(
  'plastique noir', revolve([[-6, 0.01], [-6, 9], [20, 10], [48, 11.4], [82, 12], [86, 14], [98, 15], [104, 13], [106, 0.01]], 40), ring(78, 84, 11, 16.5, 1.2, 40), block(12, 22, 22, [99, 0, 18], 3),
  flexible([[102, 0, 26], [110, 6, 40], [112, 22, 56], [108, 40, 66]], 4), block(17, 26, 15, [106, 50, 70], 3), block(19, 6, 17, [106, 42, 68], 2)
);
m.add(1, 2, plug(), [[cylinders[0], 14, 0], [159, 80], [0, 1, 0]], [[cylinders[1], 14, 0], [184, 85], [0, 1, 0]]);
m.add(8, 1, paint('acier sombre', top([[-52, -10], [-30, -16], [-24, -6], [0, -9], [24, -6], [30, -16], [52, -10], [52, 8], [26, 14], [0, 10], [-26, 14], [-52, 8]], 121, 123.4, { r: 5, holes: [[0, 0, 3.4]] }), block(12, 9, 2, [-50, 118, -9], 0.8), block(12, 9, 2, [50, 118, -9], 0.8), sleeve([0, 76, 0], [0, 121, 0], 3.4, 5.5, 20)), [[], [160, 45]]);
m.add(7, 1, paint('acier', springWasher(3.3, 6.2, 1.6)), [[0, 124.4, 0], [153, 25], up]);
m.add(6, 1, paint('acier', panScrew(6, 20)), [[0, 125.4, 0], [153, 14], up]);

await m.write();
