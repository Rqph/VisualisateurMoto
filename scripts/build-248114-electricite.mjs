// Composants électriques, dessin 248114. Usage : node scripts/build-248114-electricite.mjs
//
// Le dessin montre les composants séparés autour du cadre, sans montage : ils sont posés ici comme sur la planche.
// Dimensions relevées sur le dessin ; le nombre et la forme des connecteurs du faisceau sont simplifiés.
import { evenly, revolve, ring } from './model-kit.mjs';
import { assembly, block, cylinder, flexible, hexScrew, paint, panScrew, ribbed, sheet, side, sleeve, socketScrew, stack } from './model-shapes.mjs';

const S = 2.4;
const m = assembly({ file: 'electric-system-248114', name: 'electricite', stages: 2, scale: S, depth: 1, anchor: { px: [330, 260], at: [0, 0, 0] } });
const { at, turn } = sheet([330, 260], S);
const both = (make) => [-1, 1].map(make);
/** Pose une pièce fixe à un pixel du dessin. */
const put = (part, bodies, x, y, rotation, front = 0) => m.add(part, 2, bodies, [at(x, y, front), undefined, rotation]);
const wire = (list, r, front = 0) => flexible(list.map(([x, y, d = 0]) => at(x, y, front + d)), r, { sides: 8, step: 7 });
const level = turn(0);

// ------------------------------------------------------------------ Batterie et ses accessoires (blocs dans les axes : la vue est la même que celle du dessin)
put(23, paint(
  'plastique noir', block(130, 76, 84, [0, -4, 0], 4), block(132, 12, 86, [0, 38, 0], 3), 'plastique gris', block(133, 2.4, 87, [0, 6, 0], 1),
  both((s) => block(22, 16, 22, [s * 48, 48, -22], 3)), 'laiton', both((s) => block(12, 12, 3, [s * 48, 50, -9], 1)), 'acier', both((s) => cylinder([s * 48, 50, -8], [s * 48, 50, -3], 4, 20))
), 110, 257);
const strap = (l) => [block(l, 11, 3, [0, 0, 0], 5, 1), both((s) => sleeve([s * (l / 2 - 5), 0, -2], [s * (l / 2 - 5), 0, 2.4], 2, 5, 20, 0.5))];
put(26, paint('caoutchouc', strap(130)), 37, 232, turn(31));
put(27, paint('caoutchouc', strap(92)), 108, 175, turn(3));
put(25, paint('plastique noir', block(70, 7, 3, [-6, 0, 0], 1), evenly(16).map((_, i) => block(1.6, 8, 1.6, [-38 + i * 4, 0, 1.8], 0.3)), block(14, 15, 9, [32, 0, 0], 2)), 46, 239, turn(33));
put(28, paint('plastique noir', side([[-26, -8], [26, -8], [26, 8], [-26, 8]], -3, 3, { r: 4, holes: [[[-16, -3], [18, -3], [18, 3], [-16, 3]]] }), block(8, 18, 10, [-27, 0, 0], 2)), 143, 199, turn(68));
put(29, paint('caoutchouc', block(66, 25, 3, [0, 0, 0], 3, 1), both((s) => block(8, 32, 8, [s * 34, 0, 0], 2)), block(14, 9, 3, [-14, 0, 2.6], 1.5)), 35, 320, turn(12));

