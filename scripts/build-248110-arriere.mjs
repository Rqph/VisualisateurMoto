// Coque arrière, selles et caches, dessin 248110. Usage : node scripts/build-248110-arriere.mjs
//
// Contours relevés sur le dessin ; profondeur et galbe approchés, positions sur la moto estimées (voir fairing-shapes.mjs).
import { evenly } from './model-kit.mjs';
import { blend, crease, indicator, onSide, panel, pin, pocket, tracer } from './fairing-shapes.mjs';
import {
  assembly, block, clipNut, flangedBush, front, grommet, hexScrew, loft, paint, panScrew, shell, side, socketScrew, stack, top, turned, washer
} from './model-shapes.mjs';

const m = assembly({ file: 'tail-guard-248110', name: 'arriere', stages: 5, scale: 2.7, depth: 0.2, yaw: -95, anchor: { px: [330, 285], at: [430, 830, 0] } });
const trace = tracer(2.7);
const outward = (s) => [0, 0.1, s];
const up = [0, 1, 0];
const down = [0, -1, 0];

// ------------------------------------------------------------------ Selles
m.add(21, 3, paint('laqué noir', loft([[652, 846, 0, 16, 44, 3], [628, 838, 0, 34, 74, 3], [560, 828, 0, 46, 96, 2.8], [460, 828, 0, 50, 124, 2.8], [360, 844, 0, 54, 142, 2.8], [290, 868, 0, 56, 138, 2.8], [250, 886, 0, 42, 118, 3], [238, 890, 0, 20, 96, 3]], { around: 56, steps: 7 }),
  'plastique noir', top([[610, -62], [470, -96], [300, -118], [270, -90], [270, 90], [300, 118], [470, 96], [610, 62]], 776, 786, { r: 30, bevel: 3 }), 'mousse', loft([[560, 866, 0, 10, 62, 3], [440, 868, 0, 14, 92, 3], [320, 888, 0, 14, 104, 3], [286, 904, 0, 8, 90, 3]], { around: 44 })), []);
m.add(22, 2, paint('laqué noir', loft([[262, 916, 0, 18, 70, 3], [244, 922, 0, 38, 104, 3], [180, 936, 0, 46, 126, 2.8], [60, 956, 0, 48, 124, 2.8], [-30, 964, 0, 38, 104, 2.8], [-58, 960, 0, 16, 78, 3]], { around: 56, steps: 7 }), 'plastique noir', top([[230, -76], [20, -96], [-30, -60], [-30, 60], [20, 96], [230, 76]], 886, 896, { r: 24, bevel: 3 })), [[], [373, 180]]);
m.add(23, 1, paint('acier', hexScrew(6, 14, 8)), [[250, 852, 60], [330, 227], up], [[250, 852, -60], [360, 232], up]);

