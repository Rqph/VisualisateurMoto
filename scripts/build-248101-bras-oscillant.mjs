// Bras oscillant, amortisseur et garde-boue arrière, dessin 248101. Usage : node scripts/build-248101-bras-oscillant.mjs
//
// Origine à l'aplomb de l'axe de roue arrière. Empilage de l'axe : dessin et manuel d'atelier, p. 160 à 164. Le manuel ne
// donne que la visserie ; longueurs et sections sont relevées sur le dessin, les formes du garde-boue sont approchées.
import { extrude, polygon, ring, sector, TAU } from './model-kit.mjs';
import {
  assembly, ballBearing, bent, block, cylinder, flangedBush, flexible, front, grommet, hexScrew, lipSeal, move, needleBearing, nut, paint,
  panScrew, pose, shell, side, sleeve, spring, top, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'bras-oscillant-248101', name: 'bras-oscillant', stages: 5, scale: 1.9, yaw: -90, anchor: { px: [262, 258], at: [300, 385, 0] } });
const up = [0, 1, 0];
const right = [0, 0, 1];
const left = [0, 0, -1];
const pivot = [560, 385];
const axle = [0, 322];

// ------------------------------------------------------------------ Bras
const drop = [[-62, 296], [70, 300], [96, 318], [96, 352], [60, 362], [-62, 346]];
m.add(1, 5, paint(
  'laqué noir', sleeve([...pivot, -122], [...pivot, 122], 21, 29, 56, 1.5),
  [-1, 1].flatMap((s) => [
    bent([[pivot[0] - 10, pivot[1], s * 92], [330, 372, s * 104], [70, 330, s * 128]], 21, { bend: 60, sides: 20 }),
    side(drop, s * 128 - 6, s * 128 + 6, { r: 10, bevel: 1, holes: [[[-34, 310], [34, 312], [34, 333], [-34, 331]]] }),
    block(34, 44, 26, [84, 332, s * 128], 8, 3), sleeve([-62, 322, s * 128], [-40, 322, s * 128], 4.4, 15, 24, 1.5)
  ]),
  // Arceaux supérieurs, plus hauts du côté de l'amortisseur.
  bent([[pivot[0] - 14, pivot[1] + 10, 66], [470, 500, 72], [370, 520, 92], [130, 352, 126]], 17, { bend: 55, sides: 18 }),
  bent([[pivot[0] - 14, pivot[1] + 10, -40], [470, 482, -46], [360, 480, -84], [150, 352, -126]], 17, { bend: 55, sides: 18 }),
  cylinder([410, 508, 82], [410, 482, -66], 13, 28), cylinder([330, 372, 100], [330, 372, -100], 16, 32),
  // Chape basse de l'amortisseur et patte du guide de durite.
  [16, 60].map((z) => side([[350, 372], [420, 380], [426, 440], [404, 456], [384, 448]], z - 4, z + 4, { r: 9, holes: [[405, 436, 6.4]] })),
  side([[210, 420], [250, 440], [236, 520], [196, 560], [180, 540], [206, 500]], 108, 112, { r: 8, holes: [[200, 540, 4], [214, 508, 4], [226, 450, 4]] }),
  [[440, 504, 110], [300, 420, -130], [120, 372, -134]].map(([x, y, z]) => sleeve([x, y - 9, z], [x, y + 9, z], 3.2, 8, 20))
), []);
m.add(27, 4, paint('caoutchouc', top([[-42, -16], [42, -16], [42, 16], [-42, 16]], 0, 9, { r: 12, bevel: 2 }), [-24, 24].map((x) => cylinder([x, 8, 0], [x, 20, 0], 11, 32, 2)), 'acier sombre', top([[-46, -18], [46, -18], [46, 18], [-46, 18]], -3, 0, { r: 12 })), [[330, 391, -10], [295, 252]]);
m.add(22, 3, paint('acier', ring(-6, 6, 3.3, 5.5, 0.4, 24)), [[354, 352, -10], [303, 306], up], [[306, 352, -10], [289, 311], up]);
m.add(15, 2, paint('acier', panScrew(6, 8)), [[354, 345, -10], [308, 318], [0, -1, 0]], [[306, 345, -10], [294, 326], [0, -1, 0]], [[60, 372, 142], [297, 147], right]);