const eye = ring(-1, 1, 3, 7, 0.3, 24).rotateY(Math.PI / 2);
const terminals = (part, tubes, ends, plugs = []) => {
  m.add(part, 2, paint('plastique noir', tubes), [[0, 0, 0]]);
  // Les cosses et fiches gardent le même repère que leur câble.
  for (const [x, y, angle] of ends) put(part, paint('cuivre', eye, block(10, 6, 2, [-10, 0, 0], 1)), x, y, turn(angle));
  for (const [x, y, angle, l = 16, h = 11] of plugs) put(part, paint('plastique noir', block(l, h, 9, [0, 0, 0], 2), block(l * 0.35, h * 1.25, 10, [-l * 0.2, 0, 0], 1.5), 'plastique clair', block(2, h * 0.7, 6, [l / 2, 0, 0], 0.8)), x, y, turn(angle));
};
terminals(20, [wire([[57, 374], [59, 362], [68, 347], [79, 338]], 3), wire([[58, 375], [66, 361], [76, 352], [84, 347]], 3)], [[57, 378, -90], [81, 335, 40], [87, 345, 30]]);
terminals(21, [wire([[91, 305], [96, 312], [98, 324], [104, 327], [110, 326], [118, 311], [124, 299]], 3.2), wire([[91, 306], [84, 311]], 2.6), wire([[92, 304], [88, 300]], 2.6)], [[126, 296, 60]], [[82, 311, 200], [90, 299, 120]]);
terminals(22, [wire([[102, 364], [110, 354], [114, 345], [126, 343], [140, 346], [152, 353], [160, 357]], 3), wire([[146, 349], [156, 351], [165, 351]], 2.4)], [[101, 365, 230]], [[167, 351, 0], [168, 360, -12, 24, 10]]);
for (const [x, y] of [[92, 411], [107, 414], [125, 418], [143, 419], [70, 426], [87, 428], [103, 432], [120, 434]]) put(24, paint('mousse', block(22, 4, 50, [0, 0, 0], 1.5)), x, y);

