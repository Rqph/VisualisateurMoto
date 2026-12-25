// Boîte de vitesses et sélection, dessin 248089. Usage : node scripts/build-248089-boite.mjs
//
// X suit les arbres, du pignon de sortie de boîte (gauche de la moto) vers l'embrayage (droite) ; Y monte, Z va vers l'arrière.
// Le manuel ne donne pas les dentures : l'ordre des pignons vient du dessin, les nombres de dents et l'entraxe sont estimés.
// Il donne 14 dents au pignon de sortie (p. 26) et 5,85 mm d'épaisseur aux fourchettes (p. 325).
import { Path, Shape } from 'three';
import { circle, coil, evenly, extrude, polygon, ring, revolve, sector, TAU, toothed } from './model-kit.mjs';
import {
  assembly, ballBearing, block, cylinder, drum, flexible, front, gear, hexScrew, lipSeal, move, oRing, paint, panScrew, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'gear-box-248089', name: 'boite', stages: 6, scale: 0.95, depth: 0.2, anchor: { px: [330, 215], at: [10, 0, 34] } });
const along = [1, 0, 0];
const inZ = 0;
const outZ = 66;
const span = 66;

/** Cannelures : couronne crantée fine. */
const splined = (x0, x1, r, count = 22) => extrude(toothed(count, [[0.05, r - 1.3], [0.2, r], [0.6, r], [0.75, r - 1.3]]), x0, x1, 0.3, 6);
/** Rondelle ou jonc cannelé à l'intérieur. */
const splineWasher = (outer, bore) => {
  const shape = new Shape().absarc(0, 0, outer, 0, TAU, false);
  shape.holes.push(toothed(12, [[0.05, bore], [0.45, bore], [0.5, bore - 1.4], [0.95, bore - 1.4]], Path));
  return paint('acier', extrude(shape, -0.8, 0.8, 0.15, 24));
};
const snap = (r) => paint('acier', extrude(sector(r - 1.8, r, 0.16, TAU - 0.16), -0.7, 0.7, 0.1, 28));

// Six couples de pignons, de gauche à droite : [x, dents primaire, dents secondaire].
const pairs = [[-66, 18, 34], [-40, 28, 24], [-14, 22, 30], [6, 24, 28], [32, 27, 25], [60, 14, 38]];
const radius = (own, other) => (span * own) / (own + other);
/** Pignon ; `dogs` porte les crabots, `groove` la gorge de fourchette. */
function cog(own, other, { width = 14, bore = 13, dogs = [], groove = 0, windows = 0 } = {}) {
  const r = radius(own, other);
  const parts = [gear(own, r + 2.3, r - 2.6, -width / 2, width / 2, bore, r > 30 ? { web: width * 0.6, holes: windows } : {})];
  for (const s of dogs) parts.push(...evenly(4).map((a) => move(extrude(sector(bore + 3, Math.min(r - 4, bore + 11), -0.24, 0.24), 0, 5, 0.4, 6), s > 0 ? width / 2 - 0.4 : -width / 2 - 4.6, 0, 0).rotateX(a)));
  if (groove) parts.push(move(revolve([[0, bore], [0, bore + 9], [3, bore + 9], [3, bore + 4.5], [9.2, bore + 4.5], [9.2, bore + 9], [12, bore + 9], [12, bore]], 48), groove > 0 ? width / 2 - 0.3 : -width / 2 - 11.7, 0, 0));
  return parts;
}
const steel = (...items) => paint('acier', ...items);
const bush = (length, bore = 11.6, outer = 13.4) => paint('acier', ring(-length / 2, length / 2, bore, outer, 0.5, 40), evenly(6).map((a) => cylinder([0, outer - 0.6, 0], [0, outer + 0.1, 0], 1.4, 10, 0.05).rotateX(a)));

