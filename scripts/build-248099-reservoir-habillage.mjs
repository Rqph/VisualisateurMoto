// Habillage du réservoir, dessin 248099. Usage : node scripts/build-248099-reservoir-habillage.mjs
//
// Contours relevés sur le dessin ; profondeur et galbe approchés, positions sur la moto estimées (voir fairing-shapes.mjs).
import { blend, crease, onSide, panel, pin, pocket, roundBadge, tracer } from './fairing-shapes.mjs';
import { ring } from './model-kit.mjs';
import { assembly, clipNut, flangedBush, grommet, hexScrew, paint, panScrew, pose, shell, sleeve, turned, washer } from './model-shapes.mjs';

const m = assembly({ file: 'main-fairings-248099', name: 'habillage-reservoir', stages: 4, scale: 2.35, depth: 0.2, yaw: -95, anchor: { px: [335, 175], at: [900, 960, 0] } });
const trace = tracer(2.35);
const outward = (s) => [0.1, 0.1, s];
const up = [0, 1, 0];

// ------------------------------------------------------------------ Capot central : selle ajourée autour du bouchon, deux jambes vers la selle
// Coordonnées de la rangée : [x, hauteur, demi-largeur, retombée des bords].
const rows = [[1150, 862, 62, 44], [1120, 902, 74, 40], [1060, 958, 84, 34], [990, 1004, 86, 26], [910, 1026, 82, 22], [830, 1020, 80, 24], [760, 984, 84, 30], [700, 926, 90, 34], [664, 868, 88, 34], [650, 838, 80, 30]].reverse();
const across = [-1, -0.82, -0.45, 0, 0.45, 0.82, 1];
// La grille va de gauche à droite puis de l'arrière vers l'avant : sa face extérieure regarde vers le haut.
const saddle = shell(rows.map(([x, y, w, drop]) => across.map((t) => [x, y - drop * Math.abs(t) ** 5 - 6 * t * t, -w * t])), 3, {
  steps: 6, cut: (u, v) => (v < 0.42 && v > 0.05 && Math.abs(u - 0.5) < 0.27) || ((u - 0.5) / 0.24) ** 2 + ((v - 0.555) / 0.056) ** 2 < 1
});
const lid = [905, 1022, 0];
m.add(1, 3, paint('plastique noir', saddle, pose(ring(-5, 6, 40, 60, 2, 56), up, [0, 0, 1], lid), [-1, 1].map((s) => sleeve([668, 858, s * 74], [668, 858, s * 90], 3, 11, 28, 1.5)),
  shell([[1156, 846], [1150, 822], [1120, 806]].map(([x, y]) => [-1, -0.5, 0, 0.5, 1].map((t) => [x - 10 * t * t, y + 8, t * 66])), 3, { steps: 3 })), []);

// ------------------------------------------------------------------ Flancs de réservoir et panneaux inférieurs
const flankAt = (list) => trace(list, [146, 230], [1180, 850]);
const flankLine = flankAt([[146, 231], [152, 222], [198, 197], [222, 184], [234, 182], [248, 196], [262, 226], [272, 254], [262, 256], [244, 271], [228, 264], [206, 250], [182, 252], [164, 250]]);
const flankDepth = blend((x, y) => 196 - Math.max(0, y - 900) * 0.72 - Math.max(0, 940 - x) ** 2 * 0.0011 - Math.max(0, x - 1100) * 0.4, crease(flankAt([[156, 232], [182, 214], [206, 216], [248, 236]]), 9, 26), crease(flankAt([[170, 244], [212, 246], [246, 266]]), 7, 16), pocket(flankAt([[212, 246], [250, 236], [262, 250], [244, 262]]), 9, 14));
const flank = panel(flankLine, flankDepth, { r: 9 });
const lowAt = (list) => trace(list, [74, 340], [1220, 700]);
const lowLine = lowAt([[74, 341], [92, 319], [98, 303], [113, 295], [122, 306], [156, 304], [191, 329], [150, 338], [146, 384], [130, 383], [112, 376], [100, 360], [99, 342]]);
const lowDepth = blend((x) => 150 + (1220 - x) * 0.1, crease(lowAt([[80, 338], [140, 314], [160, 308]]), 9, 18), pocket(lowAt([[136, 326], [154, 312], [182, 328], [150, 332]]), 12, 8), crease(lowAt([[130, 322], [128, 350], [140, 380]]), 10, 14), pocket(lowAt([[138, 354], [146, 350], [145, 378], [138, 366]]), 10, 6));
const low = panel(lowLine, lowDepth, { r: 7 });
const coverAt = (list) => trace(list, [224, 362], [840, 700]);
const coverLine = coverAt([[222, 362], [258, 363], [234, 394], [228, 392]]);
const coverDepth = blend((x) => 150 + (840 - x) * 0.05, pocket(coverAt([[228, 366], [250, 367], [233, 388]]), 6, 8), crease(coverAt([[232, 386], [240, 372], [254, 366]]), 6, 6));
const cover = panel(coverLine, coverDepth, { r: 6 });
const on = { flank: [flankLine, flankDepth], low: [lowLine, lowDepth], cover: [coverLine, coverDepth] };
const fix = (name, i, s, lift = 0) => pin(...on[name], i, s, { lift });
for (const [s, px] of [[1, { flank: [9, 208, 226], low: [11, 132, 340], cover: [14, 240, 378], badge: [161, 161] }], [-1, { flank: [8, 468, 256], low: [10, 610, 330], cover: [13, 525, 345], badge: [525, 205] }]]) {
  m.add(px.flank[0], 2, paint('peinture rouge', onSide(flank, s)), [[], px.flank.slice(1)]);
  m.add(px.low[0], 3, paint('plastique noir', onSide(low, s)), [[], px.low.slice(1)]);
  m.add(px.cover[0], 1, paint('plastique gris', onSide(cover, s)), [[], px.cover.slice(1)]);
  m.add(17, 1, roundBadge(27), [[1010, 930, s * (flankDepth(1010, 930) + 1)], px.badge, [0, 0.5, s]]);
}