// ------------------------------------------------------------------ Axe du bras : de l'écrou, à droite, à la tête, à gauche
m.add(7, 4, paint('acier', ring(-78, 78, 9, 15, 1, 40)), [[...pivot, 0], [189, 349], right]);
const roller = paint('acier', needleBearing(15.2, 21, 20, 18));
const row = (s, list) => list.forEach(([part, bodies, z, to, stage = 4]) => m.add(part, stage, bodies, [[...pivot, s * z], to, s > 0 ? right : left]));
const bush = paint('acier', flangedBush(9, 14.6, 20, 19, 6));
for (const [s, xs] of [[1, [[138, 336], [123, 337], [109, 333], [99, 331], [87, 330]]], [-1, [[235, 355], [250, 359], [264, 360], [275, 361], [287, 364]]]]) {
  row(s, [
    [6, ballBearing(9.5, 21, 9, 10), 84, xs[0]], [5, roller, 99, xs[1]],
    [4, paint('acier', extrude(sector(18, 20.8, 0.25, TAU - 0.25), -0.8, 0.8, 0.1, 28)), 110.4, xs[2]], [3, lipSeal(14.8, 21, 6), 114.6, xs[3]], [2, bush, 119, xs[4], 3]
  ]);
}
m.add(20, 2, paint('acier', washer(9.2, 19, 2)), [[...pivot, 126.2], [74, 327], right], [[...pivot, -126.2], [302, 367], left]);
m.add(8, 2, paint('acier', cylinder([...pivot, -128], [...pivot, 146], 8.8, 36, 1), sleeve([...pivot, -132], [...pivot, -127], 1, 17, 40, 0.6), pose(extrude(polygon(6, 24), 0, 13, 0.8), left, up, [...pivot, -132])), [[], [364, 380]]);
m.add(9, 1, paint('acier', nut(17, 13, 17)), [[...pivot, 127.5], [61, 323], right]);

// ------------------------------------------------------------------ Amortisseur
const foot = [405, 436];
const head = [500, 672];
const lift = (t, off = 0) => { const l = Math.hypot(95, 236); return [foot[0] + 95 * t - (off * 236) / l, foot[1] + 236 * t + (off * 95) / l, 38]; };
const axis = [95, 236, 0];
const collar = (t0, t1, r, bevel = 1.5) => cylinder(lift(t0), lift(t1), r, 44, bevel);
m.add(23, 4, paint(
  'aluminium', collar(0.06, 0.2, 12), collar(0.16, 0.2, 31, 2), collar(0.66, 0.9, 25), collar(0.7, 0.735, 33, 2), collar(0.77, 0.8, 33, 2), [0, 1].map((t) => sleeve([...lift(t).slice(0, 2), 22], [...lift(t).slice(0, 2), 54], 7, 17, 40, 1.5)), collar(0.9, 0.97, 14),
  cylinder(lift(0.6, 52), lift(0.86, 52), 20, 40, 5), cylinder(lift(0.84, 52), lift(0.92, 52), 14, 36, 3), pose(block(26, 60, 22, [0, 0, 0], 6, 3), axis, [-236, 95, 0], lift(0.84, 26)),
  'chrome', collar(0.18, 0.6, 7), 'peinture rouge', spring(lift(0.2), lift(0.7), 27, 5, 7), 'caoutchouc', collar(0.2, 0.3, 13, 5), [0, 1].map((t) => sleeve([...lift(t).slice(0, 2), 21], [...lift(t).slice(0, 2), 55], 6.2, 9, 28, 0.5))
), [[], [112, 186]]);
m.add(24, 3, paint('acier', hexScrew(12, 75, 13)), [[...foot, 8], [340, 281], left]);
m.add(26, 3, paint('acier', hexScrew(12, 65, 13)), [[...head, 16], [151, 135], left]);
m.add(25, 2, paint('acier', nut(12, 12, 13)), [[...foot, 66], [92, 238], right], [[...head, 62], [78, 124], right]);

