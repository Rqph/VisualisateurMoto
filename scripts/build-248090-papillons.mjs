// Corps de papillon, injecteurs et ralenti, dessin 248090. Usage : node scripts/build-248090-papillons.mjs
//
// X suit l'axe des papillons, de la sonde de position vers la poulie des câbles ; les conduits sont inclinés vers l'observateur,
// comme sur le dessin. Le manuel ne donne pas de cote : tout est relevé sur le dessin, à l'échelle de la visserie M4 à M6.
import { Path, Shape } from 'three';
import { circle, coil, evenly, extrude, ring, revolve, sector, TAU } from './model-kit.mjs';
import {
  assembly, bent, block, circlip, cylinder, flexible, front, grommet, hexScrew, lipSeal, move, needleBearing, nut, oRing, paint, panScrew, pose, sleeve, springClamp,
  springWasher, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'corps-de-papillon-248090', name: 'papillons', stages: 6, scale: 0.68, depth: 0.25, anchor: { px: [434, 236], at: [0, 0, 0] } });
const along = [1, 0, 0];
const back = [-1, 0, 0];
const tilt = 0.75;
const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
/** Point donné dans le repère des conduits : w le long du conduit, d vers le bas du dessin. */
const at = (x, w, d) => [x, w * c - d * s, w * s + d * c];
const bore = [0, c, s];
const across = [0, -s, c];
/** Volume construit conduit vertical (Y), couché dans l'inclinaison commune. */
const lay = (...list) => list.flat(Infinity).map((g) => g.clone().rotateX(tilt));
const throats = [-39, 39];

// ------------------------------------------------------------------ Corps
m.add(36, 6, paint(
  'aluminium', lay(
    throats.map((x) => [sleeve([x, -34, 0], [x, 26, 0], 20, 24, 56, 1), sleeve([x, 24, 0], [x, 34, 0], 20, 27, 56, 2), sleeve([x, -40, 0], [x, -30, 0], 20, 26, 56, 1.5)]),
    cylinder([-74, 0, 0], [-60, 0, 0], 11, 36, 1.5), block(34, 22, 24, [0, 0, 0], 4, 2), sleeve([60, 0, 0], [74, 0, 0], 8, 19, 48, 1.5),
    throats.map((x) => [block(26, 24, 18, [x, -12, 27], 4, 2), cylinder([x - 8, -10, 30], [x - 8, -10, 46], 7, 24, 1.5), sleeve([x + 4, -6, -24], [x + 10, 20, -44], 7.4, 12, 32, 1.5)]),
    [[-20, 30], [58, 30]].map(([x, d]) => sleeve([x, -22, d - 8], [x, -6, d - 8], 3.3, 8, 24, 1)), block(18, 18, 14, [66, -14, -20], 4, 2)
  )
), []);
const plate = paint('laiton', extrude(Object.assign(new Shape().absarc(0, 0, 19.7, 0, TAU, false), { holes: [circle(2.4, 8, 0), circle(2.4, 8, Math.PI)] }), -0.8, 0.8, 0.2, 48));
m.add(8, 5, plate, [at(-39, 0, 0), [267, 98], bore], [at(39, 0, 0), [321, 138], bore]);
m.add(9, 4, paint('acier', panScrew(4, 9)), ...throats.flatMap((x, i) => [-8, 8].map((d, k) => [at(x + d, 3, 0), [[[289, 119], [294, 126]], [[343, 152], [348, 159]]][i][k], bore])));
m.add(7, 5, paint('acier', cylinder([-86, 0, 0], [92, 0, 0], 4.6, 28, 0.8), cylinder([91, 0, 0], [101, 0, 0], 3.4, 20, 0.6), block(10, 2.4, 7, [-90, 0, 0], 0.6), 'acier sombre', throats.flatMap((x) => [-8, 8].map((d) => cylinder([x + d, 3.9, 0], [x + d, 4.8, 0], 2, 14, 0.1)))), [[], [278, 145]]);

