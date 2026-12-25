// Réservoir, pompe et jauge à essence, dessin 248097. Usage : node scripts/build-248097-reservoir.mjs
//
// Volume du réservoir approché : ses courbes viennent de la seule vue du dessin. L'emplacement exact de la pompe et de la jauge, sous le
// réservoir, est estimé.
import { evenly, extrude, ring, sector, TAU } from './model-kit.mjs';
import { assembly, bent, block, cylinder, flexible, front, grommet, hexScrew, loft, paint, panScrew, pose, side, sleeve, springClamp, stack, top, washer } from './model-shapes.mjs';

const m = assembly({ file: 'reservoir-carburant-radiateur-248097', name: 'reservoir', stages: 4, scale: 2.35, depth: 0.2, yaw: -72, anchor: { px: [262, 175], at: [880, 880, 0] } });
const right = [0, 0, 1];
const left = [0, 0, -1];
const up = [0, 1, 0];
const down = [0, -1, 0];
const both = (make) => [-1, 1].map(make);

// ------------------------------------------------------------------ Réservoir
const cap = [900, 1010, 0];
m.add(5, 4, paint(
  'peinture rouge', stack([[212, -84, 40], [170, -172, 60], [20, -188, 90], [-130, -112, 60], [-262, -74, 24], [-262, 74, 24], [-130, 112, 60], [20, 188, 90], [170, 172, 60], [212, 84, 40]], [
    [788, 0.94], [796, 1], [846, 1.01], [872, 1], [902, 0.965, 0.95], [944, 0.86, 0.78], [972, 0.75, 0.62], [992, 0.62, 0.5], [1004, 0.5, 0.44], [1006, 0.4, 0.34]
  ], { segments: 10, crease: 24 }).translate(890, 0, 0),
  // Arêtes qui descendent du bouchon vers l'avant et vers les genoux.
  both((s) => pose(loft([[0, 0, 0, 4, 16, 2.4], [60, 4, 0, 10, 26, 2.6], [150, 0, 0, 3, 18, 2.4]], { around: 28 }), [0.8, -0.52, s * 0.3], [0.5, 0.85, s * 0.1], [946, 986, s * 62])),
  'laqué noir', top([[-74, -64], [66, -58], [92, 0], [66, 58], [-74, 64], [-92, 0]], 998, 1012, { r: 30, bevel: 5 }).translate(904, 0, 0),
  'acier', pose(ring(-4, 12, 40, 52, 2, 56), up, right, cap), pose(ring(0, 8, 0.01, 40, 1, 48), up, right, [900, 1004, 0]), evenly(5).map((a) => cylinder([900 + 46 * Math.cos(a), 1020, 46 * Math.sin(a)], [900 + 46 * Math.cos(a), 1024, 46 * Math.sin(a)], 3.4, 16, 0.4)),
  'laqué noir', both((s) => [side([[1040, 812], [1078, 812], [1078, 846], [1040, 846]], s * 146 - 4, s * 146 + 10, { r: 6, holes: [[1060, 828, 6]] }), block(40, 5, 18, [1060, 846, s * 156], 3)]),
  block(60, 6, 92, [622, 868, 0], 6), both((s) => sleeve([612, 862, s * 28], [612, 876, s * 28], 6, 12, 28, 1))
), []);
m.add(2, 2, paint('plastique noir', pose(extrude(sector(48, 74, 0, TAU - 0.001), 0, 10, 3, 48), up, right, [900, 1014, 0]), pose(ring(8, 16, 48, 60, 2, 56), up, right, [900, 1014, 0]), [0.5, 2.3, 3.8, 5.6].map((a) => pose(front([[-14, -10], [14, -10], [10, 22], [-10, 22]], 0, 4, { r: 6, holes: [[0, 12, 3.4]] }), up, [-Math.sin(a), 0, Math.cos(a)], [900 + 70 * Math.cos(a), 1014, 70 * Math.sin(a)]))), [[], [228, 86]]);
m.add(1, 1, paint('acier', panScrew(6, 14)), [[962, 1020, 42], [191, 76], up], [[838, 1020, -42], [236, 41], up]);
const badge = paint('laqué noir', cylinder([0, 0, 0], [2, 0, 0], 27, 56, 0.6), 'acier', ring(1.7, 2.6, 23, 25, 0.2, 56), block(1, 9, 34, [2.4, 0, 0], 1.5), evenly(18).map((a) => block(0.8, 3, 2, [2.2, 19.5, 0], 0.4).rotateX(a)));
m.add(4, 1, badge, [[940, 900, 186], [72, 125], right], [[940, 900, -186], [441, 184], left]);

