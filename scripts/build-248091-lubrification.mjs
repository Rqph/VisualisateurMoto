// Pompe à huile et crépine, dessin 248091. Usage : node scripts/build-248091-lubrification.mjs
//
// X suit l'arbre de pompe, Y monte vers le carter. Ordre de dépose : manuel d'atelier, p. 315 à 317. Les cotes sont relevées
// sur le dessin, à l'échelle de la visserie M6 ; le nombre de dents et de maillons est estimé.
import { Path } from 'three';
import { circle, evenly, extrude, polar, ring, revolve, TAU, socketScrew } from './model-kit.mjs';
import { assembly, block, chainLoop, cylinder, gear, hexScrew, loft, move, oRing, paint, panScrew, pose, side, sleeve, top, washer } from './model-shapes.mjs';
import { Shape } from 'three';

const m = assembly({ file: 'lubrification-248091', name: 'lubrification', stages: 5, scale: 0.86, anchor: { px: [172, 224], at: [0, 0, 0] } });
const up = [0, 1, 0];
const along = [1, 0, 0];

/** Profil à lobes d'un rotor. */
const lobes = (count, mean, depth, Type = Shape) => {
  const points = evenly(count * 14).map((angle) => polar(mean + depth * Math.cos(count * angle), angle));
  return new Type(Type === Path ? points.reverse() : points);
};
const ears = [[34, 0.2], [34, 2.35], [34, 4.4]].map(([r, a]) => [r * Math.cos(a), r * Math.sin(a)]);
const boss = (x0, x1, bore = 3.2) => ears.map(([y, z]) => sleeve([x0, y, z], [x1, y, z], bore, 7.5, 24, 1));

// ------------------------------------------------------------------ Corps et conduits vers le carter
const ducts = [[-26, -13], [-26, 17]];
m.add(13, 5, paint(
  'aluminium', ring(-8, 6, 27, 32, 1, 56), ring(-44, -8, 7, 29, 2, 56), ring(-58, -43, 7, 15, 1.5, 36), boss(-12, 6),
  loft([[-58, 22, -13, 9, 11, 3], [-10, 22, -13, 9, 11, 3]]), loft([[-52, 20, 17, 9, 11, 3], [-10, 20, 17, 9, 11, 3]]),
  ducts.map(([x, z]) => sleeve([x, 20, z], [x, 43, z], 8.4, 12.5, 32, 1)),
  top([[-60, -36], [4, -36], [4, 38], [-60, 38]], 34, 40, { r: 9, holes: [...ducts.map(([x, z]) => [x, z, 8.4]), [-52, -28, 3.4], [-4, -28, 3.4], [-4, 30, 3.4], [-52, 30, 3.4]] }),
  [[-52, -28], [-4, -28], [-4, 30], [-52, 30]].map(([x, z]) => sleeve([x, 4, z], [x, 40, z], 3.4, 7, 24, 1)),
  sleeve([-30, -44, 0], [-30, -20, 0], 11, 16, 36, 1.5), block(60, 12, 5, [-34, 6, 30], 2), block(60, 12, 5, [-34, 6, -30], 2),
  'fonte', ring(-9, -7.6, 8, 26, 0.2, 48)
), []);
m.add(18, 4, paint('acier sombre', ring(0, 14, 5, 9, 1, 28), ring(0, 5, 0.01, 6, 0.4, 6)), [[-70, 22, -13], [94, 191], along]);
m.add(20, 4, paint('caoutchouc', oRing(10.4, 1.7)), [[ducts[0][0], 41.5, ducts[0][1]], [172, 188], up], [[ducts[1][0], 41.5, ducts[1][1]], [150, 180], up]);
m.add(19, 4, paint('acier', ring(-7, 7, 6.2, 8.2, 0.6, 36)), [[ducts[0][0], 46, ducts[0][1]], [175, 171], up], [[ducts[1][0], 46, ducts[1][1]], [152, 165], up]);
m.add(14, 4, paint('acier', cylinder([-8, 0, 0], [8, 0, 0], 4, 24, 1), 'acier sombre', cylinder([-9, 0, 0], [-7.9, 0, 0], 2.4, 16, 0.2)), [[-8, 46, -30], [176, 155], up], [[-56, 46, 32], [154, 148], up]);
m.add(15, 1, paint('acier', hexScrew(6, 32, 8.5)), [[-4, 4, 30], [123, 297], [0, -1, 0]], [[-4, 4, -28], [188, 311], [0, -1, 0]], [[-52, 4, 30], [154, 300], [0, -1, 0]]);
m.add(21, 1, paint('acier', hexScrew(6, 40, 8.5)), [[-52, 4, -28], [145, 278], [0, -1, 0]]);

