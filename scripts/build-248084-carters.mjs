// Demi-carters moteur, échangeur et filtre à huile, dessin 248084. Usage : node scripts/build-248084-carters.mjs
//
// Repère du moteur (voir engine-parts.mjs) ; vue tournée vers le côté droit, l'avant en haut à droite. Les deux demi-carters
// sont creux mais simplifiés : seuls leurs contours, alésages et appuis sont repris. Répartition des vis : encadré du dessin et
// manuel d'atelier, p. 328. L'emplacement exact des petites pièces (pions, bouchons, inserts) est approché.
import { Shape } from 'three';
import { circle, evenly, extrude, polygon, ring, revolve, sector } from './model-kit.mjs';
import { boreFaces, cylinderAxis, half, lowerCase, oilFilter, raise, tilted, upperCase } from './engine-parts.mjs';
import {
  assembly, block, cylinder, flexible, front, hexScrew, lipSeal, oRing, paint, panScrew, side, sleeve, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'half-crankcases-248084', name: 'carters', stages: 5, scale: 1.55, depth: 0.25, yaw: 90, anchor: { px: [408, 262], at: [-56, -48, 0] } });
const up = [0, 1, 0];
const down = [0, -1, 0];
const right = [0, 0, 1];
const left = [0, 0, -1];
const ahead = [1, 0, 0];

m.add(1, 5, paint('aluminium', lowerCase()), []);
m.add(1, 5, paint('aluminium', upperCase(), 'acier sombre', boreFaces()), [[], [176, 172]]);

// ------------------------------------------------------------------ Entre les demi-carters
const shellHalf = (s) => extrude(sector(18, 20, s ? 0.03 : Math.PI + 0.03, s ? Math.PI - 0.03 : Math.PI * 2 - 0.03), -9, 9, 0.2, 24);
m.add(27, 5, paint('bronze', shellHalf(0), shellHalf(1), 'acier sombre', block(3, 0.6, 14, [0, 19.6, 0], 0.2)), ...[-66, 0, 66].map((z, i) => [[0, 0, z], [[421, 163], [448, 173], [474, 184]][i], right]));
m.add(43, 4, paint('acier', cylinder([-6, 0, 0], [6, 0, 0], 4, 24, 1)), [[-186, 0, -40], [198, 228], up], [[70, 0, 40], [224, 218], up]);
m.add(45, 4, paint('acier', ring(-7, 7, 4.4, 6.4, 0.7, 28)), [[70, 0, -66], [375, 194], up], [[-186, 0, 66], [435, 150], up]);
m.add(44, 4, paint('laiton', cylinder([-5, 0, 0], [5, 0, 0], 3.2, 20, 0.6), cylinder([4, 0, 0], [6, 0, 0], 4.4, 6, 0.4)), [[-40, -2, -60], [392, 194], up], [[-40, -2, 20], [400, 189], up]);

// ------------------------------------------------------------------ Assemblage des demi-carters
const bolt = (d, l) => paint('acier', hexScrew(d, l, d * 1.2));
const thick = (d) => paint('acier', washer(d / 2 + 0.3, d * 1.15, 2));
m.add(34, 2, bolt(10, 100), [[70, 24, 0], [380, 92], up]);
m.add(36, 2, bolt(8, 115), [[-100, 112, 56], [405, 122], up]);
m.add(38, 2, bolt(8, 75), [[70, 24, -66], [356, 115], up], [[-186, 24, 66], [435, 113], up]);
m.add(39, 2, bolt(8, 45), [[-186, 24, -66], [386, 119], up], [[-186, 24, 0], [410, 103], up]);
m.add(26, 3, thick(10), [[70, 21.6, 0], [381, 148], up], [[-72, -108, -60], [328, 271], up], [[-26, 38, half + 4], [514, 203], right]);
m.add(37, 3, thick(8), [[70, 21.6, -66], [356, 142], up], [[-186, 21.6, 66], [435, 138], up], [[-186, 21.6, -66], [386, 142], up], [[-186, 21.6, 0], [410, 121], up], [[-100, 110, 56], [405, 156], up],
  ...[[30, -58], [-20, 50], [30, 50], [-70, 50], [-120, -40], [-120, 40]].map(([x, z], i) => [[x, -108, z], [[399, 338], [417, 351], [424, 363], [442, 366], [450, 378], [467, 361]][i], up]));
m.add(42, 2, bolt(10, 60), [[-72, -112, -60], [327, 290], down]);
m.add(41, 2, bolt(8, 85), ...[[30, -58], [-20, 50], [30, 50], [-70, 50], [-120, -40], [-120, 40]].map(([x, z], i) => [[x, -110, z], [[399, 367], [417, 343], [424, 391], [442, 432], [450, 407], [467, 383]][i], down]));
m.add(40, 2, bolt(6, 40), ...[[60, -66], [60, 0], [60, 66], [-186, -80], [-186, -24], [-186, 24], [-186, 80], [-140, 0]].map(([x, z], i) => [[x, x > 0 ? -72 : -58, z], [[342, 312], [358, 321], [386, 351], [433, 317], [454, 335], [471, 341], [488, 356], [508, 371]][i], down]));