// ------------------------------------------------------------------ Arbre primaire
const p = pairs.map(([x, a, b]) => ({ x, a, b }));
const prim = (part, stage, bodies, x, to) => m.add(part, stage, bodies, [[x, 0, inZ], to, along]);
prim(34, 5, steel(splined(-88, 47, 11.8), cylinder([-99, 0, 0], [-87, 0, 0], 8.6, 32, 1), cog(p[5].a, p[5].b, { bore: 6 }).map((g) => move(g, p[5].x, 0, 0)), cylinder([46, 0, 0], [54, 0, 0], 14.6, 40, 1), cylinder([67, 0, 0], [84, 0, 0], 12.4, 36, 0.6), splined(84, 118, 11.6), cylinder([117, 0, 0], [134, 0, 0], 8.8, 32, 1)), 0, [473, 202]);
prim(35, 4, ballBearing(8.6, 22, 12, 8), -93, [204, 74]);
prim(44, 4, steel(washer(12, 17, 1.4)), -76, [223, 83]);
prim(34, 4, steel(cog(p[0].a, p[0].b)), p[0].x, [236, 89]);
prim(41, 4, splineWasher(17, 12.6), -57, [254, 97]);
prim(40, 4, splineWasher(19, 12.6), -53.4, [266, 102]);
prim(34, 4, steel(cog(p[1].a, p[1].b, { bore: 13.8, dogs: [1], windows: 6 })), p[1].x, [284, 110]);
prim(34, 4, bush(14), p[1].x, [303, 121]);
prim(39, 4, splineWasher(18, 12.6), -31.6, [320, 128]);
prim(36, 4, snap(15), -29.8, [332, 134]);
prim(34, 4, steel(cog(p[2].a, p[2].b, { width: 11, dogs: [-1] }), cog(p[3].a, p[3].b, { width: 11, dogs: [1] }).map((g) => move(g, p[3].x - p[2].x, 0, 0)), revolve([[5, 13], [5, 18], [15, 18], [15, 13]], 40)), p[2].x, [351, 141]);
prim(36, 4, snap(15), 17.6, [370, 151]);
prim(39, 4, splineWasher(18, 12.6), 19.4, [379, 156]);
prim(34, 4, steel(cog(p[4].a, p[4].b, { bore: 13.8, dogs: [-1], windows: 6 })), p[4].x, [398, 164]);
prim(34, 4, bush(14), p[4].x, [417, 175]);
prim(32, 5, ballBearing(12.4, 27, 14, 9), 75, [534, 229]);
prim(33, 5, snap(29.4), 80, [532, 243]);

// ------------------------------------------------------------------ Arbre secondaire
const sec = (part, stage, bodies, x, to) => m.add(part, stage, bodies, [[x, 0, outZ], to, along]);
sec(45, 3, steel(splined(-76, 66, 12.2), cylinder([-92, 0, 0], [-75, 0, 0], 12.4, 36, 0.6), splined(-134, -92, 11, 13), cylinder([-146, 0, 0], [-133, 0, 0], 9.2, 28, 1), cylinder([65, 0, 0], [84, 0, 0], 8.6, 32, 1)), 0, [224, 172]);
sec(32, 3, ballBearing(12.4, 27, 14, 9), -83, [174, 145]);
sec(33, 3, snap(29.4), -78, [171, 166]);
sec(31, 2, paint('caoutchouc', oRing(12.8, 1.4)), -92, [153, 135]);
sec(30, 2, steel(ring(-9, 9, 12, 16.4, 0.7, 44), splined(-9, -7, 15)), -101, [140, 128]);
sec(29, 2, lipSeal(16.4, 27, 8), -99, [118, 118]);
const sprocket = toothed(14, [[0.02, 30], [0.2, 31.5], [0.36, 37], [0.5, 39], [0.64, 37], [0.8, 31.5], [0.98, 30]]);
sprocket.holes.push(toothed(13, [[0.05, 11.2], [0.45, 11.2], [0.5, 9.8], [0.95, 9.8]], Path));
sec(28, 2, paint('acier sombre', extrude(sprocket, -3.6, 3.6, 1.1, 14), ring(-6, 6, 11.6, 19, 0.8, 40), evenly(7).map((a) => cylinder([-3.9, 24, 0], [3.9, 24, 0], 2.6, 16, 0.2).rotateX(a))), -120, [92, 104]);
sec(27, 1, paint('acier', extrude(Object.assign(polygon(12, 34), { holes: [circle(9.6)] }), -0.8, 0.8, 0.2), block(1.4, 8, 10, [0, 18, 0], 1)), -128, [69, 93]);
sec(26, 1, paint('acier', extrude(Object.assign(polygon(6, 28), { holes: [circle(9.3)] }), -5, 5, 0.8), ring(-8, -5, 9.3, 12, 0.5, 36)), -134.5, [53, 86]);
sec(45, 3, bush(14), p[0].x, [267, 191]);
sec(45, 3, steel(cog(p[0].b, p[0].a, { bore: 13.8, dogs: [1], windows: 6 })), p[0].x, [289, 200]);
sec(37, 3, splineWasher(18, 12.6), -57, [310, 210]);
sec(38, 3, snap(15), -55, [321, 215]);
sec(45, 3, steel(cog(p[1].b, p[1].a, { dogs: [-1], groove: 1 })), p[1].x, [339, 222]);
sec(38, 3, snap(15), -23.6, [358, 230]);
sec(37, 3, splineWasher(18, 12.6), -21.8, [369, 235]);
sec(45, 3, bush(11), p[2].x, [382, 243]);
sec(45, 3, steel(cog(p[2].b, p[2].a, { bore: 13.8, width: 11, windows: 6 })), p[2].x, [400, 251]);
sec(42, 3, splineWasher(20, 12.6), -5, [419, 261]);
sec(43, 3, splineWasher(18, 12.6), -2.6, [433, 267]);
sec(45, 3, bush(11), p[3].x, [446, 275]);
sec(45, 3, steel(cog(p[3].b, p[3].a, { bore: 13.8, width: 11, windows: 6 })), p[3].x, [466, 284]);
sec(37, 3, splineWasher(18, 12.6), 13.6, [487, 291]);
sec(38, 3, snap(15), 15.4, [500, 297]);
sec(45, 3, steel(cog(p[4].b, p[4].a, { groove: -1, dogs: [1] })), p[4].x, [519, 307]);
sec(46, 3, steel(washer(12.4, 18, 1.4)), 48.4, [541, 316]);
sec(45, 3, steel(cog(p[5].b, p[5].a, { width: 16, bore: 13.8, windows: 6 })), p[5].x, [561, 325]);
sec(47, 3, steel(washer(9, 17, 1.6)), 70, [587, 339]);
sec(35, 3, ballBearing(8.6, 22, 12, 8), 77, [604, 347]);

