// Phare, compteur et feu arrière, dessin 248112. Usage : node scripts/build-248112-optiques.mjs
//
// Contours relevés sur le dessin ; profondeurs approchées. Le feu arrière et le compteur sont montrés près du phare, comme sur le dessin,
// et non à leur place réelle sur la moto.
import { evenly, revolve } from './model-kit.mjs';
import { assembly, block, clipNut, cylinder, flangedBush, front, grommet, hexScrew, nut, paint, panScrew, pose, side, sleeve, stack, turned } from './model-shapes.mjs';
import { blend, crease, panel } from './fairing-shapes.mjs';

const m = assembly({ file: 'headlights-instr-248112', name: 'optiques', stages: 4, scale: 1.7, depth: 0.2, yaw: -88, anchor: { px: [165, 290], at: [1500, 900, 0] } });
const ahead = [1, 0, 0];
const back = [-1, 0, 0];
const up = [0, 1, 0];
const down = [0, -1, 0];
const both = (make) => [-1, 1].map(make);
/** Un panneau tracé vu de face (points [z gauche, y]) tourné vers l'avant. */
const facing = (geometry, at) => pose(geometry, [0, 0, -1], up, at);
const flat = turned([1, 0, 0], [0, 0, 1]);

// ------------------------------------------------------------------ Phare : boîtier, glace en deux pans, réflecteurs
const narrow = (list) => list.map(([x, y]) => [x * 0.8, y]);
const half = narrow([[0, -84], [70, -80], [118, -58], [160, -14], [182, 44], [168, 74], [120, 62], [64, 36], [0, 26]]);
const whole = (list) => [...list, ...[...list].reverse().filter(([x]) => x > 0).map(([x, y]) => [-x, y])];
const sweep = (x, y) => 46 - Math.abs(x) * 0.6 - Math.max(0, y + 20) * 0.28 - Math.max(0, -40 - y) * 0.5;
const lens = narrow([[14, -58], [64, -62], [108, -44], [148, -6], [166, 42], [156, 58], [118, 46], [62, 20], [14, 10]]);
const headlight = [1500, 900, 0];
m.add(8, 4, paint(
  'plastique noir', facing(panel(whole(half), blend((x, y) => sweep(x, y), crease([[0, -84], [0, 26]], 9, 16)), { r: 8, thickness: 4, holes: both((s) => lens.map(([x, y]) => [x * s, y])) }), headlight),
  front(whole(half).map(([z, y]) => [y * 0.9, z * 0.86]), -70, -50, { r: 12, bevel: 4 }).translate(...headlight), both((s) => [side([[1404, 930], [1440, 930], [1440, 1000], [1420, 1008], [1404, 996]], s * 92 - 2, s * 92 + 2, { r: 8, holes: [[1422, 986, 4]] }), block(24, 28, 5, [1430, 846, s * 116], 6), cylinder([1440, 880, s * 56], [1404, 880, s * 56], 34, 44, 3)]),
  sleeve([1476, 806, 0], [1476, 824, 0], 7, 20, 36, 2),
  'verre', both((s) => facing(panel(lens.map(([x, y]) => [x * s, y]), (x, y) => sweep(x, y) + 3, { r: 7, thickness: 2 }), headlight)),
  'chrome', both((s) => [pose(revolve([[0, 0.01], [0, 12], [10, 26], [24, 34], [25, 34.6], [25, 30], [8, 14], [3, 0.01]], 44), [0.96, 0, s * 0.26], up, [1450, 872, s * 54]), pose(revolve([[0, 0.01], [0, 8], [8, 18], [18, 23], [19, 23.6], [19, 20], [6, 9], [3, 0.01]], 40), [0.92, 0, s * 0.38], up, [1432, 900, s * 98])])
), []);
const bulb = paint('acier', cylinder([-3, 0, 0], [0, 0, 0], 21, 44, 0.8), evenly(3).map((a) => block(3, 9, 8, [-1.5, 22, 0], 1.5).rotateX(a)), cylinder([-24, 0, 0], [-3, 0, 0], 11, 32, 1), both((s) => block(12, 8, 1, [-30, 0, s * 4], 0.3)), 'verre', revolve([[0, 0.01], [0, 6.4], [30, 6.4], [36, 4], [38, 0.01]], 28), 'laiton', cylinder([12, -3, 0], [18, -3, 0], 1.2, 8, 0.2));
m.add(11, 2, bulb, [[1440, 872, 54], [60, 124], [0.96, 0, 0.26]], [[1440, 872, -54], [98, 150], [0.96, 0, -0.26]]);

// ------------------------------------------------------------------ Compteur, vu par l'avant : ses connecteurs regardent la route
const dash = [1330, 1040, 0];
const face = [[-44, -52], [-38, -96], [0, -108], [34, -92], [46, -50], [52, 0], [46, 50], [34, 92], [0, 108], [-38, 96], [-44, 52], [-50, 0]];
m.add(1, 2, paint('plastique noir', front(face, -22, 14, { r: 14, bevel: 5 }), front(face.map(([y, z]) => [y * 1.05, z * 1.04]), -16, -8, { r: 14, bevel: 2 }), [[-14, 58], [16, 22], [-16, -44]].map(([y, z]) => [cylinder([14, y, z], [36, y, z], 9, 32, 1.5), cylinder([30, y, z], [44, y, z], 6, 28, 1.5)]), block(20, 26, 36, [20, 14, -12], 4),
  'écran', front(face.map(([y, z]) => [y * 0.82, z * 0.86]), -24.4, -22, { r: 12, bevel: 0.6 })), [dash, [461, 72]]);