// ------------------------------------------------------------------ Panneaux latéraux
const tailAt = (list) => trace(list, [92, 268], [600, 770]);
const tailLine = tailAt([[91, 268], [99, 249], [112, 224], [119, 206], [140, 191], [164, 178], [182, 170], [190, 174], [162, 189], [134, 206], [125, 228], [111, 250], [130, 264], [118, 276], [98, 272]]);
const tailDepth = blend((x) => 146 - (600 - x) * 0.14, crease(tailAt([[98, 262], [116, 226], [126, 206], [180, 173]]), 8, 16));
const lowerAt = (list) => trace(list, [182, 262], [580, 752]);
const lowerLine = lowerAt([[181, 263], [188, 240], [196, 214], [206, 206], [240, 186], [282, 172], [289, 180], [284, 190], [262, 202], [226, 222], [214, 240], [196, 268]]);
const lowerDepth = blend((x) => 128 - (580 - x) * 0.13, pocket(lowerAt([[232, 200], [256, 188], [260, 196], [240, 208]]), 14, 7), pocket(lowerAt([[196, 236], [204, 214], [214, 216], [204, 240]]), 10, 7), crease(lowerAt([[192, 258], [210, 220], [270, 184]]), 6, 12));
const kneeAt = (list) => trace(list, [64, 262], [668, 762]);
const kneeLine = kneeAt([[63, 262], [68, 259], [84, 264], [82, 272], [87, 280], [78, 288], [79, 301], [72, 304], [67, 290]]);
const kneeDepth = blend((x) => 138 + (668 - x) * 0.05, pocket(kneeAt([[70, 266], [80, 268], [78, 276], [72, 274]]), 10, 6), crease(kneeAt([[66, 270], [74, 286], [76, 300]]), 7, 9));
const shoeAt = (list) => trace(list, [164, 368], [660, 700]);
const shoeLine = shoeAt([[162, 368], [163, 350], [168, 336], [174, 333], [182, 344], [184, 362], [180, 366]]);
const shoeDepth = blend((x) => 122 + (660 - x) * 0.05, pocket(shoeAt([[166, 362], [168, 350], [180, 350], [181, 362]]), 12, 6));
const heelAt = (list) => trace(list, [212, 440], [610, 440]);
const heelLine = heelAt([[210, 440], [211, 412], [224, 405], [229, 408], [222, 432], [215, 441]]);
const heelDepth = blend(() => 142, pocket(heelAt([[213, 434], [214, 416], [222, 412], [217, 432]]), 7, 6));
const on = { tail: [tailLine, tailDepth], lower: [lowerLine, lowerDepth], knee: [kneeLine, kneeDepth], shoe: [shoeLine, shoeDepth], heel: [heelLine, heelDepth] };
const fix = (name, i, s, lift = 0) => pin(...on[name], i, s, { lift });
const skin = Object.fromEntries(Object.entries(on).map(([name, [line, form]]) => [name, panel(line, form, { r: 6 })]));
const bandAt = (list) => trace(list, [92, 185], [560, 800]);
const band = panel(bandAt([[90, 185], [92, 152], [130, 104], [136, 114], [100, 160], [93, 185]]), (x) => 158 - (600 - x) * 0.14, { r: 1, thickness: 0.8, coarse: 200 });
const tip = panel(bandAt([[122, 116], [130, 105], [135, 114], [127, 124]]), (x) => 159.5 - (600 - x) * 0.14, { r: 1, thickness: 0.8, coarse: 200 });
for (const [s, px] of [
  [1, { tail: [7, 138, 222], lower: [12, 235, 220], knee: [2, 75, 281], shoe: [25, 201, 350], heel: [28, 220, 423], band: [18, 114, 145], lamp: [15, 211, 181], ring: [236, 183] }],
  [-1, { tail: [6, 517, 252], lower: [11, 460, 238], knee: [1, 541, 320], shoe: [24, 340, 362], heel: [27, 308, 431], band: [20, 607, 240], lamp: [14, 520, 203], ring: [498, 203] }]
]) {
  m.add(px.tail[0], 2, paint('peinture rouge', onSide(skin.tail, s)), [[], px.tail.slice(1)]);
  for (const [name, stage] of [['lower', 3], ['knee', 1], ['shoe', 3], ['heel', 2]]) m.add(px[name][0], stage, paint('plastique noir', onSide(skin[name], s)), [[], px[name].slice(1)]);
  m.add(px.band[0], 1, paint('rouge', onSide(band, s), 'laqué noir', onSide(tip, s)), [[], px.band.slice(1)]);
  const at = (z) => [80, 905, s * z];
  m.add(px.lamp[0], 2, indicator(), [at(112), px.lamp.slice(1), [-0.1, 0, s]]);
  m.add(13, 2, paint('acier', washer(6, 11, 2)), [at(76), px.ring, [-0.1, 0, s]]);
}

