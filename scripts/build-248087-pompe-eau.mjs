// Pompe à eau, dessin 248087. Usage : node scripts/build-248087-pompe-eau.mjs
//
// X suit l'arbre, de la volute vers le moteur. Empilage : manuel d'atelier, p. 347 à 349 ; il ne donne aucune cote,
// les dimensions sont relevées sur le dessin, à l'échelle de la visserie M6.
import { Shape } from 'three';
import { evenly, extrude, ring, revolve, TAU } from './model-kit.mjs';
import {
  assembly, ballBearing, bent, block, circlip, cylinder, flexible, front, hexScrew, hoseClamp, lipSeal, oRing, paint, pose, shell, sleeve, spline, springClamp, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'pompe-eau-248087', name: 'pompe-eau', stages: 5, scale: 1.25, anchor: { px: [298, 272], at: [0, 0, 0] } });
const along = [1, 0, 0];
const up = [0, 1, 0];

// Contour de la volute, en points [y, z] ; la sortie descend vers l'avant.
const volute = [[46, 0], [38, 26], [14, 42], [-14, 42], [-34, 32], [-58, 34], [-62, 14], [-48, -6], [-44, -28], [-22, -42], [8, -44], [34, -30]];
const grown = (k) => volute.map(([y, z]) => [y * k, z * k]);
const ears = [[44, 26], [2, 53], [-60, 42], [-46, -40], [12, -53], [47, -22]];
const lugs = (x0, x1) => ears.map(([y, z]) => sleeve([x0, y, z], [x1, y, z], 3.3, 7.5, 24, 1));

m.add(4, 5, paint(
  'laqué noir', front(grown(1.08), -8, 0, { smooth: true, holes: [[0, 0, 15]] }), lugs(-9, 2),
  revolve([[-1, 15], [-1, 38], [4, 36], [12, 27], [16, 20], [38, 19], [40, 17.5], [40, 15]], 56), evenly(6, 0.3).map((a) => block(14, 20, 3, [7, 28, 0], 1).rotateX(a)),
  cylinder([8, -44, -10], [8, -44, 44], 14, 40, 2), sleeve([8, -44, 40], [8, -44, 70], 11, 14.5, 40, 1), sleeve([8, -44, 62], [8, -44, 68], 13, 16.5, 40, 1.5), block(14, 26, 30, [3, -32, 6], 5, 2)
), []);
m.add(15, 3, paint('caoutchouc', ringSeal()), [[], [244, 268]]);
function ringSeal() {
  const outer = spline(grown(1.01));
  outer.holes.push(spline(grown(0.95)));
  return extrude(outer, -10, -7.6, 0.5, 6);
}
m.add(14, 2, paint(
  'aluminium', front(grown(1.08), -18, -10, { smooth: true, holes: [[0, 0, 13]] }), lugs(-19, -9),
  revolve([[-18, 13], [-18, 38], [-22, 38], [-28, 31], [-32, 20], [-46, 16.5], [-60, 16.5], [-62, 15.5], [-62, 13]], 56),
  cylinder([-14, -48, 12], [-24, -48, 12], 12, 32, 2),
  evenly(7, 0.2).map((a) => block(10, 20, 2.6, [-22, 32, 0], 0.8).rotateX(a)), cylinder([-34, 30, -16], [-34, 48, -26], 6.5)
), [[], [172, 235]]);
m.add(11, 2, paint('acier', bent([[-34, 40, -21], [-34, 66, -35], [-58, 80, -44]], 4.6, { inner: 3.2, bend: 12 }), pose(ring(-1.5, 1.5, 4, 6, 0.4, 20), [0, 0.88, -0.48], along, [-34, 50, -27])), [[], [121, 184]]);
const heads = -19;
m.add(9, 1, paint('acier', hexScrew(6, 40, 8.5)), [[heads, ...ears[0]], [144, 205], [-1, 0, 0]], [[heads, ...ears[3]], [122, 239], [-1, 0, 0]], [[heads, ...ears[5]], [142, 195], [-1, 0, 0]]);
m.add(13, 1, paint('cuivre', washer(3.3, 7.5, 1.4)), [[heads - 0.7, ...ears[2]], [142, 260], along]);
m.add(12, 1, paint('acier', hexScrew(6, 20, 8.5)), [[heads - 1.4, ...ears[2]], [128, 255], [-1, 0, 0]]);