// ------------------------------------------------------------------ Boîtiers électroniques
put(4, paint('aluminium', block(76, 78, 18, [0, 22, 0], 4), both((s) => evenly(8).map((_, i) => block(12, 5, 20, [s * 41, -10 + i * 9, 0], 1.5))), 'plastique noir', both((s) => block(38, 28, 26, [s * 20, -34, 2], 4)), 'plastique gris', both((s) => block(28, 4, 16, [s * 20, -49, 2], 1.5)), 'plastique clair', block(26, 12, 1, [0, 42, 9.4], 2)), 223, 180, turn(-9));
m.add(5, 1, paint('acier', hexScrew(6, 30, 7)), [at(243, 176, 16), [253, 206], turn(-45)], [at(241, 192, 16), [274, 201], turn(-45)]);
put(7, paint('plastique noir', block(30, 24, 26, [0, 5, 0], 4), block(40, 10, 34, [0, -11, 0], 3), block(22, 4, 18, [0, 19, 0], 2), 'plastique gris', both((s) => block(1.6, 20, 18, [s * 15.6, 5, 0], 1))), 273, 151);
put(8, paint('plastique noir', block(66, 16, 58, [0, 0, 0], 5), block(50, 6, 42, [0, 10, 0], 4), block(30, 20, 34, [18, 4, 22], 4), both((s) => block(14, 5, 18, [s * 38, -4, -12], 3)), 'plastique gris', block(24, 14, 24, [28, 4, 38], 3), 'plastique clair', block(22, 1, 16, [-10, 13.4, -8], 1.5)), 313, 142);
m.add(33, 1, paint('acier', panScrew(5, 14)), [at(294, 146, 14), [293, 119], turn(90)], [at(322, 134, 14), [320, 108], turn(90)]);
put(6, paint('caoutchouc', block(44, 34, 32, [0, -4, 0], 8, 4), block(24, 14, 26, [-8, 18, 0], 4), 'plastique noir', block(26, 26, 28, [2, 8, 6], 4), 'laiton', both((s) => cylinder([s * 9, 18, 8], [s * 9, 30, 8], 3.6, 20)), 'acier', both((s) => ring(0, 3, 0.01, 6, 0.3, 6).rotateZ(Math.PI / 2).translate(s * 9, 24, 8))), 299, 182);
put(11, paint('laqué noir', block(36, 62, 24, [0, 0, 0], 3), 'plastique gris', block(24, 22, 1, [2, 18, 12.4], 2), 'plastique noir', evenly(3).map((_, i) => block(5, 12, 1.6, [-10 + i * 10, -36, 0], 0.5))), 369, 132, level);
put(10, paint('plastique clair', block(26, 30, 24, [0, 0, 0], 2), 'plastique noir', block(28, 5, 26, [0, -16, 0], 2), 'laiton', [-8, 0, 8].map((x) => block(5, 11, 1.4, [x, -23, x / 2], 0.4))), 181, 130);
put(18, paint('caoutchouc', side([[-18, -14], [18, -14], [22, 0], [18, 14], [-18, 14], [-22, 0]], -10, 10, { r: 4, bevel: 2, holes: [[[-11, -8], [11, -8], [13, 0], [11, 8], [-11, 8], [-13, 0]]] })), 394, 97, turn(-20));
put(12, paint('plastique noir', block(22, 13, 13, [0, 0, 0], 2), 'laiton', both((s) => block(3.6, 12, 1.2, [s * 5, -11, 0], 0.4))), 394, 118, turn(-28));
put(32, paint('caoutchouc', block(22, 36, 36, [11, 0, 0], 2), block(18, 36, 36, [-10, 1, 0], 2)), 503, 194);
const step3 = [[34, 20], [34, -20], [-34, -20], [-34, 20]];
put(31, paint('caoutchouc', stack(step3, [[-16, 1], [-8, 1], [-7, 0.82], [1, 0.82], [2, 1.04], [9, 1], [10, 0.6], [18, 0.6], [19, 0.55]], { r: 5 })), 382, 402);
put(30, paint('laqué noir', block(56, 18, 14, [0, 0, 0], 2), block(66, 5, 9, [0, 3, 0], 1.5), 'plastique gris', evenly(8).map((_, i) => both((s) => block(3, 3, 1, [-21 + i * 6, s * 3, 7.4], 0.3)))), 555, 187, level);
m.add(30, 2, paint('plastique gris', wire([[552, 181], [548, 170], [546, 164], [552, 163], [558, 172], [562, 176], [570, 173], [580, 169]], 2.2)), [[0, 0, 0]]);
put(30, paint('plastique clair', block(16, 12, 12, [0, 0, 0], 2)), 582, 168, turn(28));
put(16, paint('plastique noir', revolve([[0, 0.01], [0, 9], [6, 11], [14, 10], [20, 7], [21, 0.01]], 32), ring(-10, 1, 3, 7, 1, 28)), 470, 370, turn(86));
m.add(16, 2, paint('plastique noir', wire([[470, 374], [469, 392], [467, 414]], 2.6)), [[0, 0, 0]]);
put(16, paint('plastique noir', block(14, 9, 9, [0, 0, 0], 2)), 466, 419, turn(-94));
put(9, paint('caoutchouc', side([[-34, -9], [34, -13], [34, 13], [-34, 9]], -2, 2, { r: 3 }), both((s) => block(12, 34, 9, [s * 38, 0, 0], 3)), block(8, 26, 7, [16, 0, 3], 2)), 546, 428, turn(42));

// ------------------------------------------------------------------ Avertisseur et calculateur
const saucer = [[-14, 0.01], [-14, 13], [-9, 20], [-3, 26], [2, 28], [6, 27.5], [8, 24], [6, 20], [8, 16], [6, 12], [9, 8], [9, 0.01]];
put(1, paint('laqué noir', revolve(saucer, 60), 'acier', ring(-1, 4, 27, 28.6, 0.5, 60), cylinder([8, 0, 0], [12, 0, 0], 4, 24)), 218, 391, turn(-10, 58));
put(1, paint('acier sombre', side([[-18, -6], [22, -6], [22, 6], [-18, 6]], -1.2, 1.2, { r: 6, bevel: 0.4, holes: [[15, 0, 3.4], [2, 0, 3]] })), 221, 373, turn(96), -8);
put(3, paint('plastique noir', side([[-28, -26], [28, -26], [32, 0], [26, 26], [-26, 26], [-32, 0]], -14, 8, { r: 6, bevel: 3 }), evenly(7).map((_, i) => block(4, 26, 5, [-18 + i * 6, -8, 9], 1)), block(26, 20, 16, [-4, 32, -2], 4), both((s) => sleeve([s * 36, 0, -8], [s * 36, 0, 6], 3.6, 9, 28, 1)), 'plastique clair', block(30, 12, 1, [0, 12, 8.6], 2)), 281, 417, turn(16));
const screw8 = paint('acier', hexScrew(8, 20, 9));
m.add(2, 1, screw8, [at(222, 367, 2), [201, 384], turn(0, 90)], [at(296, 413, 10), [333, 421], turn(0, 90)], [at(268, 423, 10), [314, 431], turn(0, 90)]);

