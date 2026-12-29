// Réservoir, pompe et jauge à essence, dessin 248097. Usage : node scripts/build-248097-reservoir.mjs
//
// Volume du réservoir approché : il remplit l'habillage relevé de profil (bike-body.mjs), à quelques millimètres près. L'emplacement exact de la pompe et de la jauge, sous le
// réservoir, est estimé.
import { flankWidth } from './bike-body.mjs';
import { carve, common, unite } from './sculta.mjs';
import { evenly, extrude, ring, sector, TAU } from './model-kit.mjs';
import { assembly, bent, block, cylinder, flexible, front, grommet, hexScrew, loft, paint, panScrew, pose, side, sleeve, springClamp, top, washer } from './model-shapes.mjs';

const m = assembly({ file: 'reservoir-carburant-radiateur-248097', name: 'reservoir', stages: 4, scale: 2.35, depth: 0.2, yaw: -72, anchor: { px: [262, 175], at: [880, 880, 0] } });
const right = [0, 0, 1];
const left = [0, 0, -1];
const up = [0, 1, 0];
const down = [0, -1, 0];
const both = (make) => [-1, 1].map(make);

// ------------------------------------------------------------------ Réservoir
const cap = [842, 1141, 0];
/** Le fond du réservoir est à cette hauteur ; tout ce qui s'y accroche suit. */
const floor = 40;
// Section à la cote x : dessus, dessous, demi-largeur prise sous l'habillage, exposant.
const slice = (x, high, low, trim = 12, n = 2.7) => {
  const [cy, ry] = [(high + low) / 2, (high - low) / 2];
  // La section la plus large qui reste sous les panneaux à toutes les hauteurs.
  const half = Math.min(...Array.from({ length: 13 }, (_, i) => {
    const t = -0.55 + (i * 1.45) / 12;
    return (flankWidth(x, cy + ry * t) - trim) / Math.max(0.2, (1 - Math.abs(t) ** n) ** (1 / n));
  }));
  return [x, cy, 0, ry, half, n];
};
const vessel = loft([slice(596, 972, 892, 22), slice(622, 1024, 874), slice(660, 1066, 852), slice(712, 1108, 836), slice(770, 1132, 830), slice(850, 1137, 830), slice(930, 1124, 834), slice(1000, 1098, 846), slice(1050, 1064, 868, 20), slice(1084, 1022, 896, 40)], { around: 72, steps: 5 });
const vesselGrown = vessel.clone().translate(-840, -958, 0).scale(1.026, 1, 1.05).translate(840, 958, 0);
m.add(5, 4, paint(
  // Corps embouti, soudé à mi-hauteur, avec sa goulotte.
  'peinture rouge', unite(vessel, pose(ring(-30, 1, 0.01, 60, 4, 64), up, right, cap)),
  'laqué noir', carve(common(loft([[590, 958, 0, 3, 420, 9], [1096, 958, 0, 3, 420, 9]], { linear: true, steps: 1 }), vesselGrown), vessel),
  'acier', pose(ring(-4, 12, 40, 52, 2, 56), up, right, cap), pose(ring(-3, 8, 0.01, 41, 1, 48), up, right, cap), evenly(5).map((a) => cylinder([cap[0] + 46 * Math.cos(a), cap[1] + 9, 46 * Math.sin(a)], [cap[0] + 46 * Math.cos(a), cap[1] + 14, 46 * Math.sin(a)], 3.4, 16, 0.4)),
  'laqué noir', both((s) => [side([[1036, 846], [1074, 846], [1074, 916], [1036, 916]], s * 120 - 4, s * 120 + 10, { r: 6, holes: [[1055, 862, 6]] }), block(40, 5, 18, [1055, 848, s * 128], 3)]),
  block(60, 6, 92, [606, 868 + floor, 0], 6), both((s) => sleeve([590, 862 + floor, s * 28], [590, 876 + floor, s * 28], 6, 12, 28, 1))
), []);
m.add(2, 2, paint('plastique noir', pose(extrude(sector(48, 74, 0, TAU - 0.001), 0, 10, 3, 48), up, right, [842, 1146, 0]), pose(ring(8, 16, 48, 60, 2, 56), up, right, [842, 1146, 0]), [0.5, 2.3, 3.8, 5.6].map((a) => pose(front([[-14, -10], [14, -10], [10, 22], [-10, 22]], 0, 4, { r: 6, holes: [[0, 12, 3.4]] }), up, [-Math.sin(a), 0, Math.cos(a)], [842 + 70 * Math.cos(a), 1146, 70 * Math.sin(a)]))), [[], [228, 86]]);
m.add(1, 1, paint('acier', panScrew(6, 14)), [[882, 1160, 24], [191, 76], up], [[802, 1160, -24], [236, 41], up]);
const badge = paint('laqué noir', cylinder([0, 0, 0], [2, 0, 0], 27, 56, 0.6), 'acier', ring(1.7, 2.6, 23, 25, 0.2, 56), block(1, 9, 34, [2.4, 0, 0], 1.5), evenly(18).map((a) => block(0.8, 3, 2, [2.2, 19.5, 0], 0.4).rotateX(a)));
m.add(4, 1, badge, [[800, 1040, flankWidth(800, 1040) - 11], [72, 125], [0, 0.25, 1]], [[800, 1040, 11 - flankWidth(800, 1040)], [441, 184], [0, 0.25, -1]]);