// ------------------------------------------------------------------ Dosseret central et feu : deux coques superposées
// De gauche à droite : z croissant ; de l'arrière vers l'avant : la face extérieure est vers le haut.
const cowl = (rows, thickness, options) => shell(rows.map(([x, y, w, drop]) => [-1, -0.75, -0.35, 0, 0.35, 0.75, 1].map((t) => [x + 10 * t * t, y - drop * Math.abs(t) ** 3, t * w])), thickness, { steps: 5, ...options });
m.add(16, 1, paint('plastique noir', cowl([[-262, 978, 50, 18], [-236, 992, 84, 30], [-170, 1002, 98, 26], [-90, 1000, 92, 18], [-30, 990, 60, 8], [0, 982, 26, 2]], 3, { cut: (u, v) => v > 0.12 && v < 0.34 && Math.abs(u - 0.5) < 0.16 })), [[], [296, 82]]);
m.add(17, 2, paint('plastique noir', cowl([[-256, 936, 60, 24], [-240, 962, 92, 34], [-170, 982, 104, 34], [-80, 982, 100, 30], [-10, 968, 70, 18], [34, 950, 34, 6]], 3), [-1, 1].map((s) => side([[-250, 940], [-150, 960], [-160, 910], [-226, 888]], s * 84 - 2, s * 84 + 2, { r: 12 })), 'rouge', side([[-258, 916], [-242, 916], [-238, 944], [-252, 944]], -54, 54, { r: 4 })), [[], [288, 127]]);
m.add(29, 1, paint('laqué noir', top([[-10, -32], [10, -32], [10, 32], [-10, 32]], 0, 0.8, { r: 2, bevel: 0.2 }), 'plastique gris', evenly(5).map((_, i) => block(9, 0.6, 5, [0, 1, -20 + i * 10], 1))), [[-205, 1001, 0], [373, 70]]);

// ------------------------------------------------------------------ Bac avant, protection moteur
m.add(26, 4, paint('plastique noir', front([[-52, -112], [44, -104], [50, -40], [30, -34], [30, 20], [46, 26], [40, 104], [-52, 112]], -2, 2, { r: 8, bevel: 0.8 }), [-1, 1].map((s) => side([[-40, -50], [2, -50], [2, 42], [-30, 36]], s * 108 - 2, s * 108 + 2, { r: 10 })), block(38, 4, 200, [-20, -52, 0], 4)), [[640, 690, 0], [269, 364]]);
const tray = [[-130, -58], [60, -84], [128, -62], [128, 62], [60, 84], [-130, 58]];
m.add(33, 4, paint('acier sombre', stack(tray, [[0, 0.8, 0.72], [2, 0.82, 0.76], [34, 1], [34, 0.975], [5, 0.8, 0.72], [4, 0.78, 0.7]], { r: 16 }), evenly(4).map((_, i) => block(120, 5, 6, [-10, 6, -36 + i * 24], 2))), [[820, 232, 0], [497, 419]]);
m.add(34, 3, paint('acier', top([[-60, -14], [60, -14], [60, 14], [-60, 14]], 0, 3, { r: 6, holes: [[-48, 0, 3.4], [48, 0, 3.4]] }), front([[0, -18], [44, -18], [44, 18], [0, 18]], -1.5, 1.5, { r: 5, holes: [[32, -10, 3.4], [32, 10, 3.4], [16, 0, 6]] })), [[820, 268, 0], [520, 392]]);
const corners = [[752, 44], [752, -44], [890, 50], [890, -50]];
const by = (y, list) => corners.map(([x, z], i) => [[x, y, z], list[i]]);
const flat = turned([1, 0, 0], [0, 0, 1]);
m.add(35, 2, paint('acier', clipNut(6, 18, 13)), ...by(280, [[466, 395], [493, 399], [509, 386], [536, 390]]).map(([at, px]) => [at, px, flat]));
m.add(5, 2, paint('caoutchouc', grommet(4, 9, 10)), ...by(268, [[466, 404], [492, 408], [508, 406], [534, 409]]).map(([at, px]) => [at, px, up]), ...[[5, 1, [57, 293]], [7, 1, [62, 306]], [5, -1, [519, 326]], [7, -1, [524, 343]]].map(([i, s, px]) => [fix('knee', i, s, -7), px, outward(s)]));
m.add(32, 1, paint('acier', flangedBush(3.3, 4.6, 12, 9)), ...by(230, [[464, 429], [489, 433], [506, 430], [531, 433]]).map(([at, px]) => [at, px, down]));
m.add(31, 1, paint('acier', socketScrew(6, 20)), ...by(228, [[463, 438], [490, 442], [507, 440], [532, 442]]).map(([at, px]) => [at, px, down]));