// ------------------------------------------------------------------ Fourchettes et barillet
const railY = -44;
const railZ = 40;
const drumAt = [-54, 6];
/** Fourchette : douille sur l'axe, deux bras vers la gorge du pignon, doigt vers le barillet. */
function fork(targetY, targetZ, grip) {
  const dy = targetY - railY;
  const dz = targetZ - railZ;
  const heading = Math.atan2(dz, dy);
  const reach = Math.hypot(dy, dz);
  const arc = (r, from, to) => Array.from({ length: 13 }, (_, i) => { const a = Math.PI + from + ((to - from) * i) / 12; return [reach + r * Math.cos(a), r * Math.sin(a)]; });
  const plate = front([...arc(grip + 9, -0.9, 0.9), ...arc(grip, 1.35, -1.35)], -2.9, 2.9, { r: 2, bevel: 0.8 });
  const finger = Math.atan2(drumAt[1] - railZ, drumAt[0] - railY);
  return paint('acier', plate.rotateX(heading), ring(-11, 11, 6.2, 11, 1, 36), block(6, reach - grip - 10, 14, [0, (reach - grip + 8) / 2, 0], 2).rotateX(heading), cylinder([0, 8, 0], [0, 17, 0], 4, 20, 0.8).rotateX(finger));
}
m.add(22, 3, paint('acier', cylinder([-52, 0, 0], [56, 0, 0], 6, 32, 1)), [[0, railY, railZ], [290, 280]]);
m.add(21, 3, paint('acier', coil(-10, 10, 3, 0.7, 9, 6)), [[-62, railY, railZ], [243, 256], along], [[66, railY, railZ], [336, 293], along]);
const slots = [-27.6, -4, 19];
m.add(25, 3, fork(0, outZ, 18), [[slots[0], railY, railZ], [150, 206]]);
m.add(24, 3, fork(0, inZ, 18.6), [[slots[1], railY, railZ], [187, 217]]);
m.add(23, 3, fork(0, outZ, 18), [[slots[2], railY, railZ], [217, 239]]);
const wave = (a, k) => 5.5 * Math.tanh(3 * Math.sin(a * 2 + k));
m.add(9, 4, paint(
  'acier', drum(-46, 40, (x, a) => (slots.some((s, k) => Math.abs(x - s - wave(a, k * 1.9)) < 4.2) ? 16 : [-14, 9].some((s) => Math.abs(x - s) < 1.5) ? 18.4 : 21), { steps: 86, sides: 72, crease: 30 }),
  cylinder([39, 0, 0], [56, 0, 0], 12.6, 36, 0.8), cylinder([-58, 0, 0], [-45, 0, 0], 9, 32, 1)
), [[0, ...drumAt], [207, 320]]);
m.add(8, 4, paint('acier', coil(-7, 7, 2, 0.5, 8, 6)), [[-58, drumAt[0] + 5, drumAt[1]], [168, 297], along]);
m.add(7, 4, paint('acier', cylinder([-5, 0, 0], [5, 0, 0], 2, 16, 1)), [[-66, drumAt[0] + 5, drumAt[1]], [146, 288], along]);
m.add(10, 4, paint('acier', cylinder([-5, 0, 0], [5, 0, 0], 1.8, 14, 0.5)), [[56, drumAt[0] + 8, drumAt[1]], [262, 320], along]);
m.add(11, 3, ballBearing(12.6, 26, 10, 10), [[48, ...drumAt], [262, 352], along]);
m.add(12, 2, paint('acier', front([[-8, -34], [6, -36], [10, -14], [24, 4], [28, 24], [16, 28], [12, 10], [-4, -8]], -1.2, 1.2, { r: 5, holes: [[0, -28, 3.3], [21, 20, 3.3]] })), [[55, drumAt[0] + 10, drumAt[1] - 18], [267, 346]]);
m.add(13, 1, paint('acier', panScrew(6, 14)), [[57, drumAt[0] + 10, drumAt[1] - 46], [284, 342], along], [[57, drumAt[0] + 31, drumAt[1] + 2], [272, 355], along]);
const star = toothed(6, [[0, 12], [0.12, 12.6], [0.3, 17], [0.5, 18.6], [0.7, 17], [0.88, 12.6]]);
star.holes.push(circle(3.3));
m.add(14, 2, paint('acier', extrude(star, -4, 4, 0.8, 6), evenly(6, 0.52).map((a) => cylinder([3, 11, 0], [10, 11, 0], 2.2, 16, 0.6).rotateX(a))), [[62, ...drumAt], [290, 365]]);
m.add(15, 1, paint('acier', washer(3.4, 9, 1.6)), [[67, ...drumAt], [306, 370], along]);
m.add(16, 1, paint('acier', hexScrew(6, 15, 7)), [[68, ...drumAt], [321, 377], along]);
// Verrouillage : bras à galet, ressort et vis.
const lock = [64, drumAt[0] - 24, drumAt[1] + 34];
m.add(18, 2, paint('acier', front([[-9, -7], [6, -8], [16, -22], [28, -24], [28, -14], [20, -8], [8, 9], [-8, 8]], -1.5, 1.5, { r: 5, holes: [[0, 0, 4.4]] }), cylinder([-3.6, 23, -19], [3.6, 23, -19], 6.5, 28, 0.6)), [lock, [407, 366]]);
m.add(19, 2, paint('acier', washer(4.4, 8, 1.4)), [[lock[0] - 3, lock[1], lock[2]], [397, 359], along]);
m.add(20, 2, paint('acier', coil(-5, 5, 7, 1.1, 5, 7), flexible([[5, 7, 0], [6, 12, 6], [6, 20, 8]], 1.1, { sides: 7 }), flexible([[-5, 7, 0], [-5, 4, -10], [-5, -4, -16]], 1.1, { sides: 7 })), [[lock[0] - 9, lock[1], lock[2]], [386, 352]]);
m.add(17, 1, paint('acier', hexScrew(6, 18, 7.5), cylinder([-8, 0, 0], [0.2, 0, 0], 4.2, 24, 0.3)), [[lock[0] + 2, lock[1], lock[2]], [424, 372], along]);

