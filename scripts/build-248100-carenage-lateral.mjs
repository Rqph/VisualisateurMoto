// Carénages latéraux et protection de radiateur, dessin 248100. Usage : node scripts/build-248100-carenage-lateral.mjs
//
// Contours relevés sur la vue de profil ; largeur et galbe estimés (voir bike-body.mjs). Solides taillés dans Sculta.
import { blend, contours, dish, flankWidth, near, plate, ridge, rolled, spot, word } from './bike-body.mjs';
import { onSide, tracer } from './fairing-shapes.mjs';
import { assembly, block, clipNut, flangedBush, front, grommet, hexScrew, paint, panScrew, pose, shell, side, sleeve, turned } from './model-shapes.mjs';

const m = assembly({ file: 'carenage-lateral-248100', name: 'carenage-lateral', stages: 4, scale: 2.6, depth: 0.2, yaw: -95, anchor: { px: [312, 245], at: [1120, 660, 0] } });
const trace = tracer(2.6);
const outward = (s) => [0.1, 0.1, s];
const ahead = [1, 0, 0];

// ------------------------------------------------------------------ Protection de radiateur : cadre, grille, joues
const [w, h] = [150, 118];
// Grille en nid d'abeilles, d'une seule pièce.
const cells = Array.from({ length: 15 }, (_, j) => Array.from({ length: 18 - (j % 2) }, (_, i) => {
  const [y, z] = [-94 + j * 13.4, -127.5 + i * 15 + (j % 2) * 7.5];
  return Array.from({ length: 6 }, (_, k) => [y + 7.6 * Math.cos((k * Math.PI) / 3), z + 7.6 * Math.sin((k * Math.PI) / 3)]);
})).flat();
const comb = front([[-107, -137], [107, -137], [107, 137], [-107, 137]], 5, 7, { bevel: 0.3, holes: cells });
const tilt = (g) => g.clone().rotateZ(0.12).translate(1120, 660, 0);
m.add(1, 4, paint(
  'plastique noir', tilt(front([[-h, -w + 22], [h, -w], [h, w], [-h, w - 22]], 0, 12, { r: 12, bevel: 2, holes: [[[-h + 13, -w + 34], [h - 13, -w + 26], [h - 13, w - 26], [-h + 13, w - 34]]] })),
  [1, -1].map((s) => tilt(side([[4, -108], [-52, -84], [-66, 96], [4, 112], [2, 96], [-50, 84], [-40, -74], [4, -94]], s * (w - 6) - 2, s * (w - 6) + 2, { r: 5 }))),
  tilt(side([[-40, -h - 2], [12, -h - 14], [14, -h - 8], [-38, -h + 4]], -w + 30, w - 30, { r: 2 })), [-1, 1].map((s) => tilt(sleeve([0, h + 8, s * 100], [12, h + 8, s * 100], 3, 11, 28, 1.5))),
  'acier sombre', tilt(comb)
), []);
m.add(4, 3, paint('plastique noir', block(4, 34, 236, [0, 0, 0], 6), block(26, 3, 236, [-12, 16, 0], 3), block(4, 24, 22, [0, -26, 20], 6)), [[1128, 806, 0], [404, 201]]);
m.add(5, 3, paint(
  'plastique noir', shell([[-96, 78], [-84, 40], [-60, 0], [-46, -44], [-24, -70]].reverse().map(([x, y], i) => [-1, -0.6, 0, 0.6, 1].map((t) => [x + 22 * t * t, y, t * [66, 92, 110, 118, 122][i]])), 3, { steps: 4 }),
  side([[-96, 82], [-20, 86], [-20, 78], [-96, 74]], -120, 120, { r: 3 }), [-1, 1].map((s) => side([[-96, 80], [-20, 80], [16, 40], [20, -30], [-24, -70], [-60, 0]], s * 108 - 1.5, s * 108 + 1.5, { r: 12, holes: [[[-50, 50], [-16, 56], [-6, 20], [-36, 6]]] })),
  block(16, 22, 20, [-20, -76, 0], 4), [-1, 1].map((s) => pose(block(100, 4, 26, [0, 0, 0], 2), [0, -0.85, s * -0.5], [1, 0, 0], [-58, 28, s * 48]))
), [[1010, 730, 0], [464, 146]]);