// ------------------------------------------------------------------ Fixations arrière et avant
m.add(6, 1, paint('acier', hexScrew(6, 35, 7.5)), [[612, 904, 28], [336, 82], up], [[612, 904, -28], [352, 84], up]);
m.add(7, 2, paint('acier sombre', top([[-15, -46], [15, -46], [15, 46], [-15, 46]], 0, 3, { r: 9, holes: [[0, -28, 3.6], [0, 28, 3.6]] }), side([[-15, 0], [15, 0], [8, -22], [-8, -22]], -46, -43, { r: 4 }), side([[-15, 0], [15, 0], [8, -22], [-8, -22]], 43, 46, { r: 4 })), [[612, 900, 0], [353, 112]]);
m.add(9, 3, paint('caoutchouc', grommet(5.4, 13, 17)), [[612, 889, 28], [348, 132], up], [[612, 889, -28], [366, 134], up]);
m.add(10, 3, paint('acier', sleeve([-13, 0, 0], [13, 0, 0], 3.3, 5.2, 28, 0.6)), [[612, 886, 28], [354, 151], up], [[612, 886, -28], [369, 153], up]);
m.add(11, 3, paint('caoutchouc', block(74, 20, 52, [0, 0, 0], 5, 3), Array.from({ length: 5 }, (_, i) => block(5, 5, 44, [-24 + i * 12, 11, 0], 1.5))), [[668, 800, 0], [377, 215]]);
const rail = (x, y) => [1130 + x, 806 + y, 0];
m.add(20, 3, paint('acier sombre', side([[-52, 12], [-10, 16], [34, 4], [52, -14], [48, -18], [30, 0], [-10, 12], [-52, 8]], -52, 52, { r: 3, bevel: 1.2 }), both((s) => block(34, 4, 26, [-60, 10, s * 40], 8, 1)), both((s) => block(26, 5, 22, [44, -16, s * 38], 7, 1))), [rail(0, 0), [178, 266]]);
m.add(19, 1, paint('acier', panScrew(6, 8), cylinder([2, 0, 0], [12, 0, 0], 3.4, 20, 0.6)), [rail(-62, 14).map((v, i) => (i === 2 ? 40 : v)), [157, 233], up], [rail(-62, 14).map((v, i) => (i === 2 ? -40 : v)), [170, 237], up]);
for (const [s, dx, dy] of [[1, 0, 0], [-1, 16.5, 3.5]]) {
  const spot = (y) => [1174, 790 + y, s * 38];
  m.add(21, 2, paint('acier', sleeve([-13, 0, 0], [13, 0, 0], 3.3, 5.6, 28, 0.6)), [spot(-14), [180 + dx, 286 + dy], up]);
  m.add(22, 2, paint('caoutchouc', grommet(5.8, 14, 20)), [spot(-14), [180 + dx, 300 + dy], up]);
  m.add(23, 1, paint('acier', washer(3.4, 11, 1.6)), [spot(-29), [180 + dx, 312 + dy], down]);
  m.add(24, 1, paint('acier', hexScrew(6, 25, 7)), [spot(-30), [180 + dx, 324 + dy], down]);
}