// ------------------------------------------------------------------ Fixations arrière et avant
m.add(6, 1, paint('acier', hexScrew(6, 35, 7.5)), [[590, 944, 28], [336, 82], up], [[590, 944, -28], [352, 84], up]);
m.add(7, 2, paint('acier sombre', top([[-15, -46], [15, -46], [15, 46], [-15, 46]], 0, 3, { r: 9, holes: [[0, -28, 3.6], [0, 28, 3.6]] }), side([[-15, 0], [15, 0], [8, -22], [-8, -22]], -46, -43, { r: 4 }), side([[-15, 0], [15, 0], [8, -22], [-8, -22]], 43, 46, { r: 4 })), [[590, 940, 0], [353, 112]]);
m.add(9, 3, paint('caoutchouc', grommet(5.4, 13, 17)), [[590, 929, 28], [348, 132], up], [[590, 929, -28], [366, 134], up]);
m.add(10, 3, paint('acier', sleeve([-13, 0, 0], [13, 0, 0], 3.3, 5.2, 28, 0.6)), [[590, 926, 28], [354, 151], up], [[590, 926, -28], [369, 153], up]);
m.add(11, 3, paint('caoutchouc', block(74, 20, 52, [0, 0, 0], 5, 3), Array.from({ length: 5 }, (_, i) => block(5, 5, 44, [-24 + i * 12, 11, 0], 1.5))), [[690, 826, 0], [377, 215]]);
const rail = (x, y) => [1110 + x, 846 + y, 0];
m.add(20, 3, paint('acier sombre', side([[-52, 12], [-10, 16], [34, 4], [52, -14], [48, -18], [30, 0], [-10, 12], [-52, 8]], -52, 52, { r: 3, bevel: 1.2 }), both((s) => block(34, 4, 26, [-60, 10, s * 40], 8, 1)), both((s) => block(26, 5, 22, [44, -16, s * 38], 7, 1))), [rail(0, 0), [178, 266]]);
m.add(19, 1, paint('acier', panScrew(6, 8), cylinder([2, 0, 0], [12, 0, 0], 3.4, 20, 0.6)), [rail(-62, 14).map((v, i) => (i === 2 ? 40 : v)), [157, 233], up], [rail(-62, 14).map((v, i) => (i === 2 ? -40 : v)), [170, 237], up]);
for (const [s, dx, dy] of [[1, 0, 0], [-1, 16.5, 3.5]]) {
  const spot = (y) => [1154, 830 + y, s * 38];
  m.add(21, 2, paint('acier', sleeve([-13, 0, 0], [13, 0, 0], 3.3, 5.6, 28, 0.6)), [spot(-14), [180 + dx, 286 + dy], up]);
  m.add(22, 2, paint('caoutchouc', grommet(5.8, 14, 20)), [spot(-14), [180 + dx, 300 + dy], up]);
  m.add(23, 1, paint('acier', washer(3.4, 11, 1.6)), [spot(-29), [180 + dx, 312 + dy], down]);
  m.add(24, 1, paint('acier', hexScrew(6, 25, 7)), [spot(-30), [180 + dx, 324 + dy], down]);
}