// ------------------------------------------------------------------ Visserie des panneaux
const silent = [['tail', 6, 1, [[180, 125], [181, 139], [183, 151]]], ['tail', 11, 1, [[105, 194], [106, 206], [107, 218]]], ['tail', 11, -1, [[482, 256], [482, 267], [482, 279]]], ['tail', 6, -1, [[542, 172], [543, 184], [544, 195]]]];
m.add(8, 1, paint('acier', hexScrew(6, 25, 7)), ...silent.map(([n, i, s, px]) => [fix(n, i, s, 9), px[0], outward(s)]));
m.add(9, 1, paint('acier', flangedBush(3.4, 5, 14, 11, 1.8)), ...silent.map(([n, i, s, px]) => [fix(n, i, s, 7), px[1], outward(s)]));
m.add(10, 2, paint('caoutchouc', grommet(5.4, 13, 16)), ...silent.map(([n, i, s, px]) => [fix(n, i, s, -2), px[2], outward(s)]));
m.add(3, 1, paint('acier', panScrew(5, 12)), ...[
  ['knee', 1, 1, [47, 271]], ['lower', 6, 1, [250, 113]], ['lower', 0, 1, [195, 293]], ['lower', 11, 1, [220, 258]], ['lower', 8, 1, [263, 252]], ['lower', 9, 1, [251, 218]], ['lower', 7, 1, [294, 196]], ['shoe', 1, 1, [186, 347]], ['shoe', 0, 1, [180, 355]],
  ['shoe', 1, -1, [367, 372]], ['shoe', 0, -1, [376, 370]], ['lower', 6, -1, [478, 175]], ['lower', 5, -1, [453, 215]], ['lower', 3, -1, [441, 236]], ['lower', 0, -1, [422, 278]], ['lower', 11, -1, [437, 299]], ['lower', 8, -1, [476, 230]], ['knee', 1, -1, [566, 310]]
].map(([n, i, s, px]) => [fix(n, i, s, 1), px, outward(s)]), ...[[[-60, 966, 60], [268, 143]], [[-60, 966, -60], [294, 130]], [[-200, 962, 60], [312, 148]], [[-200, 962, -60], [324, 155]]].map(([at, px]) => [at, px, down]), [[632, 742, 74], [265, 331], up], [[632, 742, -74], [284, 333], up]);
m.add(4, 2, paint('acier', clipNut(5, 16, 12)), ...[
  ['tail', 12, 1, [136, 273]], ['tail', 9, 1, [161, 207]], ['tail', 8, 1, [164, 190]], ['tail', 11, 1, [157, 253]], ['lower', 5, 1, [249, 156]], ['lower', 5, -1, [478, 190]], ['tail', 8, -1, [505, 219]], ['tail', 9, -1, [495, 241]], ['tail', 11, -1, [449, 279]], ['tail', 0, -1, [469, 307]]
].map(([n, i, s, px]) => [fix(n, i, s, -5), px, flat]), ...[[[-60, 986, 60], [270, 104]], [[-60, 986, -60], [296, 101]], [[-200, 984, 60], [313, 98]], [[-200, 984, -60], [326, 104]], [[632, 634, 60], [256, 394]], [[632, 634, -60], [277, 398]]].map(([at, px]) => [at, px, flat]));
m.add(30, 1, paint('acier', socketScrew(6, 22)), [fix('heel', 2, 1, 1), [191, 420], outward(1)]);
m.add(19, 1, paint('acier', socketScrew(6, 20)), [fix('heel', 0, 1, 1), [195, 433], outward(1)], [fix('heel', 2, -1, 1), [331, 435], outward(-1)], [fix('heel', 0, -1, 1), [331, 445], outward(-1)]);

await m.write();