// ------------------------------------------------------------------ Pièces du demi-carter supérieur
const alongCylinder = cylinderAxis;
m.add(14, 3, paint('acier', cylinder([-12, 0, 0], [12, 0, 0], 6.4, 28, 1.2), 'acier sombre', cylinder([11.6, 0, 0], [12.4, 0, 0], 3.6, 6, 0.1)), [[-150, 92, -40], [180, 82], up]);
m.add(18, 3, paint('acier', ring(-7, 7, 5.6, 7.6, 0.8, 32)), [[...tilted(40, 128), -82], [197, 104], alongCylinder], [[...tilted(40, 128), 82], [225, 119], alongCylinder]);
m.add(17, 3, paint('caoutchouc', raise(block(10, 58, 16, [-56, 92, 0], 3, 2)), 'acier', raise(block(2, 60, 18, [-50, 92, 0], 2))), [[], [217, 81]]);
m.add(19, 3, paint('caoutchouc', oRing(4, 1.1)), [[80, 52, 60], [256, 130], ahead]);
const oval = (rx, ry, hole = 0) => { const s = new Shape().absellipse(0, 0, rx, ry, 0, Math.PI * 2); if (hole) s.holes.push(new Shape().absellipse(0, 0, rx * hole, ry * hole, 0, Math.PI * 2)); return s; };
m.add(20, 3, paint('caoutchouc', extrude(oval(17, 28, 0.88), -1.4, 1.4, 0.4, 32)), [[96, 40, 10], [270, 151], ahead]);
m.add(21, 2, paint('laqué noir', extrude(oval(22, 34), 0, 6, 1.2, 32), extrude(oval(15, 26), 5, 18, 3, 32), [-1, 1].map((s) => sleeve([0, 0, s * 38], [7, 0, s * 38], 3.3, 8, 24, 1)), cylinder([12, 0, 0], [30, 10, 0], 7, 24, 1)), [[98, 40, 10], [293, 147], ahead]);
m.add(22, 1, bolt(6, 20), [[106, 40, -28], [306, 129], ahead], [[106, 40, 48], [325, 156], ahead]);

// Pièces du côté gauche : plaque de roulement, guide et capteur de point mort.
const z = -half;
m.add(7, 2, paint('acier sombre', side([[-26, 16], [-14, 32], [14, 32], [28, 18], [26, -14], [10, -30], [2, -46], [-10, -46], [-12, -30], [-28, -12]], -1.2, 1.2, { r: 8, holes: [[0, 0, 18], [-18, 20, 3.3], [20, 18, 3.3], [-4, -39, 3.3]] })), [[-10, 38, z - 1.4], [62, 191]]);
m.add(8, 1, paint('acier', panScrew(6, 12)), [[-28, 58, z - 2.8], [44, 168], left], [[10, 56, z - 2.8], [50, 200], left]);
m.add(10, 2, paint('acier sombre', side([[-7, -14], [7, -14], [8, 0], [18, 16], [12, 24], [2, 14], [-8, 4]], -1, 1, { r: 5, holes: [[0, -8, 3.3], [12, 17, 2.6]] }), cylinder([12, 17, -6], [12, 17, 1], 2.4, 14, 0.4)), [[-130, 74, z - 1.2], [89, 143]]);
m.add(9, 1, paint('acier', panScrew(6, 14)), [[-130, 66, z - 2.4], [70, 140], left], [[-118, 91, z - 2.4], [73, 148], left]);
m.add(11, 2, paint('acier', cylinder([-8, 0, 0], [8, 0, 0], 2.4, 18, 0.8)), [[-100, 84, z], [107, 147], left]);
const neutral = [-54, -36, z];
m.add(2, 2, paint('caoutchouc', oRing(8.4, 1.4)), [[neutral[0], neutral[1], z - 1], [303, 226], left]);
m.add(3, 2, paint('plastique noir', cylinder([-8, 0, 0], [6, 0, 0], 13, 40, 2), front([[-8, -20], [8, -20], [8, 20], [-8, 20]], 0, 4, { r: 7, holes: [[0, 16, 2.8], [0, -16, 2.8]] }), flexible([[5, 8, 0], [12, 20, 4], [10, 34, 14], [6, 40, 28]], 2.6), 'laiton', cylinder([-11, 0, 0], [-7, 0, 0], 2.4, 14, 0.4)), [neutral, [284, 212], left]);
m.add(4, 1, paint('acier', panScrew(5, 16)), [[neutral[0], neutral[1], z - 5], [266, 196], left]);
m.add(6, 3, lipSeal(6.4, 12, 6), [[-96, -34, z], [307, 260], left]);
const m14 = paint('acier', extrude(polygon(6, 19), 1, 9, 0.8), ring(0, 1.6, 0.01, 12, 0.3, 36), cylinder([-12, 0, 0], [0.4, 0, 0], 7));
m.add(13, 2, paint('cuivre', washer(7.3, 12, 1.6)), [[30, -50, z - 1], [345, 211], left], [[-40, -46, half + 1], [575, 318], right]);
m.add(12, 1, m14, [[30, -50, z - 2], [320, 197], left], [[-40, -46, half + 2], [587, 323], right], [[54, 16, z - 2], [331, 205], left]);
m.add(32, 3, paint('plastique noir', cylinder([-22, 0, 0], [-6, 0, 0], 10, 32, 2), revolve([[-6, 0.01], [-6, 12], [0, 14], [4, 9], [10, 8], [14, 11], [20, 11], [24, 6], [24, 0.01]], 36), 'acier', cylinder([-28, 0, 0], [-21, 0, 0], 6, 6, 0.6)), [[-20, -88, 40], [367, 357], up]);
m.add(33, 2, paint('acier', cylinder([-22, 0, 0], [0, 0, 0], 5, 24, 1), extrude(polygon(6, 14), 0, 6, 0.6), cylinder([6, 0, 0], [16, 0, 0], 6)), [[-150, -60, half], [526, 351], right]);