m.add(5, 3, paint(
  'plastique noir', front(face.map(([y, z]) => [y * 1.14, z * 1.12]), -14, 14, { r: 16, bevel: 2, holes: [face.map(([y, z]) => [y * 1.06, z * 1.05])] }), front(face.map(([y, z]) => [y * 1.1, z * 1.08]), 12, 16, { r: 16, bevel: 1, holes: [[-14, 58, 12], [16, 22, 12], [-16, -44, 12], [[2, -34], [30, -34], [30, 10], [2, 10]]] }),
  both((s) => [side([[-10, -40], [46, -56], [54, -26], [10, 10], [-10, 8]], s * 132 - 2, s * 132 + 2, { r: 8, holes: [[38, -40, 3]] }), front([[-44, 100], [-6, 108], [2, 134], [-44, 134]].map(([y, z]) => [y, z * s]), 8, 12, { r: 5 }), block(20, 4, 24, [22, -36, s * 144], 4)])
), [[1346, 1040, 0], [422, 160]]);

// ------------------------------------------------------------------ Feu arrière
const tail = [1300, 900, -300];
const tailPlan = [[-34, -60], [-20, -78], [40, -64], [46, 0], [40, 64], [-20, 78], [-34, 60], [-42, 0]];
m.add(9, 2, paint('rouge', stack(tailPlan, [[-22, 0.72, 0.8, 8, 0], [-18, 0.86, 0.9, 4, 0], [14, 1], [18, 0.98]], { r: 12 }), 'plastique noir', stack(tailPlan, [[18, 0.99], [20, 1.02], [27, 1.02], [30, 0.94]], { r: 12 }), both((s) => block(18, 22, 20, [14, 36, s * 24], 4, 2)), block(34, 14, 44, [0, 32, 0], 4),
  'acier', both((s) => cylinder([40, 0, s * 44], [66, 0, s * 44], 5, 24, 0.8)), both((s) => cylinder([44, 0, s * 44], [48, 0, s * 44], 11, 32, 0.8))), [tail, [586, 302]]);
const stud = (s, d) => [tail[0] + d, tail[1], tail[2] + s * 44];

// ------------------------------------------------------------------ Fixations
const mounts = [[[1422, 986, 100], [0, 0, 1], [251, 201], [224, 211], [200, 221]], [[1422, 986, -100], [0, 0, -1], [368, 227], [342, 239], [317, 250]], [[1476, 800, 0], down, [150, 437], [151, 413], [151, 397]]];
const along = (at, dir, d) => at.map((v, i) => v + dir[i] * d);
m.add(10, 1, paint('acier', hexScrew(6, 25, 7)), ...mounts.map(([at, dir, px]) => [along(at, dir, 11), px, dir]));
const bush = paint('acier', flangedBush(3.4, 5, 14, 11, 1.8));
m.add(4, 1, bush, ...mounts.map(([at, dir, , px]) => [along(at, dir, 9), px, dir]), [stud(1, 66), [476, 327], ahead], [stud(-1, 66), [526, 331], ahead]);
m.add(7, 2, paint('caoutchouc', grommet(5.4, 13, 16), evenly(12).map((a) => block(4, 1.6, 2.4, [5, 13, 0], 0.4).rotateX(a))), ...mounts.map(([at, dir, , , px]) => [at, px, dir]), [stud(1, 56), [453, 333], ahead], [stud(-1, 56), [503, 337], ahead]);
m.add(12, 1, paint('acier', nut(6, 6, 8)), [stud(1, 68), [430, 339], ahead], [stud(-1, 68), [480, 343], ahead]);
m.add(2, 1, paint('acier', panScrew(5, 12)), [[1440, 950, 60], [172, 240], back], [[1350, 1092, 74], [371, 85], back], [[1350, 1096, 20], [405, 100], back], [[1384, 1000, 136], [324, 140], [0, 0, 1]], [[1350, 1080, -90], [480, 138], back], [[1384, 1000, -136], [519, 187], [0, 0, -1]], [[tail[0] + 14, 948, tail[2] + 24], [583, 232], up], [[tail[0] + 14, 948, tail[2] - 24], [615, 236], up]);
m.add(3, 1, paint('acier', panScrew(5, 16)), [[1440, 960, 96], [138, 204], back], [[1440, 940, -60], [260, 219], back], [[1440, 960, -96], [278, 217], back], [[1416, 846, -116], [282, 312], back]);
m.add(6, 2, paint('acier', clipNut(5, 16, 12)), ...[[[1446, 960, 98], [53, 247]], [[1446, 950, 62], [44, 306]], [[1446, 940, -62], [50, 326]], [[1446, 960, -98], [22, 345]], [[1436, 846, -118], [124, 390]]].map(([at, px]) => [at, px, turned([0, 1, 0], [1, 0, 0])]), ...[[[1368, 1002, 146], [376, 171]], [[1368, 1002, -146], [468, 196]], [[tail[0] + 14, 940, tail[2] + 24], [583, 257]], [[tail[0] + 14, 940, tail[2] - 24], [615, 263]]].map(([at, px]) => [at, px, flat]));

await m.write();