// ------------------------------------------------------------------ Tendeurs de chaîne et capteur
const slider = paint('aluminium', side([[-20, -16], [20, -16], [20, 16], [-20, 16]], -9, 9, { r: 3, bevel: 1.5, holes: [[0, 0, 8.8]] }), block(4, 38, 26, [-22, 0, 0], 3), 'acier sombre', block(1, 24, 1, [-24.4, 0, 0], 0.3));
m.add(17, 3, slider, [[...axle, 142], [327, 69]], [[...axle, -142], [405, 144]]);
m.add(19, 2, paint('acier', nut(8, 6)), [[-64, 322, 128], [317, 86], [-1, 0, 0]], [[-64, 322, -128], [395, 160], [-1, 0, 0]]);
m.add(18, 2, paint('acier', hexScrew(8, 45, 6.6)), [[-78, 322, 128], [308, 98], [-1, 0, 0]], [[-78, 322, -128], [386, 175], [-1, 0, 0]]);
m.add(16, 3, paint('plastique noir', cylinder([60, 352, 134], [60, 392, 134], 7), block(26, 5, 14, [68, 372, 138], 3), flexible([[60, 390, 134], [62, 412, 132], [84, 424, 126]], 3), 'acier', cylinder([60, 344, 134], [60, 353, 134], 5)), [[], [319, 151]]);

// ------------------------------------------------------------------ Patin de chaîne
const pad = (y0, y1) => top([[402, -128], [590, -124], [590, -86], [402, -92]], y0, y1, { r: 6, bevel: 1.5 });
m.add(10, 4, paint('plastique noir', pad(424, 431), pad(338, 345), front([[338, -98], [431, -98], [431, -91], [338, -91]], 578, 588, { r: 3 }), [430, 470, 510, 550].map((x) => block(3, 3, 30, [x, 432, -108], 1)), sleeve([420, 420, -82], [420, 432, -82], 3.4, 9, 24), sleeve([420, 337, -82], [420, 349, -82], 3.4, 9, 24)), [[], [388, 338]]);
m.add(11, 2, paint('acier', panScrew(6, 15)), [[420, 433, -82], [408, 301], up], [[420, 336, -82], [406, 360], [0, -1, 0]]);

// ------------------------------------------------------------------ Garde-boue et carter de chaîne
const arc = (angle, radius, z) => [radius * Math.cos((angle * Math.PI) / 180), axle[1] + radius * Math.sin((angle * Math.PI) / 180), z];
const hugger = shell([122, 104, 86, 68, 50, 34].map((a, i) => {
  const w = [38, 66, 80, 86, 88, 84][i];
  return [[-1, 322], [-0.94, 344], [-0.62, 352], [-0.5, 360], [0, 364], [0.5, 360], [0.62, 352], [0.94, 344], [1, 322]].map(([z, r]) => arc(a, r, z * w));
}), 2.6, { steps: 4 });
const guard = shell([140, 118, 96, 74, 52, 32].map((a, i) => {
  const r = [138, 150, 160, 190, 240, 286][i];
  return [[r - 22, -106], [r, -108], [r + 4, -118], [r + 2, -132], [r - 26, -136]].map(([radius, z]) => arc(a, radius, z));
}).reverse(), 2.4, { steps: 4 });
m.add(21, 3, paint(
  'plastique noir', hugger, guard, side([[70, 620], [250, 566], [262, 520], [214, 500], [150, 540], [92, 590]], -112, -108, { r: 14 }),
  side([[180, 500], [290, 520], [300, 420], [280, 412], [262, 470], [190, 470]], 84, 88, { r: 10, holes: [[288, 430, 5]] }),
  [[288, 430, 88], [214, 520, -108]].map(([x, y, z]) => sleeve([x, y, z], [x, y, z + Math.sign(z) * 8], 4, 9, 24))
), [[], [505, 246]]);
m.add(14, 1, paint('acier', panScrew(6, 14)), [[288, 430, 98], [163, 194], right], [[214, 520, -118], [572, 267], left], [[60, 452, -138], [525, 322], left]);
m.add(12, 2, paint('caoutchouc', grommet(4, 11, 14)), [[440, 505, 100], [187, 224], right], [[300, 424, -140], [365, 253], left]);
m.add(13, 1, paint('acier', panScrew(6, 25)), [[440, 505, 109], [173, 219], right], [[300, 424, -149], [383, 256], left]);

await m.write();