// ------------------------------------------------------------------ Axe de sélection
const shaftAt = [-96, 34];
const sel = (part, stage, bodies, x, to) => m.add(part, stage, bodies, [[x, ...shaftAt], to, along]);
sel(1, 4, paint('acier', cylinder([-124, 0, 0], [86, 0, 0], 6.5, 32, 1), splined(-124, -108, 6.9, 18), ring(66, 70, 6, 12, 0.5, 32),
  front([[-10, -12], [8, -14], [30, -10], [48, -20], [58, -14], [54, 2], [36, 10], [10, 14], [-10, 10]], 62, 66, { r: 6, holes: [[[20, -4], [36, -6], [36, 3], [20, 5]]] }), cylinder([56, 16, 0], [66, 16, 0], 3.4, 20, 0.5)), 0, [234, 406]);
sel(2, 4, paint('acier', coil(-5, 5, 9.5, 1.5, 4, 8), [-1, 1].map((s) => flexible([[s * 5, 9, 0], [s * 4, 14, s * 4], [s * 2, 28, s * 5]], 1.5, { sides: 8 }))), 54, [169, 380]);
sel(3, 4, paint('acier', ring(-7, 7, 6.7, 9, 0.6, 36)), 38, [149, 373]);
sel(4, 4, paint('acier', ring(-11, 9, 6.7, 9.4, 0.6, 36), ring(8, 10, 6.7, 12.5, 0.4, 36)), 18, [129, 365]);
sel(5, 3, snap(8.6), -96, [109, 357]);
sel(6, 3, paint('acier', washer(6.8, 11.5, 1.2)), -94, [98, 351]);

await m.write();
