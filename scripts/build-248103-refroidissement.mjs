// Radiateur, vase d'expansion et durites, dessin 248103. Usage : node scripts/build-248103-refroidissement.mjs
//
// Le dessin est vu de l'arrière gauche : la vue est tournée d'autant. Ordre de dépose : manuel d'atelier, p. 357 à 359.
// Aucune cote dans le manuel : dimensions relevées sur le dessin, trajet des durites autour du moteur estimé.
import { Shape } from 'three';
import { aim, circle, evenly, extrude, ring, TAU } from './model-kit.mjs';
import {
  assembly, bent, block, cylinder, flangedBush, flexible, front, grommet, hexScrew, hoseClamp, move, paint, shell, side, sleeve,
  springClamp, springWasher, stack, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'radiateur-pompe-eau-248103', name: 'refroidissement', stages: 4, scale: 2, yaw: 180, anchor: { px: [122, 140], at: [1120, 560, 0] } });
const up = [0, 1, 0];
const back = [-1, 0, 0];
const [rx, ry] = [1120, 560];
const at = (x, y, z) => [rx + x, ry + y, z];

// ------------------------------------------------------------------ Radiateur : faisceau, joues, boîtes à eau
const width = 118;
const high = 92;
const fins = Array.from({ length: 13 }, (_, i) => block(22, 3.4, width * 2, at(0, -high + 9 + i * 14.5, 0), 0.6, 0.4));
const folds = Array.from({ length: 58 }, (_, i) => block(17, high * 2 - 8, 0.7, at(0, 0, -width + 4 + i * 4.06), 0.1, 0));
const eye = (z, y) => [block(6, 26, 30, at(0, y - 14, z), 3), aim(ring(-4, 4, 10, 16, 1, 32), [0, 0, 1], at(0, y, z))];
m.add(4, 4, paint(
  'acier sombre', folds, 'aluminium', fins,
  'laqué noir', [-1, 1].map((s) => stack([[-19, -11], [19, -11], [19, 11], [-19, 11]], [[-104, 0.9], [-100, 1], [100, 1], [104, 0.9]], { r: 6 }).translate(...at(0, 0, s * (width + 9)))),
  [-1, 1].map((s) => block(34, 4, width * 2 + 4, at(0, s * (high + 2), 0), 1)),
  eye(-width + 8, high + 40), eye(width - 12, high + 34),
  [[-60, 1], [40, 1], [-50, -1], [60, -1]].map(([z, s]) => front([[0, -10], [22 * s, -8], [22 * s, 8], [0, 10]], -2, 1.4, { r: 4, holes: [[14 * s, 0, 3.4]] }).translate(...at(-14, s * high, z))),
  sleeve(at(-14, 58, width + 8), at(-52, 66, width + 2), 13, 16, 36, 1), sleeve(at(-12, -88, -width - 6), at(-34, -118, -width - 2), 13, 16, 36, 1),
  sleeve(at(0, 104, width - 40), at(0, 130, width - 40), 17, 21, 36, 1), block(26, 12, 44, at(0, 100, width - 40), 4),
  cylinder(at(-10, 118, width - 40), at(-34, 122, width - 40), 4.5, 16),
  cylinder(at(0, -100, -60), at(0, -116, -60), 5), cylinder(at(0, -100, 70), at(0, -116, 70), 5)
), []);
m.add(29, 2, paint('acier', cylinder([0, 0, 0], [7, 0, 0], 23, 40, 2), cylinder([6, 0, 0], [9, 0, 0], 13, 32, 1), cylinder([-9, 0, 0], [0.5, 0, 0], 15.5), block(6, 14, 8, [3.5, 25, 0], 2), block(6, 14, 8, [3.5, -25, 0], 2), 'caoutchouc', cylinder([-13, 0, 0], [-9, 0, 0], 13)), [at(0, 130, width - 40), [176, 62], up]);
m.add(20, 3, paint('caoutchouc', grommet(6, 17, 20), evenly(10).map((a) => block(4, 5, 3, [7, 15.5, 0], 0.8).rotateX(a)), evenly(10).map((a) => block(4, 5, 3, [-7, 15.5, 0], 0.8).rotateX(a))), [at(0, high + 40, -width + 8), [64, 80], [0, 0, 1]], [at(0, high + 34, width - 12), [210, 63], [0, 0, 1]]);
m.add(2, 2, paint('acier', flangedBush(3.6, 6, 18, 16, 1.6)), [at(0, high + 40, -width - 3), [43, 82], [0, 0, -1]]);
m.add(1, 1, paint('acier', hexScrew(6, 25, 9)), [at(0, high + 40, -width - 5), [20, 84], [0, 0, -1]]);
m.add(16, 3, paint('caoutchouc', flangedBush(4.6, 8, 12, 12, 2.5)), [at(0, -104, -60), [93, 219], [0, -1, 0]], [at(0, -104, 70), [178, 207], [0, -1, 0]]);

