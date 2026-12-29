// Habillage du réservoir, dessin 248099. Usage : node scripts/build-248099-reservoir-habillage.mjs
//
// Contours relevés sur la vue de profil ; largeur et galbe estimés (voir bike-body.mjs). Solides taillés dans Sculta.
import { blend, contours, deck, decal, dish, flankWidth, near, plate, ridge, rolled, spot } from './bike-body.mjs';
import { onSide, roundBadge } from './fairing-shapes.mjs';
import { ring } from './model-kit.mjs';
import { assembly, clipNut, cylinder, flangedBush, grommet, hexScrew, paint, panScrew, pose, sleeve, turned, washer } from './model-shapes.mjs';
import { carve } from './sculta.mjs';

const m = assembly({ file: 'main-fairings-248099', name: 'habillage-reservoir', stages: 4, scale: 2.35, depth: 0.2, yaw: -95, anchor: { px: [335, 175], at: [900, 960, 0] } });
const outward = (s) => [0.1, 0.1, s];
const up = [0, 1, 0];

// ------------------------------------------------------------------ Capot central : l'arête du réservoir, de la selle au guidon, percée pour le bouchon
const edge = (x, y, trim = 0) => flankWidth(x, y) - trim;
const crest = [[548, 889, 603, 889], [572, 942, 620, 948], [598, 995, 646, 1011], [646, 1072, 679, 1064], [698, 1120, 716, 1098], [745, 1142, 760, 1121], [800, 1150, 840, 1125], [880, 1143, 896, 1117], [955, 1128, 950, 1109], [1030, 1100, 1030, 1081], [1062, 1072, 1048, 1067]]
  .map(([x, y, u, w]) => [x, y, u, w, edge(u, w)]);
const lid = [842, 1147, 0];
const spine = carve(deck(crest, 3, { power: 2.8 }), cylinder([lid[0], 1100, 0], [lid[0], 1190, 0], 56, 64, 0));
m.add(1, 3, paint('plastique noir', spine, pose(ring(-7, 4, 54, 66, 2, 64), up, [0, 0, 1], lid), [-1, 1].map((s) => sleeve([604, 900, s * 74], [604, 900, s * 98], 3, 11, 28, 1.5)),
  deck([[1062, 1072, 1048, 1067, 176], [1096, 1040, 1066, 1034, 150], [1112, 1000, 1084, 1000, 118]], 3, { power: 2 })), []);

// ------------------------------------------------------------------ Flancs de réservoir et panneaux inférieurs
const { tank, inlay, low, triangle } = contours;
const flankDepth = blend(rolled(tank, flankWidth, 5, 24), ridge([[640, 850], [720, 958], [800, 985], [890, 1002], [1000, 1052]], 6, 34), dish(inlay, 3.5, 12));
const flank = plate(tank, flankDepth, { r: 10, screws: [near(tank, 1), near(tank, 8)] });
const lowDepth = blend(rolled(low, (x, y) => flankWidth(x, y) - 7, 4, 16), ridge([[672, 832], [760, 916], [900, 936], [1090, 990]], 5, 22), dish([[966, 730], [1000, 778], [1074, 780], [1084, 850], [1000, 880], [940, 890], [928, 850], [870, 752]], 9, 22));
const lowPanel = plate(low, lowDepth, { r: 7, screws: [near(low, 1), near(low, 4)] });
const coverDepth = blend(rolled(triangle, (x, y) => flankWidth(x, y) - 9, 3, 12), dish(triangle.map(([x, y]) => [795 + (x - 795) * 0.72, 788 + (y - 788) * 0.72]), 5, 12));
const cover = plate(triangle, coverDepth, { r: 9 });
const trim = decal([[684, 953], [770, 976], [872, 994], [940, 1033], [876, 1036], [768, 1021], [704, 989]], flankDepth);
const on = { flank: [tank, flankDepth], low: [low, lowDepth], cover: [triangle, coverDepth] };
const fix = (name, i, s, lift = 0) => spot(on[name], i, s, lift);
for (const [s, px] of [[1, { flank: [9, 208, 226], low: [11, 132, 340], cover: [14, 240, 378], badge: [161, 161] }], [-1, { flank: [8, 468, 256], low: [10, 610, 330], cover: [13, 525, 345], badge: [525, 205] }]]) {
  m.add(px.flank[0], 2, paint('peinture rouge', onSide(flank, s), 'laqué noir', onSide(trim, s)), [[], px.flank.slice(1)]);
  m.add(px.low[0], 3, paint('plastique noir', onSide(lowPanel, s)), [[], px.low.slice(1)]);
  m.add(px.cover[0], 1, paint('plastique gris', onSide(cover, s)), [[], px.cover.slice(1)]);
  m.add(17, 1, roundBadge(27), [[800, 1080, s * (flankDepth(800, 1080) + 1)], px.badge, [0, 0.72, s]]);
}