// Couvercle de reniflard, à droite.
const plate = [[-70, -4], [-20, -12], [26, -20], [66, -12], [70, 26], [40, 40], [16, 74], [-30, 62], [-62, 36]];
const holes = [[-60, 4], [-16, -4], [58, -4], [60, 20], [12, 62], [-52, 32], [28, -11], [-24, 54]];
const vented = plate.map(([x, y]) => [x * 0.9, y * 0.88 + 2]);
m.add(31, 4, paint('caoutchouc', side(plate, -0.5, 0.5, { r: 9, bevel: 0.1, holes: [vented] })), [[-118, -42, half + 0.6], [509, 291]]);
m.add(30, 3, paint('acier', side(plate, 0, 2, { r: 9, bevel: 0.4, holes: holes.map(([x, y]) => [x, y, 3.3]) })), [[-118, -42, half + 1.2], [532, 299]]);
m.add(29, 1, bolt(6, 16), ...holes.map(([x, y], i) => [[-118 + x, -42 + y, half + 3.4], [[557, 324], [548, 323], [569, 331], [591, 291], [586, 270], [548, 262], [584, 336], [563, 290]][i], right]));

// ------------------------------------------------------------------ Échangeur, filtre et clapet, à l'avant
const f = [98, -48, 22];
const from = (x, y = 0, w = 0) => [f[0] + x, f[1] + y, f[2] + w];
m.add(46, 4, paint('caoutchouc', oRing(34, 1.8)), [from(1), [529, 228], ahead]);
m.add(35, 4, paint('aluminium', extrude(Object.assign(new Shape().absarc(0, 0, 38, 0, Math.PI * 2, false), { holes: [circle(11), ...evenly(6).map((a) => circle(4, 24, a))] }), 0, 8, 1, 48), ring(-4, 0.5, 11, 16, 0.6, 40)), [from(2), [552, 216], ahead]);
m.add(28, 3, paint('aluminium', ring(0, 34, 16, 40, 2, 64), [6, 13, 20, 27].map((x) => ring(x, x + 2.4, 38, 43, 0.6, 64)), [-1, 1].map((s) => cylinder([16, 34, s * 16], [16, 62, s * 22], 8)), [-1, 1].map((s) => cylinder([16, 58, s * 21], [16, 63, s * 22.2], 9.4, 28, 0.8))), [from(11), [583, 199], ahead]);
m.add(16, 2, paint('acier', cylinder([-34, 0, 0], [0, 0, 0], 10, 32, 1), extrude(polygon(6, 27), 0, 9, 1), sleeve([9, 0, 0], [30, 0, 0], 6, 9.4, 32, 1), Array.from({ length: 6 }, (_, i) => ring(12 + i * 2.6, 13.4 + i * 2.6, 9, 10, 0.2, 28))), [from(46), [621, 189], ahead]);
m.add(15, 2, paint('caoutchouc', oRing(33, 1.8)), [from(46), [643, 176], ahead]);
const nutPlate = Object.assign(new Shape().absarc(0, 0, 36, 0, Math.PI * 2, false), { holes: [circle(10.4), ...evenly(8).map((a) => circle(4.4, 24, a))] });
m.add(5, 2, paint('acier sombre', extrude(nutPlate, 0, 9, 1.4, 48), ring(8, 13, 10.4, 17, 0.8, 40)), [from(48), [668, 166], ahead]);
m.add(24, 1, paint('acier', sleeve([-14, 0, 0], [14, 0, 0], 6, 9.4, 32, 1), Array.from({ length: 9 }, (_, i) => ring(-12 + i * 2.6, -10.6 + i * 2.6, 9, 10, 0.2, 28))), [from(68), [588, 158], ahead]);
m.add(23, 1, paint('laqué noir', oilFilter(), 'caoutchouc', ring(-6, -3, 24, 31, 0.8, 48)), [from(66), [622, 144]]);
m.add(25, 3, paint('acier', cylinder([-20, 0, 0], [0, 0, 0], 7, 28, 1), extrude(polygon(6, 17), 0, 7, 0.8), cylinder([-30, 0, 0], [-19, 0, 0], 4.4, 20, 0.8), ring(-14, -8, 6, 8, 0.4, 28)), [[70, -48, 22], [538, 193], ahead]);

await m.write();