// ------------------------------------------------------------------ Ventilateur, derrière le faisceau
const fanX = -48;
const disc = new Shape().absarc(0, 0, 82, 0, TAU, false); disc.holes.push(circle(76));
const blade = shell([[[0, 22, -10], [-6, 24, 6]], [[2, 48, -14], [-9, 50, 12]], [[2, 73, -12], [-8, 72, 18]]], 1.6, { steps: 4 });
m.add(3, 3, paint(
  'plastique noir', move(extrude(disc, -20, 10, 1, 56), ...at(fanX, 0, 0)), evenly(7).map((a) => move(blade.clone().rotateX(a), ...at(fanX - 2, 0, 0))), cylinder(at(fanX - 14, 0, 0), at(fanX + 8, 0, 0), 25, 40, 3),
  'acier sombre', cylinder(at(fanX - 36, 0, 0), at(fanX - 14, 0, 0), 30, 48, 4), cylinder(at(fanX - 42, 0, 0), at(fanX - 35, 0, 0), 15, 36, 2),
  [0.75, 2.4, 3.9, 5.5].map((a) => move(front([[20, -13], [60, -9], [98, -14], [110, -7], [110, 7], [98, 14], [60, 9], [20, 13]], -26, -22, { r: 5, holes: [[102, 0, 3.4]] }).rotateX(a), ...at(fanX, 0, 0)))
), [[], [234, 190]]);
const tabs = [0.75, 2.4, 3.9, 5.5].map((a) => [102 * Math.cos(a), 102 * Math.sin(a)]);
const spots = { 21: [[260, 154], [261, 180], [222, 240], [262, 239]], 22: [[267, 157], [268, 182], [229, 244], [266, 241]], 7: [[275, 161], [277, 184], [236, 248], [273, 243]] };
m.add(22, 2, paint('acier', washer(3.3, 7.5, 1.4)), ...tabs.map(([y, z], i) => [at(fanX - 27, y, z), spots[22][i], back]));
m.add(21, 2, paint('acier', springWasher(3.2, 6, 1.6)), ...tabs.map(([y, z], i) => [at(fanX - 28.6, y, z), spots[21][i], back]));
m.add(7, 1, paint('acier', hexScrew(6, 12, 7)), ...tabs.map(([y, z], i) => [at(fanX - 29.6, y, z), spots[7][i], back]));

// ------------------------------------------------------------------ Vase d'expansion
const tank = [1010, 610, 150];
const by = (x, y, z) => [tank[0] + x, tank[1] + y, tank[2] + z];
m.add(13, 3, paint(
  'plastique clair', stack([[-26, -38], [26, -38], [26, 40], [-26, 40]], [[-46, 0.86, 0.8, 0, 8], [-42, 0.95, 0.86, 0, 6], [-6, 1, 0.9, 0, 4], [18, 1, 1], [28, 0.94, 0.94], [34, 0.5, 0.5]], { r: 13 }).translate(...tank),
  sleeve(by(0, 30, 0), by(0, 46, 0), 11, 14, 32, 1), [-6, 6].map((y) => block(4, 1.6, 60, by(-26, y - 8, 2), 0.5)),
  [[-8, 44], [12, 44]].map(([y, z]) => front([[-9, -6], [9, -6], [9, 12], [-9, 12]], -3, 3, { r: 5, holes: [[0, 4, 3.4]] }).translate(...by(0, y, z)))
), [[], [285, 128]]);
m.add(11, 2, paint('plastique noir', cylinder([0, 0, 0], [12, 0, 0], 18, 40, 2), evenly(12).map((a) => block(10, 3, 3, [6, 17.5, 0], 0.8).rotateX(a)), cylinder([11, 0, 0], [17, 0, 0], 6)), [by(0, 46, 0), [287, 92], up]);
m.add(18, 2, paint('caoutchouc', grommet(4.4, 9, 9)), [by(0, 64, 0), [279, 77], up]);
m.add(17, 2, paint('plastique noir', sleeve(by(0, 20, 0), by(0, 82, 0), 2.4, 4.4, 20), cylinder(by(0, 82, 0), by(0, 90, 0), 6.5), cylinder(by(4, 86, 0), by(-22, 86, 0), 4)), [[], [289, 55]]);
m.add(14, 1, paint('acier', hexScrew(6, 12, 8)), [by(-4, -8, 48), [312, 122], back], [by(-4, 12, 48), [318, 128], back]);
const soft = (part, stage, to, radius, points, bend = radius * 3) => m.add(part, stage, paint('caoutchouc', bent(points, radius, { inner: radius * 0.72, bend, sides: 18 })), [[], to]);
soft(9, 3, [352, 82], 5, [at(-26, 122, width - 40), at(-70, 122, width - 36), at(-74, 150, width + 6), at(-120, 164, 142), by(-60, 100, 0), by(-18, 86, 0)], 18);
soft(19, 3, [400, 245], 5, [by(0, -50, 8), by(-30, -62, 8), by(-60, -80, 4), by(-66, -190, 0), by(-110, -240, -6), by(-112, -300, -6)], 26);
m.add(12, 3, paint('caoutchouc', bent([by(30, -66, 20), by(54, -76, 20), by(40, -150, 22), by(66, -190, 24), by(62, -240, 24)], 5, { inner: 3.4, bend: 16 }), flexible([by(46, -140, 22), by(20, -146, 20), by(-8, -148, 14)], 5, { inner: 3.4 })), [[], [398, 363]]);
m.add(10, 2, paint('acier', springClamp(5, 6)), [by(33, -67, 20), [368, 324], [1, -0.4, 0]], [by(62, -234, 24), [379, 424], up]);