// ------------------------------------------------------------------ Crépine
m.add(16, 2, paint('caoutchouc', revolve([[-9, 11], [-9, 17], [-5, 19], [-2, 19], [-1, 15.5], [3, 15.5], [4, 19], [8, 19], [10, 16], [10, 11]], 44)), [[-30, -50, 0], [154, 339], up]);
m.add(17, 2, paint(
  'plastique noir', sleeve([-30, -92, 0], [-30, -52, 0], 9, 11.5, 36, 1),
  pose(revolve([[-122, 9], [-122, 36], [-118, 41], [-110, 42], [-106, 40], [-98, 26], [-92, 14], [-88, 11.4], [-88, 9]], 56), up, along, [-30, 0, 0]),
  evenly(10).map((a) => move(side([[9, -96], [38, -108], [38, -104], [12, -90]], -1.2, 1.2, { r: 0.6 }).rotateY(a), -30, 0, 0)),
  move(side([[10, -84], [34, -88], [40, -82], [34, -77], [10, -76]], -4, 4, { r: 3, holes: [[33, -82.5, 2.6]] }), -30, 0, 0),
  'acier', sleeve([-30, -124, 0], [-30, -121, 0], 24, 35, 48, 0.6),
  Array.from({ length: 9 }, (_, i) => block(0.8, 1, 2 * Math.sqrt(Math.max(1, 26 ** 2 - (i * 6 - 24) ** 2)), [-30 + i * 6 - 24, -122.4, 0], 0.2)), Array.from({ length: 9 }, (_, i) => block(2 * Math.sqrt(Math.max(1, 26 ** 2 - (i * 6 - 24) ** 2)), 1, 0.8, [-30, -122.4, i * 6 - 24], 0.2))
), [[], [150, 391]]);

// ------------------------------------------------------------------ Arbre, rotors, couvercle, pignon
m.add(12, 5, paint('acier', washer(6.2, 11, 1.4)), [[-6.6, 0, 0], [215, 245], along]);
m.add(7, 4, paint('acier', cylinder([-52, 0, 0], [40, 0, 0], 6, 32, 1), block(9, 11, 5, [-55, 0, 0], 1), cylinder([39, 0, 0], [48, 0, 0], 4.4, 24, 0.6), block(10, 7, 10, [43, 0, 0], 1), 'acier sombre', cylinder([4, -6.2, 0], [4, 6.2, 0], 1.7, 14, 0.1)), [[], [263, 271]]);
m.add(8, 4, paint('acier', cylinder([-9, 0, 0], [9, 0, 0], 1.6, 16, 0.4)), [[4, 0, 0], [288, 257], [0.05, 1, 0]]);
const inner = lobes(5, 15, 3.4); inner.holes.push(circle(6.1));
m.add(11, 3, paint('acier', extrude(inner, -7, 5.6, 0.4, 12), block(12, 1, 0.5, [0, 0, 0], 0.1)), [[], [324, 296]]);
const outer = new Shape().absarc(0, 0, 26.6, 0, TAU, false); outer.holes.push(lobes(6, 18.3, 3.1, Path));
m.add(10, 3, paint('acier sombre', extrude(outer, -7, 5.6, 0.5, 40)), [[], [357, 312]]);
m.add(6, 2, paint(
  'aluminium', revolve([[6, 6.4], [6, 32], [16, 32], [20, 28], [20, 18], [22, 15], [32, 15], [33, 14], [33, 6.4]], 56), boss(6, 17), ears.map(([y, z]) => block(9, 13, 13, [11.5, y * 0.84, z * 0.84], 3)),
  [0.9, 1.6, 3.2, 5.4].map((a) => block(6, 3, 24, [20, 0, 0], 1).translate(0, 0, 18).rotateX(-a))
), [[], [397, 333]]);
m.add(9, 1, paint('acier', socketScrew(6, 30)), ...ears.map(([y, z], i) => [[17, y, z], [[501, 356], [493, 386], [504, 404]][i], along]));
m.add(5, 2, paint('acier sombre', gear(24, 28, 24.4, 35, 38.6, 5.2, { holes: 6 })), [[], [435, 354]]);
m.add(4, 1, paint('acier', washer(3.4, 11, 1.8)), [[40, 0, 0], [457, 361], along]);
m.add(3, 1, paint('acier', panScrew(5, 10)), [[41, 0, 0], [474, 368], along]);
m.add(1, 2, paint('acier sombre', chainLoop([[0, 0, 26], [112, -18, 24]], 6.35, 6)), [[37, 0, 0], [550, 375], along]);

await m.write();