// ------------------------------------------------------------------ Panneaux latéraux
const { side: upperLine, rail: railLine, inlet, inletMouth } = contours;
const upperDepth = blend(rolled(upperLine, (x, y) => flankWidth(x, y) + 4, 7, 26), ridge([[950, 922], [1100, 930], [1240, 880], [1320, 838]], 5, 40), ridge([[1090, 884], [1150, 800], [1200, 740], [1210, 680]], 7, 34), dish([[1090, 760], [1130, 840], [1180, 780], [1180, 700], [1120, 668], [1076, 664], [1070, 700]], 6, 24));
const ductDepth = blend(rolled(inlet, (x, y) => flankWidth(x, y) - 14, 3, 14), dish(inletMouth.map(([x, y]) => [1166 + (x - 1166) * 1.3, 740 + (y - 740) * 1.3]), 14, 18));
const railDepth = blend(rolled(railLine, (x, y) => flankWidth(x, y) - 2, 4, 12), ridge([[1210, 676], [1246, 740], [1320, 822]], 3, 10));
const plateAt = (list) => trace(list, [222, 152], [1160, 860], 0);
const plateLine = plateAt([[222, 152], [229, 153], [240, 196], [234, 202], [228, 197]]);
const plateDepth = (x) => 128 + (1160 - x) * 0.1;
const on = { upper: [upperLine, upperDepth], duct: [inlet, ductDepth], rail: [railLine, railDepth], plate: [plateLine, plateDepth] };
const fix = (name, i, s, lift = 0) => spot(on[name], i, s, lift);
const upper = plate(upperLine, upperDepth, { r: 9, screws: [2, 0, 11, 4, 7].map((i) => near(upperLine, i)) });
const duct = plate(inlet, ductDepth, { r: 6, holes: [inletMouth] });
const rail = plate(railLine, railDepth, { r: 5 });
const bracket = plate(plateLine, plateDepth, { r: 6 });
for (const [s, px] of [
  [1, { upper: [17, 62, 196], duct: [10, 188, 211], rail: [15, 126, 233], plate: [7, 231, 177], badge: [19, 190, 337], tag: [194, 351] }],
  [-1, { upper: [16, 566, 304], duct: [9, 418, 304], rail: [14, 502, 330], plate: [6, 444, 248], badge: [20, 290, 350], tag: [292, 362] }]
]) {
  m.add(px.upper[0], 1, paint('peinture rouge', onSide(upper, s)), [[], px.upper.slice(1)]);
  m.add(px.duct[0], 3, paint('plastique noir', onSide(duct, s)), [[], px.duct.slice(1)]);
  m.add(px.rail[0], 2, paint('plastique gris', onSide(rail, s)), [[], px.rail.slice(1)]);
  m.add(px.plate[0], 3, paint('plastique noir', onSide(bracket, s)), [[], px.plate.slice(1)]);
  // Les lettres suivent le galbe du panneau et se lisent de chaque côté.
  m.add(px.badge[0], 1, paint('laqué noir', word('TRK', upperDepth, [978, 893, 330, 52], s, { slant: 0.35, fall: 0.02 }).map((letter) => onSide(letter, s))), [[], px.badge.slice(1)]);
  m.add(21, 1, paint('plastique clair', word('502X', upperDepth, [1176, 800, 104, 26], s, { slant: 0.3 }).map((letter) => onSide(letter, s))), [[], px.tag]);
}

// ------------------------------------------------------------------ Fixations
const flat = turned([1, 0, 0], [0, 0, 1]);
const grid = (y, z) => [1128 - 0.12 * y, 660 + y, z];
m.add(2, 1, paint('acier', panScrew(5, 16)), [grid(118, 128), [241, 245], ahead], [grid(-104, 118), [248, 288], ahead], [grid(-126, 60), [254, 274], ahead], [grid(-126, -20), [303, 282], ahead]);
m.add(3, 2, paint('acier', clipNut(5, 16, 12)), ...[
  ['upper', 4, 1, [103, 160]], ['upper', 7, 1, [77, 194]], ['upper', 8, 1, [81, 203]], ['duct', 10, 1, [104, 231]], ['duct', 11, 1, [161, 233]], ['duct', 12, 1, [171, 246]],
  ['duct', 13, -1, [449, 322]], ['duct', 10, -1, [434, 335]], ['rail', 0, -1, [509, 304]], ['upper', 0, -1, [519, 296]], ['upper', 3, -1, [543, 264]], ['upper', 10, -1, [545, 334]], ['upper', 11, -1, [553, 333]]
].map(([name, i, s, px]) => [fix(name, i, s, -4), px, flat]), ...[[[1010, 812, 60], [399, 133]], [[1010, 812, -60], [416, 158]], [[990, 656, 0], [438, 187]], [grid(126, 100), [257, 196]], [grid(120, 128), [271, 207]], [grid(126, -100), [352, 212]], [grid(20, -146), [361, 251]]].map(([at, px]) => [at, px, flat]));
m.add(8, 1, paint('acier', hexScrew(6, 14, 7)), ...[[0, 1, [214, 162]], [3, 1, [218, 197]], [0, -1, [467, 236]], [3, -1, [468, 270]]].map(([i, s, px]) => [fix('plate', i, s, 1), px, outward(s)]));
m.add(11, 1, paint('acier', hexScrew(6, 25, 7)), [fix('duct', 0, 1, 10), [130, 217], outward(1)], [fix('duct', 0, -1, 10), [466, 312], outward(-1)]);
m.add(12, 1, paint('acier', flangedBush(3.4, 5, 14, 11, 1.8)), [fix('duct', 0, 1, 8), [141, 218], outward(1)], [fix('duct', 0, -1, 8), [456, 311], outward(-1)]);
m.add(13, 2, paint('caoutchouc', grommet(5.4, 13, 16)), [fix('duct', 0, 1, -2), [149, 218], outward(1)], [fix('duct', 0, -1, -2), [445, 311], outward(-1)]);
m.add(18, 1, paint('acier', panScrew(5, 12)), ...[
  ['upper', 2, 1, [41, 156]], ['upper', 0, 1, [21, 190]], ['rail', 1, 1, [114, 206]], ['rail', 7, 1, [117, 242]], ['rail', 3, 1, [151, 235]], ['rail', 4, 1, [157, 238]], ['duct', 7, 1, [227, 222]], ['duct', 8, 1, [262, 241]],
  ['rail', 0, -1, [475, 302]], ['rail', 7, -1, [478, 330]], ['rail', 3, -1, [514, 331]], ['upper', 11, -1, [543, 343]], ['upper', 4, -1, [606, 268]], ['upper', 7, -1, [600, 301]]
].map(([name, i, s, px]) => [fix(name, i, s, 1), px, outward(s)]), [grid(-100, 144), [268, 286], [0, -1, 0]], [grid(-100, -144), [364, 285], [0, -1, 0]]);

await m.write();