// ------------------------------------------------------------------ Faisceau principal
const loom = [
  [[[374, 342], [381, 334], [388, 340], [402, 330], [411, 318], [411, 303], [420, 290], [424, 275], [430, 264], [445, 258], [470, 256], [484, 252]], 4.6],
  [[[412, 302], [421, 298], [426, 284], [430, 268], [440, 258], [456, 249], [464, 235], [470, 223]], 3.4], [[[455, 251], [444, 250], [440, 242], [439, 233], [434, 228]], 2.4],
  [[[482, 253], [488, 243], [492, 228]], 1.8], [[[482, 253], [491, 243], [497, 231]], 1.8], [[[482, 253], [494, 244], [502, 234]], 1.8], [[[483, 253], [497, 246], [507, 238]], 1.8], [[[482, 253], [483, 243], [484, 236]], 2],
  [[[430, 268], [427, 260], [420, 254]], 2.8], [[[421, 288], [417, 277], [412, 271]], 2.4],
  [[[428, 274], [433, 284], [440, 290], [455, 284], [468, 285], [482, 291]], 3], [[[440, 289], [447, 275], [457, 270], [478, 272], [496, 276]], 2.8], [[[456, 284], [472, 288], [484, 296]], 2], [[[478, 272], [490, 280], [498, 284]], 2],
  [[[411, 306], [418, 316], [428, 326], [440, 322], [453, 317]], 3.2], [[[428, 326], [431, 332], [434, 338]], 2.6], [[[428, 326], [426, 336], [425, 344]], 2.2], [[[438, 323], [444, 326], [448, 328]], 2], [[[440, 322], [446, 315], [453, 313]], 2],
  [[[402, 330], [409, 331], [413, 337]], 2.4], [[[402, 331], [395, 343], [392, 357]], 3], [[[394, 346], [389, 349], [385, 351]], 2], [[[392, 357], [398, 362], [405, 363]], 2], [[[392, 357], [396, 363], [398, 369]], 2]
];
m.add(19, 2, paint('plastique noir', loom.map(([list, r], i) => wire(list, r, (i % 3) * 3))), [[0, 0, 0]]);
const plug = (l, h) => paint('plastique noir', block(l, h, 10, [0, 0, 0], 2), block(l * 0.3, h * 1.25, 11, [-l * 0.25, 0, 0], 1.5), 'plastique clair', block(2, h * 0.7, 6, [l / 2, 0, 0], 0.8));
const [small, large] = [plug(16, 10), plug(24, 17)];
m.add(19, 2, small, ...[[433, 226, 130], [430, 235, 190], [493, 225, 65], [498, 229, 60], [504, 232, 50], [510, 236, 35], [484, 234, 90], [411, 269, 140], [484, 291, -15], [486, 297, -30], [499, 276, 0], [501, 285, -10], [455, 317, 20], [450, 329, -20], [455, 312, 10], [425, 346, -100], [413, 339, -80], [386, 351, 170], [407, 364, -15], [399, 371, -80], [392, 361, -95]].map(([x, y, a]) => [at(x, y, 3), undefined, turn(a)]));
m.add(19, 2, large, ...[[499, 249, 5], [419, 252, 130], [434, 341, -70], [372, 342, 190], [480, 288, 200]].map(([x, y, a]) => [at(x, y, 3), undefined, turn(a)]));
put(19, paint('cuivre', ring(-1, 1, 3, 7, 0.3, 24).rotateY(Math.PI / 2)), 471, 220, turn(60));

