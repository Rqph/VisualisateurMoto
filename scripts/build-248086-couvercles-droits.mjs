// Couvercle d'embrayage et carter d'huile, dessin 248086. Usage : node scripts/build-248086-couvercles-droits.mjs
//
// Repère du moteur (voir engine-parts.mjs) ; vue tournée vers le côté droit. Contours relevés sur le dessin, galbes simplifiés.
// Ordre de dépose : manuel d'atelier, p. 305 à 309 (embrayage) et 312 (carter d'huile).
import { evenly, extrude, polygon, ring, revolve } from './model-kit.mjs';
import { clutchCover, clutchEars, clutchPlan, half, mainShaft, scaled, sump, sumpEars, sumpPlan } from './engine-parts.mjs';
import { assembly, block, cylinder, front, hexScrew, lipSeal, needleBearing, oRing, paint, side, sleeve, spring, top, washer } from './model-shapes.mjs';

const m = assembly({ file: 'rh-engine-covers-248086', name: 'couvercles-droits', stages: 4, scale: 1.25, depth: 0.2, yaw: 90, anchor: { px: [490, 262], at: [-40, 50, half + 28] } });
const right = [0, 0, 1];
const up = [0, 1, 0];
const down = [0, -1, 0];
const z = half;

// ------------------------------------------------------------------ Couvercle d'embrayage
m.add(4, 3, paint('laqué noir', clutchCover()), []);
const mid = [-40, 50];
m.add(8, 4, paint('acier sombre', side(scaled(clutchPlan, 1.05, mid), z - 0.6, z + 0.6, { r: 20, bevel: 0.1, holes: [scaled(clutchPlan, 0.95, mid)] }), clutchEars.map(([x, y]) => sleeve([x, y, z - 0.6], [x, y, z + 0.6], 3.4, 8, 20, 0.1))), [[], [286, 164]]);
const spots = [[655, 252], [622, 238], [638, 265], [651, 279], [592, 283], [586, 291], [567, 310], [574, 326], [597, 337], [582, 337], [553, 327], [555, 350], [536, 342], [540, 361], [610, 252]];
m.add(1, 1, paint('acier', hexScrew(6, 25, 8.5)), ...clutchEars.map(([x, y], i) => [[x, y, z + 24], spots[[0, 1, 14, 4, 5, 6, 10, 12, 13, 11, 9, 7, 8, 3, 2][i]], right]).filter((_, i) => i !== 1 && i !== 2));
m.add(15, 1, paint('acier', hexScrew(6, 28, 8.5)), ...[1, 2].map((i) => [[...clutchEars[i], z + 26], [[606, 252], [619, 256]][i - 1], right]));
m.add(3, 1, paint('acier sombre', front([[-6, -12], [6, -12], [6, 12], [-6, 12]], 0, 2, { r: 4, holes: [[0, 6, 3.3]] }).rotateY(-Math.PI / 2), block(40, 9, 2, [-16, -10, 1], 1), block(2, 9, 16, [-36, -10, 9], 1)), [[76, 74, z + 24], [594, 240]]);
m.add(16, 1, paint('laqué noir', cylinder([0, 0, 0], [2, 0, 0], 60, 64, 0.8), 'acier', ring(1.6, 2.6, 54, 57, 0.3, 64), ring(1.6, 2.4, 36, 37, 0.2, 64), evenly(28).map((a) => block(0.8, 3, 1.6, [2.2, 46, 0], 0.3).rotateX(a)), block(0.8, 9, 52, [2.3, 0, 0], 1.5)), [[...mainShaft, z + 53], [633, 328], right]);
m.add(2, 2, paint('verre', cylinder([-2, 0, 0], [3, 0, 0], 9, 40, 1), 'caoutchouc', revolve([[-8, 8], [-8, 12], [2, 12.6], [4, 11.6], [4, 9], [-8, 8]], 44)), [[-30, -28, z + 40], [540, 301], right]);
m.add(13, 2, paint('caoutchouc', oRing(13, 1.7)), [[69, 35, z + 53], [548, 193], [0.3, 0.55, 0.75]]);
m.add(14, 1, paint('plastique noir', cylinder([-14, 0, 0], [1, 0, 0], 11), cylinder([0, 0, 0], [6, 0, 0], 17, 12, 1.5), block(14, 24, 6, [11, 0, 0], 2.5)), [[70, 37, z + 55], [560, 177], [0.3, 0.55, 0.75]]);