// ------------------------------------------------------------------ Grandes durites du radiateur
const low = at(-34, -118, -width - 2);
soft(5, 3, [163, 360], 18.5, [at(-28, -108, -width - 3), at(-70, -164, -width), at(-96, -290, -width + 4), at(-190, -330, -width - 6)], 70);
m.add(8, 2, paint('acier', hoseClamp(18.5, 10)), [low, [131, 272], [-0.6, -0.8, 0]], [at(-182, -326, -width - 5), [221, 421], [-0.92, -0.38, 0]]);
soft(6, 3, [201, 328], 17, [at(-42, 64, width + 3), at(-104, 74, width), at(-140, 40, width - 30), at(-176, 34, width - 62)], 44);
m.add(15, 2, paint('acier', springClamp(17, 9)), [at(-50, 65, width + 2), [186, 292], [-1, 0.15, 0]], [at(-166, 35, width - 54), [232, 352], [-1, -0.1, -0.8]]);

// ------------------------------------------------------------------ Circuit de l'échangeur eau-huile
const ex = [800, 360, 90];
const near = (x, y, z) => [ex[0] + x, ex[1] + y, ex[2] + z];
m.add(25, 3, paint('acier sombre', bent([near(-60, 126, 50), near(-60, 96, 50), near(56, 146, 20), near(66, 40, 10), near(20, -22, 10)], 10, { inner: 8.4, bend: 28, sides: 18 }), side([[-5, 0], [8, 0], [8, 22], [-5, 22]], 0, 2, { r: 4, holes: [[1, 15, 3.3]] }).translate(...near(-14, 122, 40))), [[], [540, 187]]);
soft(24, 3, [567, 122], 12, [near(-60, 122, 50), near(-62, 176, 50)]);
soft(27, 3, [626, 138], 12, [near(-112, 224, 46), near(-134, 200, 50), near(-128, 150, 52), near(-150, 112, 54)], 24);
soft(28, 3, [547, 243], 12, [near(24, -18, 10), near(0, -40, 12), near(-34, -46, 16)], 24);
m.add(26, 3, paint('acier', cylinder([-12, 0, 0], [12, 0, 0], 8.4, 28, 2), ring(-1.5, 1.5, 8, 10, 0.4, 28)), [near(-66, 184, 50), [600, 92], [-0.3, 1, 0]]);
m.add(23, 2, paint('acier', hoseClamp(12, 8)), [near(-61, 170, 50), [559, 100], up], [near(-60, 128, 50), [571, 140], up], [near(-114, 220, 46), [614, 102], [0.6, 0.6, 0]], [near(-146, 118, 54), [614, 170], [0.4, 0.7, 0]], [near(20, -22, 10), [530, 235], [0.8, 0.6, 0]], [near(-28, -45, 15), [566, 235], [1, 0.1, 0]]);

await m.write();