// ------------------------------------------------------------------ Turbine et étanchéité
const vane = shell([[[-2, 9, -1.6], [-14, 9, -1.6]], [[-2, 20, 2], [-13, 20, 2]], [[-2, 30, 9], [-9, 30, 9]]], 2.2, { steps: 4 });
m.add(1, 3, paint('plastique noir', ring(-3, -0.5, 6, 30, 0.5, 56), ring(-17, -1, 4, 10, 1, 36), evenly(6).map((a) => vane.clone().rotateX(a)), 'laiton', ring(-17.6, 0, 4, 5.8, 0.3, 24)), [[-10, 0, 0], [209, 243], [1, 0, 0]]);
m.add(2, 4, paint('acier', ring(-6, 2, 8, 15, 0.8, 40), ring(1, 3, 8, 17.5, 0.4, 40), 'acier sombre', ring(-10, -6, 6.5, 11, 0.6, 36), 'caoutchouc', ring(-12, -10, 6.4, 12.5, 0.6, 36), ring(3, 7, 8, 14.6, 0.8, 36)), [[0, 0, 0], [241, 253], along]);
m.add(5, 4, paint('caoutchouc', oRing(20.5, 1.7)), [[28, 0, 0], [347, 288], along]);

// ------------------------------------------------------------------ Arbre et roulements
m.add(3, 4, lipSeal(6, 14.6, 6), [[12, 0, 0], [365, 293], along]);
m.add(6, 4, ballBearing(6, 14.8, 9, 8), [[20, 0, 0], [381, 298], along], [[68, 0, 0], [510, 340], along]);
m.add(16, 4, paint('acier', ring(-14, 14, 11, 14.6, 0.6, 40)), [[42, 0, 0], [402, 306], along]);
m.add(8, 4, paint('acier', cylinder([-28, 0, 0], [16, 0, 0], 5.8, 28, 1), cylinder([26, 0, 0], [58, 0, 0], 10.6, 36, 1), cylinder([16, 0, 0], [27, 0, 0], 7, 28, 0.6), cylinder([57, 0, 0], [84, 0, 0], 5.8, 28, 0.6), block(12, 5, 10.4, [89, 0, 0], 1), 'acier sombre', ring(74, 75.4, 5, 5.95, 0.1, 28)), [[], [458, 322]]);
m.add(7, 4, paint('acier', circlip(5.5, 1.2, 1.8)), [[74.6, 0, 0], [537, 349], along]);
m.add(17, 4, paint('acier', extrude(ringGap(14.8, 12.2), -0.7, 0.7, 0.1, 28)), [[77, 0, 0], [527, 345], along]);
function ringGap(outer, inner) {
  const shape = new Shape();
  shape.absarc(0, 0, outer, 0.35, TAU - 0.35, false).absarc(0, 0, inner, TAU - 0.35, 0.35, true).closePath();
  return shape;
}

// ------------------------------------------------------------------ Durites
m.add(18, 3, paint('caoutchouc', flexible([[14, -44, 58], [16, -44, 96], [60, -20, 128], [110, 30, 128], [160, 64, 110], [196, 56, 84], [204, 22, 74]], 18.5, { inner: 14, sides: 24 })), [[], [434, 157]]);
m.add(19, 2, paint('acier', hoseClamp(18.8, 10)), [[13, -44, 64], [321, 190], [0, 0, 1]], [[204, 28, 74], [525, 199], [0, 1, 0]]);
m.add(20, 3, paint('caoutchouc', bent([[-52, 77, -42], [-84, 94, -52], [-60, 170, -90], [10, 150, -110], [60, 160, -130], [120, 140, -140]], 6.5, { inner: 4.6, bend: 22 })), [[], [232, 66]]);
m.add(21, 2, paint('acier', springClamp(6.5, 6)), [[-62, 82, -45], [111, 139], [1, -0.5, 0.3]], [[112, 143, -139], [370, 60], along]);

await m.write();