// ------------------------------------------------------------------ Mise à l'air, jauge et pompe
m.add(3, 2, paint('acier', springClamp(5, 7)), [[960, 816, 70], [243, 248], up]);
m.add(8, 3, paint('caoutchouc', flexible([[960, 828, 70], [962, 770, 72], [930, 700, 84], [880, 690, 92], [820, 640, 100], [800, 520, 104], [790, 380, 104]], 5, { inner: 3 })), [[], [274, 292]]);
const plate = (y0, y1, holes) => top([[-32, -24], [32, -24], [32, 24], [-32, 24]], y0, y1, { r: 6, holes });
const four = [[-26, -18, 2.8], [26, -18, 2.8], [26, 18, 2.8], [-26, 18, 2.8]];
m.add(18, 3, paint('caoutchouc', plate(-1.2, 1.2, [...four, [[-19, -12], [19, -12], [19, 12], [-19, 12]]])), [[790, 821, 52], [349, 253]]);
m.add(17, 2, paint('acier sombre', plate(-6, 0, four), 'acier', cylinder([0, 0, 0], [16, 142, 0], 6, 28, 0.8), 'plastique noir', cylinder([14, 122, 0], [20, 176, 0], 15, 36, 5), cylinder([4, -22, 0], [0, -6, 0], 9, 28, 1)), [[790, 819, 52], [325, 277]]);
m.add(16, 1, paint('acier', panScrew(5, 16)), ...four.map(([x, z], i) => [[790 + x, 812, 52 + z], [[334, 336], [345, 328], [357, 327], [360, 338]][i], down]));
const pump = [900, 820, -56];
m.add(12, 3, paint('plastique noir', cylinder([0, 0, 0], [0, 86, 0], 25, 48, 2), block(34, 60, 24, [14, 52, 14], 5), cylinder([-8, 80, 0], [-8, 104, 0], 10, 32, 1.5), 'acier sombre', pose(extrude(sector(26, 52, 0, TAU - 0.001), -4, 4, 1.5, 48), up, right, [0, 0, 0]), cylinder([0, -8, 0], [0, 4, 0], 30, 48, 2), evenly(8).map((a) => cylinder([46 * Math.cos(a), 3, 46 * Math.sin(a)], [46 * Math.cos(a), 5, 46 * Math.sin(a)], 5, 20, 0.4)), 'plastique clair', cylinder([0, -14, 0], [-34, -20, 0], 5, 20, 0.6), block(20, 14, 16, [16, -12, 14], 3)), [pump, [490, 246]]);
m.add(13, 1, paint('acier', hexScrew(5, 20, 6)), ...evenly(5, 0.3).map((a, i) => [[pump[0] + 46 * Math.cos(a), 815, pump[2] + 46 * Math.sin(a)], [[494, 288], [507, 295], [520, 299], [533, 292], [541, 281]][i], down]));
const line = 776;
m.add(25, 3, paint('caoutchouc', bent([[866, 800, -56], [840, 792, -56], [832, line, -40], [790, line, -40]], 6, { inner: 4, bend: 14 }), 'plastique clair', sleeve([876, 801, -56], [856, 798, -56], 4.6, 9, 28, 1)), [[], [463, 317]]);
m.add(15, 3, paint('aluminium', cylinder([786, line, -40], [724, line, -40], 21, 44, 3), cylinder([800, line, -40], [712, line, -40], 5, 24, 0.8), cylinder([790, line, -40], [784, line, -40], 12, 32, 1)), [[], [408, 297]]);
m.add(26, 2, paint('caoutchouc', sleeve([740, line, -40], [768, line, -40], 21.4, 26, 44, 2), block(26, 14, 20, [754, line + 28, -40], 4)), [[], [431, 303]]);
m.add(14, 3, paint('caoutchouc', bent([[706, line, -40], [670, line, -40], [664, line + 22, -10], [664, line + 60, 20], [690, line + 60, 20]], 6, { inner: 4, bend: 16 }), 'plastique clair', sleeve([716, line, -40], [694, line, -40], 5, 11, 32, 1.5), sleeve([684, line + 60, 20], [706, line + 60, 20], 5, 11, 32, 1.5)), [[], [375, 280]]);

await m.write();