// ------------------------------------------------------------------ Fixations
m.add(2, 1, paint('acier', hexScrew(6, 25, 7)), [[1108, 924, 0], [293, 101], up]);
m.add(3, 1, paint('acier', flangedBush(3.4, 5, 14, 11, 1.8)), [[1108, 922, 0], [292, 117], up]);
m.add(4, 2, paint('caoutchouc', grommet(5.4, 13, 16)), [[1108, 911, 0], [293, 128], up]);
m.add(5, 1, paint('acier', panScrew(6, 15)), [[676, 906, 0], [386, 119], up], [fix('flank', 8, 1, 3), [300, 256], outward(1)], [fix('flank', 8, -1, 3), [452, 311], outward(-1)]);
m.add(16, 2, paint('plastique clair', washer(3.3, 9, 1.6)), [[676, 904, 0], [387, 133], up], [fix('flank', 8, 1, 1), [287, 257], outward(1)], [fix('flank', 8, -1, 1), [461, 308], outward(-1)]);
m.add(15, 1, paint('acier', panScrew(6, 14)), [fix('cover', 3, 1, 1), [213, 387], outward(1)], [fix('cover', 3, -1, 1), [557, 358], outward(-1)]);
m.add(12, 1, paint('acier', panScrew(5, 16)), [fix('low', 4, 1, 1), [199, 310], outward(1)], [fix('low', 4, -1, 1), [562, 304], outward(-1)]);
m.add(6, 1, paint('acier', panScrew(5, 12)), ...[
  ['flank', 1, 1, [143, 209]], ['flank', 6, 1, [211, 238]], ['flank', 12, 1, [173, 272]], ['flank', 10, 1, [197, 266]], ['flank', 3, -1, [464, 204]], ['flank', 0, -1, [434, 279]], ['flank', 12, -1, [471, 288]], ['flank', 10, -1, [473, 299]],
  ['low', 1, 1, [36, 309]], ['low', 5, 1, [189, 305]], ['low', 6, 1, [198, 336]], ['low', 7, 1, [159, 353]], ['low', 8, 1, [159, 390]], ['low', 2, -1, [562, 297]], ['low', 1, -1, [569, 314]], ['low', 0, -1, [568, 332]], ['low', 6, -1, [650, 323]], ['low', 9, -1, [590, 373]]
].map(([name, i, s, px]) => [fix(name, i, s, 1), px, outward(s)]), [[690, 902, 60], [427, 180], up], [[690, 902, -60], [442, 187], up]);
const flat = turned([1, 0, 0], [0, 0, 1]);
m.add(7, 2, paint('acier', clipNut(5, 16, 12)), ...[
  ['flank', 2, 1, [181, 191]], ['flank', 4, 1, [216, 172]], ['flank', 5, 1, [259, 192]], ['flank', 0, 1, [151, 246]], ['flank', 2, -1, [421, 235]], ['flank', 4, -1, [455, 211]], ['flank', 5, -1, [489, 213]], ['flank', 13, -1, [447, 288]],
  ['low', 0, 1, [54, 320]], ['low', 10, 1, [83, 366]], ['low', 12, -1, [565, 323]], ['low', 7, -1, [639, 331]], ['low', 8, -1, [627, 373]]
].map(([name, i, s, px]) => [fix(name, i, s, -4), px, flat]), [[668, 846, 74], [346, 210], flat], [[668, 846, -74], [361, 217], flat]);

await m.write();