// ------------------------------------------------------------------ Sonde de position des papillons
m.add(28, 4, paint('acier', needleBearing(4.8, 8.4, 11, 12)), [[-70, 0, 0], [203, 96], along]);
m.add(5, 4, paint('acier', washer(4.8, 8.6, 1.2)), [[-77, 0, 0], [186, 84], along], [[79, 0, 0], [590, 365], along]);
m.add(29, 4, paint('acier', circlip(4.4, 1, 1.8)), [[-79, 0, 0], [173, 76], along]);
const diamond = (t, holes) => front([[-9, -26], [9, -26], [17, 0], [9, 26], [-9, 26], [-17, 0]], 0, t, { r: 8, holes });
m.add(30, 3, paint('acier', diamond(2.4, [[0, 0, 8], [0, 20, 2.4], [0, -20, 2.4]])), [[-84, 0, 0], [134, 126]]);
m.add(31, 3, paint('acier', panScrew(4, 12)), [[-81.4, 0, 20], [102, 121], along], [[-81.4, 0, -20], [123, 102], along]);
m.add(32, 2, paint('plastique noir', diamond(8, [[0, 20, 2.4], [0, -20, 2.4]]), cylinder([-14, 0, 0], [2, 0, 0], 16, 40, 2), block(20, 26, 24, [-8, 22, 0], 3, 2), block(14, 12, 28, [-8, 34, 0], 2), 'acier', cylinder([8, 0, 0], [9, 0, 0], 6, 28, 0.2)), [[-92, 0, 0], [90, 83]]);
m.add(33, 1, paint('acier', washer(2.3, 5, 1)), [[-93, 0, 20], [46, 98], along], [[-93, 0, -20], [69, 50], along]);
m.add(34, 1, paint('acier', panScrew(4, 10)), [[-94, 0, 20], [30, 86], back], [[-94, 0, -20], [57, 41], back]);
m.add(35, 1, paint('acier', panScrew(5, 14)), [[-96, 30, 0], [30, 56], back], [at(-96, 8, 62), [97, 279], back]);

// ------------------------------------------------------------------ Poulie des câbles
m.add(11, 4, paint('acier', coil(-9, 9, 14, 1.3, 6, 8), flexible([[-9, 14, 0], [-10, 20, -4], [-6, 24, -6]], 1.3, { sides: 8 }), flexible([[9, 14, 0], [10, 19, 6], [6, 22, 9]], 1.3, { sides: 8 })), [[86, 0, 0], [512, 306], along]);
m.add(10, 4, paint('plastique noir', ring(-2, 0, 6, 18, 0.4, 44), ring(-1, 7, 9, 13, 0.6, 40)), [[76, 0, 0], [535, 327], along]);
m.add(13, 4, paint('acier sombre', front([[-20, -20], [16, -20], [16, 14], [44, 22], [44, 34], [10, 34], [-20, 20], [-62, 8], [-62, -8]], 97, 99.4, { r: 6, holes: [[0, 0, 10], [-54, 0, 3], [36, 28, 3], [-10, 10, 3]] }), block(18, 2.4, 14, [106, 44, 28], 1.5), block(20, 14, 2.4, [107, -56, -8], 1.5)), [[], [560, 361]]);
m.add(12, 2, paint('acier', hexScrew(5, 10, 7)), [[99.6, 28, 36], [620, 338], along], [[99.6, 0, -54], [574, 393], along]);
m.add(6, 3, lipSeal(4.8, 9.6, 5), [[96, 0, 0], [576, 355], along]);
m.add(4, 3, paint('acier', washer(3.6, 9, 1.2)), [[101, 0, 0], [606, 374], along]);
const cam = new Shape();
cam.absarc(0, 0, 25, -1.2, 2.7, false).lineTo(-14, 4).lineTo(-6, -12).closePath();
cam.holes.push(circle(3.5), new Path().absarc(9, 9, 4, 0, TAU, true), new Path().absarc(13, -7, 3, 0, TAU, true));
m.add(3, 3, paint('acier', extrude(cam, 0, 2, 0.3, 32), extrude(cam, 8, 10, 0.3, 32), extrude(sector(17, 22, -1.1, 2.6), 1.8, 8.2, 0.2, 32), block(12, 9, 8, [5, 21, 9], 2), ring(0, 12, 3.5, 8, 0.6, 32)), [[102, 0, 0], [631, 388]]);
m.add(2, 1, paint('acier', springWasher(3.6, 7, 1.6)), [[115, 0, 0], [651, 407], along]);
m.add(1, 1, paint('acier', nut(7, 6)), [[116, 0, 0], [664, 414], along]);