// ------------------------------------------------------------------ Mise à l'air, jauge et pompe
m.add(3, 2, paint('acier', springClamp(5, 7)), [[960, 776, 70], [243, 248], up]);
m.add(8, 3, paint('caoutchouc', flexible([[960, 786, 70], [962, 740, 72], [930, 700, 84], [880, 690, 92], [820, 640, 100], [800, 520, 104], [790, 380, 104]], 5, { inner: 3 })), [[], [274, 292]]);
const plate = (y0, y1, holes) => top([[-32, -24], [32, -24], [32, 24], [-32, 24]], y0, y1, { r: 6, holes });
const four = [[-26, -18, 2.8], [26, -18, 2.8], [26, 18, 2.8], [-26, 18, 2.8]];
m.add(18, 3, paint('caoutchouc', plate(-1.2, 1.2, [...four, [[-19, -12], [19, -12], [19, 12], [-19, 12]]])), [[790, 781, 52], [349, 253]]);
m.add(17, 2, paint('acier sombre', plate(-6, 0, four), 'acier', cylinder([0, 0, 0], [16, 142, 0], 6, 28, 0.8), 'plastique noir', cylinder([14, 122, 0], [20, 176, 0], 15, 36, 5), cylinder([4, -22, 0], [0, -6, 0], 9, 28, 1)), [[790, 779, 52], [325, 277]]);
m.add(16, 1, paint('acier', panScrew(5, 16)), ...four.map(([x, z], i) => [[790 + x, 772, 52 + z], [[334, 336], [345, 328], [357, 327], [360, 338]][i], down]));
const pump = [900, 780, -56];
m.add(12, 3, paint('plastique noir', cylinder([0, 0, 0], [0, 86, 0], 25, 48, 2), block(34, 60, 24, [14, 52, 14], 5), cylinder([-8, 80, 0], [-8, 104, 0], 10, 32, 1.5), 'acier sombre', pose(extrude(sector(26, 52, 0, TAU - 0.001), -4, 4, 1.5, 48), up, right, [0, 0, 0]), cylinder([0, -8, 0], [0, 4, 0], 30, 48, 2), evenly(8).map((a) => cylinder([46 * Math.cos(a), 3, 46 * Math.sin(a)], [46 * Math.cos(a), 5, 46 * Math.sin(a)], 5, 20, 0.4)), 'plastique clair', cylinder([0, -14, 0], [-34, -20, 0], 5, 20, 0.6), block(20, 14, 16, [16, -12, 14], 3)), [pump, [490, 246]]);
m.add(13, 1, paint('acier', hexScrew(5, 20, 6)), ...evenly(5, 0.3).map((a, i) => [[pump[0] + 46 * Math.cos(a), 775, pump[2] + 46 * Math.sin(a)], [[494, 288], [507, 295], [520, 299], [533, 292], [541, 281]][i], down]));
const line = 736;
m.add(25, 3, paint('caoutchouc', bent([[866, 760, -56], [840, 752, -56], [832, line, -40], [790, line, -40]], 6, { inner: 4, bend: 14 }), 'plastique clair', sleeve([876, 761, -56], [856, 758, -56], 4.6, 9, 28, 1)), [[], [463, 317]]);
m.add(15, 3, paint('aluminium', cylinder([786, line, -40], [724, line, -40], 21, 44, 3), cylinder([800, line, -40], [712, line, -40], 5, 24, 0.8), cylinder([790, line, -40], [784, line, -40], 12, 32, 1)), [[], [408, 297]]);
m.add(26, 2, paint('caoutchouc', sleeve([740, line, -40], [768, line, -40], 21.4, 26, 44, 2), block(26, 14, 20, [754, line + 28, -40], 4)), [[], [431, 303]]);
m.add(14, 3, paint('caoutchouc', bent([[706, line, -40], [670, line, -40], [664, line + 22, -10], [664, line + 60, 20], [690, line + 60, 20]], 6, { inner: 4, bend: 16 }), 'plastique clair', sleeve([716, line, -40], [694, line, -40], 5, 11, 32, 1.5), sleeve([684, line + 60, 20], [706, line + 60, 20], 5, 11, 32, 1.5)), [[], [375, 280]]);

await m.write();