// ------------------------------------------------------------------ Câble d'ouverture de selle
m.add(17, 2, paint('acier sombre', wire([[660, 311], [668, 315], [680, 322], [685, 333], [680, 350], [670, 370], [662, 390]], 1.4), 'plastique noir', wire([[666, 314], [680, 321], [685, 333], [680, 350], [671, 368]], 4.2), ribbed([[668, 315], [674, 318]].map(([x, y]) => at(x, y)), 6, 4, 2), ribbed([[668, 374], [664, 382]].map(([x, y]) => at(x, y)), 6, 4, 2)), [[0, 0, 0]]);
put(17, paint('acier', cylinder([0, 0, -6], [0, 0, 6], 5, 24)), 657, 310, level);
put(17, paint('acier', cylinder([0, 0, -6], [0, 0, 6], 5, 24)), 660, 393, level);

// ------------------------------------------------------------------ Jeu de serrures
put(35, paint('laqué noir', cylinder([-34, 0, 0], [-4, 0, 0], 17, 44, 2), cylinder([-4, 0, 0], [34, 0, 0], 12, 40, 2), block(20, 52, 12, [-10, 0, -8], 6, 2), block(22, 16, 16, [-26, 20, 4], 3), 'acier', cylinder([34, 0, 0], [36, 0, 0], 9.5, 36, 0.6), 'plastique noir', block(1, 9, 2.4, [36.4, 0, 0], 0.4)), 553, 292, turn(62, 25));
m.add(15, 1, paint('acier', socketScrew(8, 16)), [at(541, 303, -4), [520, 343], turn(-118)], [at(565, 296, -4), [532, 345], turn(-118)]);
put(38, paint('acier sombre', block(30, 24, 20, [0, 0, 0], 4), block(12, 32, 14, [10, 0, 0], 3), 'acier', cylinder([-28, 4, 2], [-14, 4, 2], 8, 32, 1), cylinder([10, -4, 10], [10, -4, 16], 5, 24)), 581, 302, turn(-14));
put(37, paint('acier', block(42, 5, 24, [0, 6, 0], 3), block(46, 5, 28, [0, -5, 0], 3), block(20, 10, 14, [0, 0, 0], 2)), 597, 284, turn(-6, 0));
m.add(14, 1, paint('acier', hexScrew(6, 25, 7)), [at(592, 281, 5), [594, 258], turn(90)], [at(602, 281, 5), [603, 259], turn(90)]);
put(36, paint('laqué noir', revolve([[-22, 0.01], [-22, 16], [-8, 18], [-8, 28], [-3, 34], [3, 35], [7, 32], [8, 27], [6, 24], [6, 0.01]], 60), 'acier', ring(5.6, 8.4, 9, 13, 0.6, 40), cylinder([6, 0, 0], [9, 0, 0], 8, 32), 'plastique noir', block(1, 9, 2.2, [9.4, 0, 0], 0.4), 'acier', evenly(6).map((a) => cylinder([6, 21, 0], [9, 21, 0], 2.4, 16).rotateX(a))), 612, 302, turn(72, 38));
put(34, paint('laqué noir', side([[-38, -4], [-14, -8], [-6, -4], [-6, 4], [-14, 8], [-36, 6]], -3.4, 3.4, { r: 3, bevel: 1.4, holes: [[-31, 0, 3]] }), 'acier', side([[-7, -3.6], [36, -3.6], [40, 0], [36, 3.6], [-7, 3.6]], -1.1, 1.1, { r: 0.6, bevel: 0.3 }), 'acier sombre', block(34, 1.4, 2.6, [18, 0, 0], 0.4)), 577, 319, turn(14));

await m.write();