// ------------------------------------------------------------------ Rampe, injecteurs et sonde de pression
const railAt = (x, dx = 0) => at(x + 14, 58 + dx, -72);
const injAxis = [0.2, 0.86 * c + 0.46 * s, 0.86 * s - 0.46 * c];
const injector = paint(
  'plastique noir', cylinder([-6, 0, 0], [16, 0, 0], 8, 32, 1.5), cylinder([14, 0, 0], [24, 0, 0], 10, 32, 2), block(14, 22, 11, [10, 16, 0], 2.5), 'acier', cylinder([-20, 0, 0], [-5, 0, 0], 5, 24, 0.8), cylinder([23, 0, 0], [34, 0, 0], 4.6, 24, 0.6),
  'caoutchouc', oRing(5.4, 1.5).translate(-15, 0, 0), oRing(5, 1.5).translate(30, 0, 0)
);
m.add(18, 3, injector, ...throats.map((x, i) => [at(x + 9, 26, -50), [[416, 147], [483, 180]][i], injAxis]));
m.add(25, 4, paint('caoutchouc', ring(-3, 3, 5.4, 8, 1, 32)), ...throats.map((x, i) => [at(x + 6, 8, -36), [[446, 183], [446, 194]][i], injAxis]));
m.add(26, 3, paint('acier', front([[-9, -13], [9, -13], [9, 13], [-9, 13]], -0.7, 0.7, { r: 4, bevel: 0.2, holes: [[0, 7, 1.7], [0, -4, 5]] })), [at(39, 24, -30), [449, 172], injAxis]);
m.add(27, 2, paint('acier', panScrew(3, 8)), [at(39, 27, -24), [456, 159], bore]);
m.add(19, 2, paint('acier sombre', lay(
  block(116, 15, 15, [8, 62, -72], 2), throats.map((x) => sleeve([x + 12, 38, -64], [x + 14, 56, -70], 5.4, 8.4, 28, 1)), throats.map((x) => pose(front([[-14, -7], [14, -7], [14, 7], [-14, 7]], -1.2, 1.2, { r: 6, holes: [[8, 0, 3.3]] }), [0, 0.3, 1], [0, 1, 0], [x - 12, 52, -60]))
), 'acier', lay(cylinder([-12, 68, -72], [-12, 84, -72], 5, 24, 0.6), bent([[-12, 80, -72], [-12, 96, -72], [-36, 100, -72]], 5, { inner: 3.6, bend: 10 }))), [[], [537, 122]]);
m.add(21, 1, paint('acier', panScrew(6, 18)), [railAt(-65, -2), [495, 63], bore], [railAt(13, -2), [521, 71], bore]);
m.add(20, 1, paint('plastique noir', block(16, 26, 20, [0, 0, 0], 4, 2), sleeve([0, 14, -6], [0, 14, 6], 3.4, 9, 28, 1), cylinder([0, -12, 0], [-16, -22, 0], 4.6), block(14, 12, 24, [10, -14, 0], 3), 'caoutchouc', oRing(4.4, 1.3).translate(-14, -20, 0)), [at(74, 74, -72), [597, 105]]);
m.add(51, 1, paint('acier', panScrew(6, 12)), [at(74, 86, -62), [612, 80], [0.4, 0.4, 1]]);

// ------------------------------------------------------------------ Prises de dépression, vis de ralenti
const prise = (x) => at(x, -10, 46);
m.add(37, 3, paint('acier', cylinder([-22, 0, 0], [0, 0, 0], 5, 24, 0.8), cylinder([-24, 0, 0], [-20, 0, 0], 6, 24, 0.8), cylinder([-4, 0, 0], [0.5, 0, 0], 4, 20, 0.4)), [prise(-47), [354, 294], [0, s, -c]], [prise(31), [408, 332], [0, s, -c]]);
m.add(38, 2, paint('acier', springClamp(5.4, 7)), [at(-47, -10, 64), [330, 320], across], [at(31, -10, 64), [386, 357], across], [at(-101, 0, 58), [83, 182], along], [at(-34, -28, 86), [259, 318], along]);
m.add(49, 2, paint('acier', cylinder([0, 0, 0], [4, 0, 0], 4, 24, 0.6), cylinder([-14, 0, 0], [0, 0, 0], 2.6, 18, 0.4), revolve([[-22, 0.01], [-14, 2], [-14, 0.01]], 18), coil(-12, -1, 3.4, 0.5, 6, 6)), [at(-28, 6, 34), [338, 253], across], [at(50, 6, 34), [394, 289], across]);
m.add(50, 2, paint('caoutchouc', oRing(2.8, 0.9)), [at(-28, 6, 22), [321, 247], across], [at(50, 6, 22), [377, 283], across]);
m.add(16, 3, paint('acier', cylinder([-18, 0, 0], [10, 0, 0], 5.4, 28, 0.8), ring(-6, -2, 5, 6.4, 0.4, 28)), [at(70, 10, -26), [515, 232], bore]);
m.add(17, 2, paint('caoutchouc', cylinder([-10, 0, 0], [6, 0, 0], 6.6, 28, 2)), [at(70, 26, -26), [535, 206], bore]);
m.add(24, 3, paint('acier', cylinder([-12, 0, 0], [12, 0, 0], 3.6, 22, 0.6)), [at(78, 0, -44), [601, 270], bore]);
m.add(22, 2, paint('caoutchouc', bent([at(78, 8, -44), at(78, 34, -44), at(90, 40, -44), at(92, 64, -44)], 4.6, { inner: 3.2, bend: 9 })), [[], [618, 238]]);
m.add(23, 2, paint('acier', springClamp(4.8, 6)), [at(78, 12, -44), [586, 292], bore], [at(92, 60, -44), [639, 211], bore]);