// ------------------------------------------------------------------ Fixations
m.add(2, 1, paint('acier', hexScrew(6, 25, 7)), [[1052, 1094, 0], [293, 101], up]);
m.add(3, 1, paint('acier', flangedBush(3.4, 5, 14, 11, 1.8)), [[1052, 1092, 0], [292, 117], up]);
m.add(4, 2, paint('caoutchouc', grommet(5.4, 13, 16)), [[1052, 1081, 0], [293, 128], up]);
m.add(5, 1, paint('acier', panScrew(6, 15)), [[610, 1022, 0], [386, 119], up], [fix('flank', 8, 1, 3), [300, 256], outward(1)], [fix('flank', 8, -1, 3), [452, 311], outward(-1)]);
m.add(16, 2, paint('plastique clair', washer(3.3, 9, 1.6)), [[610, 1020, 0], [387, 133], up], [fix('flank', 8, 1, 1), [287, 257], outward(1)], [fix('flank', 8, -1, 1), [461, 308], outward(-1)]);
m.add(15, 1, paint('acier', panScrew(6, 14)), [fix('cover', 3, 1, 1), [213, 387], outward(1)], [fix('cover', 3, -1, 1), [557, 358], outward(-1)]);
m.add(12, 1, paint('acier', panScrew(5, 16)), [fix('low', 4, 1, 1), [199, 310], outward(1)], [fix('low', 4, -1, 1), [562, 304], outward(-1)]);
m.add(6, 1, paint('acier', panScrew(5, 12)), ...[
  ['flank', 1, 1, [143, 209]], ['flank', 6, 1, [211, 238]], ['flank', 12, 1, [173, 272]], ['flank', 10, 1, [197, 266]], ['flank', 3, -1, [464, 204]], ['flank', 0, -1, [434, 279]], ['flank', 12, -1, [471, 288]], ['flank', 10, -1, [473, 299]],
  ['low', 1, 1, [36, 309]], ['low', 5, 1, [189, 305]], ['low', 6, 1, [198, 336]], ['low', 7, 1, [159, 353]], ['low', 8, 1, [159, 390]], ['low', 2, -1, [562, 297]], ['low', 1, -1, [569, 314]], ['low', 0, -1, [568, 332]], ['low', 6, -1, [650, 323]], ['low', 9, -1, [590, 373]]
].map(([name, i, s, px]) => [fix(name, i, s, 1), px, outward(s)]), [[618, 1000, 60], [427, 180], up], [[618, 1000, -60], [442, 187], up]);
const flat = turned([1, 0, 0], [0, 0, 1]);
m.add(7, 2, paint('acier', clipNut(5, 16, 12)), ...[
  ['flank', 2, 1, [181, 191]], ['flank', 4, 1, [216, 172]], ['flank', 5, 1, [259, 192]], ['flank', 0, 1, [151, 246]], ['flank', 2, -1, [421, 235]], ['flank', 4, -1, [455, 211]], ['flank', 5, -1, [489, 213]], ['flank', 13, -1, [447, 288]],
  ['low', 0, 1, [54, 320]], ['low', 10, 1, [83, 366]], ['low', 12, -1, [565, 323]], ['low', 7, -1, [639, 331]], ['low', 8, -1, [627, 373]]
].map(([name, i, s, px]) => [fix(name, i, s, -4), px, flat]), [[604, 900, 74], [346, 210], flat], [[604, 900, -74], [361, 217], flat]);

await m.write();