// ------------------------------------------------------------------ Commande d'embrayage, dans son bossage
const d = [-0.818, 0.577, 0];
const seat = (t) => [-128 + d[0] * t, 126 + d[1] * t, z + 26];
m.add(11, 3, paint('acier', cylinder([-112, 0, 0], [52, 0, 0], 6, 32, 1), cylinder([-112, 0, 0], [-100, 0, 0], 7.4, 28, 1), front([[-9, -9], [9, -9], [8, 26], [5, 44], [-5, 44], [-8, 26]], 48, 53, { r: 5, holes: [[0, 37, 3.4]] }), 'acier sombre', block(18, 6, 14, [-88, 0, 0], 1)), [seat(20), [360, 207], d]);
m.add(12, 2, paint('acier', spring([-8, 0, 0], [8, 0, 0], 9.5, 1.4, 5), cylinder([8, 9, 0], [18, 14, 0], 1.4, 10, 0.3)), [seat(66), [392, 221], d]);
m.add(10, 2, paint('acier', washer(6.3, 12, 1.4)), [seat(57), [401, 226], d]);
m.add(6, 2, lipSeal(6, 11.5, 6), [seat(52), [409, 230], d]);
m.add(7, 2, paint('acier', needleBearing(6.2, 10.5, 12, 14)), [seat(40), [418, 233], d], [seat(4), [429, 238], d]);
m.add(9, 2, paint('laqué noir', cylinder([-10, 0, 0], [0, 0, 0], 7), ring(0, 4, 0.01, 12, 1, 32), extrude(polygon(6, 10), 4, 9, 0.6)), [[-70, 146, z + 30], [425, 218], up]);
m.add(5, 4, paint('acier', ring(-7, 7, 3.4, 5, 0.6, 28)), [[...clutchEars[2], z], [429, 203], right], [[...clutchEars[9], z], [342, 224], right], [[64, -104, -76], [135, 262], up], [[-134, -104, 46], [163, 251], up]);

// ------------------------------------------------------------------ Carter d'huile
m.add(17, 3, paint('laqué noir', sump()), [[], [152, 306]]);
const wide = (k) => sumpPlan.map(([x, y]) => [-36 + (x + 36) * k, y * k]);
m.add(19, 4, paint('acier sombre', top(wide(1.06), -104.6, -103.4, { r: 10, bevel: 0.1, holes: [wide(0.94)] }), sumpEars.map(([x, y]) => sleeve([x, -104.6, y], [x, -103.4, y], 3.4, 7.6, 20, 0.1))), [[], [135, 208]]);
const drops = [[91, 402], [115, 387], [134, 412], [152, 427], [163, 371], [175, 416], [186, 379], [207, 408], [211, 392], [229, 393], [103, 376], [140, 366]];
m.add(18, 1, paint('acier', hexScrew(6, 30, 8.5)), ...sumpEars.map(([x, y], i) => [[x, -120, y], drops[[10, 0, 1, 2, 3, 5, 7, 9, 8, 6, 4, 11][i]], down]));
m.add(21, 2, paint('acier sombre', top([[-26, -7], [26, -7], [26, 7], [-26, 7]], -1.2, 1.2, { r: 4, holes: [[-19, 0, 3.3], [19, 0, 3.3]] }), block(30, 10, 1.6, [0, -5, 6], 0.6)), [[-30, -128, 62], [113, 345]]);
m.add(22, 2, paint('acier sombre', top([[-38, -7], [38, -7], [38, 7], [-38, 7]], -1.2, 1.2, { r: 5, holes: [[-31, 0, 3.3], [31, 0, 3.3]] }), 'acier', [-31, 31].map((x) => cylinder([x, 1, 0], [x, 5, 0], 5, 6, 0.6))), [[-30, -112, -40], [203, 270]]);
m.add(23, 2, paint('cuivre', washer(7.2, 11.5, 1.6)), [[19, -150, 40], [62, 303], [1, 0, 0]]);
m.add(24, 1, paint('acier', hexScrew(14, 16, 13), 'acier sombre', cylinder([-24, 0, 0], [-16, 0, 0], 4.6, 24, 0.8)), [[20, -150, 40], [22, 279], [1, 0, 0]]);

await m.write();