// ------------------------------------------------------------------ Régulation de ralenti
const idle = [-72, -6, 62];
const by = (x, w, d) => at(idle[0] + x, idle[1] + w, idle[2] + d);
m.add(47, 4, paint('aluminium', lay([cylinder([-2, -14, 0], [-2, 20, 0], 15, 40, 3), block(34, 5, 40, [-2, -14, 0], 8, 1.5), cylinder([-22, 8, 0], [0, 8, 0], 7.4), cylinder([0, -4, 0], [22, -4, 0], 7.4), [-1, 1].map((k) => sleeve([-2, -18, k * 25], [-2, -9, k * 25], 2.7, 6.4, 24, 1))].flat().map((g) => move(g, ...idle)))), [[], [189, 269]]);
m.add(42, 4, paint('caoutchouc', oRing(13, 1.4)), [by(-2, -18, 0), [216, 341], bore]);
m.add(43, 3, paint('plastique noir', lay([cylinder([-2, -46, 0], [-2, -20, 0], 16, 40, 3), block(34, 4, 40, [-2, -20, 0], 8, 1.4), [-1, 1].map((k) => sleeve([-2, -24, k * 25], [-2, -18, k * 25], 2.7, 6.4, 24, 1)), block(18, 16, 14, [12, -40, 0], 3)].flat().map((g) => move(g, ...idle))), 'acier', lay(move(cylinder([-2, -20, 0], [-2, -6, 0], 4, 20, 2), ...idle))), [[], [248, 380]]);
m.add(44, 2, paint('acier', springWasher(2.7, 5.4, 1.4)), [by(-2, -26, 25), [252, 416], bore], [by(-2, -26, -25), [303, 389], bore]);
m.add(14, 1, paint('acier', nut(5, 5)), [by(-2, -30, 25), [240, 407], bore], [by(-2, -30, -25), [292, 380], bore], [[92, 60, 40], [606, 313], along]);
m.add(41, 4, paint('acier', pose(front([[-14, -38], [2, -38], [12, -8], [34, 4], [34, 18], [8, 18], [-14, 4]], -1.2, 1.2, { r: 6, holes: [[-6, -30, 5], [26, 11, 5], [-4, 2, 3]] }), across, bore, by(-24, 18, -14)), pose(front([[-8, -10], [8, -10], [8, 10], [-8, 10]], -1.2, 1.2, { r: 4, holes: [[0, 2, 4]] }), bore, along, by(-16, 44, -14))), [[], [167, 233]]);
m.add(48, 3, paint('caoutchouc', grommet(4, 8.4, 9)), [by(-24, 30, -25), [204, 193], across], [by(-24, -12, -26), [134, 250], across]);
m.add(45, 3, paint('acier', ring(-5, 5, 2.7, 4, 0.4, 24)), [by(-24, 30, -30), [203, 242], across], [by(-24, -12, -31), [167, 286], across]);
m.add(15, 2, paint('acier', panScrew(5, 25)), [by(-24, 30, -18), [184, 176], across], [by(-24, -12, -19), [116, 229], across], [[108, 60, 40], [628, 303], along]);
m.add(40, 4, paint('acier', sleeve([-11, 0, 0], [11, 0, 0], 3.6, 5.6, 28, 0.6), ring(-10, -7, 5, 6.4, 0.4, 28)), [by(-28, 8, 0), [106, 207], along], [by(26, -4, 0), [237, 304], along]);
m.add(39, 3, paint('caoutchouc', bent([by(-26, 8, 0), by(-52, 8, 0), by(-52, 34, -4), by(-32, 48, -10)], 8, { inner: 5.6, bend: 17, sides: 20 })), [[], [66, 180]]);
m.add(46, 3, paint('caoutchouc', bent([by(28, -4, 0), by(58, -4, 2), by(64, -10, 40), by(52, -20, 54)], 8, { inner: 5.6, bend: 20, sides: 20 })), [[], [301, 353]]);

await m.write();
