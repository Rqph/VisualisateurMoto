// Face avant : bec, conduits d'air, lames latérales et clignotants, dessin 248098. Usage : node scripts/build-248098-face-avant.mjs
//
// Contours relevés sur le dessin ; profondeur et galbe approchés, positions sur la moto estimées (voir fairing-shapes.mjs).
import { blend, crease, indicator, lug, onSide, panel, pin, pocket, tracer } from './fairing-shapes.mjs';
import { assembly, clipNut, cylinder, grommet, hexScrew, paint, panScrew, flangedBush, block, turned, washer } from './model-shapes.mjs';

const S = 2;
const m = assembly({ file: 'face-avant-retroviseur-248098', name: 'face-avant', stages: 4, scale: 2.1, depth: 0.2, yaw: -95, anchor: { px: [282, 250], at: [1420, 880, 0] } });
const trace = tracer(S);
const right = [0, 0, 1];
const left = [0, 0, -1];

// ------------------------------------------------------------------ Bec central : deux moitiés jointes sur l'axe de la moto
const nose = (list) => trace(list, [206, 318], [1590, 740], 0.42);
const ridge = nose([[206, 319], [211, 272], [226, 208]]);
const centre = (y) => { const [a, b, c] = ridge; const [p, q] = y < b[1] ? [a, b] : [b, c]; return p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]); };
const beak = blend((x, y) => Math.max(0, (centre(y) - x) * 0.42 + Math.min(16, Math.max(0, centre(y) - x) * 0.5)), crease(nose([[222, 318], [232, 280], [262, 246], [330, 196], [366, 168]]), 7, 16), pocket(nose([[222, 266], [230, 234], [246, 244], [240, 262]]), 8, 10), pocket(nose([[318, 232], [340, 212], [344, 224], [326, 238]]), 10, 8));
const half = panel(nose([[206, 319, 0], [224, 318], [232, 292], [246, 274], [256, 274], [262, 284], [256, 306], [304, 283], [303, 264], [296, 252], [318, 238], [334, 232], [342, 218], [374, 187], [366, 165], [350, 178], [324, 202], [296, 221], [262, 229], [226, 208, 0], [211, 272, 0]]), beak, { r: 7 });
m.add(1, 4, paint('peinture rouge', [1, -1].map((s) => onSide(half, s)), 'plastique noir', [1, -1].flatMap((s) => [lug([1300, 930, 140], s), lug([1384, 800, 96], s), block(26, 34, 6, [1530, 960, s * 34], 4)]), block(8, 30, 70, [1524, 948, 0], 4)), []);

// ------------------------------------------------------------------ Panneaux latéraux
const blade = (list) => trace(list, [506, 306], [1500, 800]);
const bladeForm = (x) => 70 + (1500 - x) * 0.24;
const bladeLine = blade([[506, 307], [516, 290], [560, 244], [598, 207], [600, 197], [610, 201], [637, 207], [644, 203], [666, 204], [672, 209], [684, 219], [672, 230], [636, 230], [624, 235], [572, 266], [556, 282], [538, 291], [521, 306]]);
const bladeDepth = blend((x) => bladeForm(x), crease(blade([[520, 290], [570, 262], [630, 224], [676, 216]]), 9, 22), pocket(blade([[596, 230], [612, 208], [636, 210], [622, 224]]), 7, 8));
const bladePanel = panel(bladeLine, bladeDepth, { r: 5 });
const ductAt = (list) => trace(list, [366, 284], [1450, 810]);
const ductLine = ductAt([[367, 284], [372, 262], [380, 262], [402, 255], [432, 228], [430, 217], [444, 222], [480, 204], [512, 203], [514, 222], [500, 241], [503, 259], [488, 268], [488, 284], [468, 300], [450, 300], [444, 290], [402, 292], [378, 295]]);
const mesh = ductAt([[416, 258], [450, 242], [466, 254], [454, 274], [420, 271]]);
const ductDepth = blend((x) => 58 + (1450 - x) * 0.22, pocket(ductAt([[410, 260], [450, 236], [472, 252], [457, 280], [416, 276]]), 12, 8), pocket(ductAt([[456, 290], [470, 256], [484, 222], [506, 226], [490, 262], [472, 296]]), 18, 9), crease(ductAt([[384, 268], [430, 240], [478, 210]]), 8, 14));
const duct = panel(ductLine, ductDepth, { r: 5, holes: [mesh] });
const intakeAt = (list) => trace(list, [229, 401], [1490, 700]);
const intakeLine = intakeAt([[229, 401], [238, 368], [252, 351], [264, 353], [276, 350], [282, 364], [280, 383], [236, 398]]);
const intakeDepth = blend((x) => 50 + (1490 - x) * 0.4, pocket(intakeAt([[238, 388], [246, 370], [262, 356], [278, 362], [274, 378], [246, 392]]), 16, 9));
const intake = panel(intakeLine, intakeDepth, { r: 5, holes: [intakeAt([[245, 384], [252, 371], [264, 361], [273, 365], [269, 376]])] });
const net = panel(mesh, (x) => 45 + (1450 - x) * 0.22, { r: 4, thickness: 1.5, coarse: 200 });
const flash = (list) => trace(list, [563, 296], [1460, 812]);
const sticker = panel(flash([[563, 296], [606, 266], [617, 258], [624, 260], [646, 252], [632, 262], [572, 296]]), (x) => 71 + (1500 - x) * 0.24 + 5, { r: 1, thickness: 0.8, coarse: 200 });
const mark = panel([[1552, 800], [1520, 850], [1490, 862], [1520, 822]], (x) => (1590 - x) * 0.42 + 22, { r: 3, thickness: 0.8, coarse: 200 });
for (const [s, px] of [
  [1, { 13: [86, 184], 8: [134, 218], 18: [156, 360], 11: [149, 219], 23: [48, 143], 21: [127, 313], 16: [170, 134], 14: [199, 137] }],
  [-1, { 12: [595, 252], 7: [440, 250], 17: [256, 375], 10: [372, 234], 22: [606, 274], 20: [147, 319], 15: [430, 153], 14: [399, 151] }]
]) {
  const put = (part, stage, material, geometry) => m.add(part, stage, paint(material, onSide(geometry, s)), [[], px[part]]);
  put(s > 0 ? 13 : 12, 2, 'peinture rouge', bladePanel);
  put(s > 0 ? 8 : 7, 3, 'plastique noir', duct);
  put(s > 0 ? 18 : 17, 3, 'plastique noir', intake);
  put(s > 0 ? 11 : 10, 2, 'acier sombre', net);
  put(s > 0 ? 23 : 22, 1, 'laqué noir', sticker);
  put(s > 0 ? 21 : 20, 1, 'plastique gris', mark);
  const out = [0.1, 0, s];
  m.add(s > 0 ? 16 : 15, 2, indicator(), [[1170, 905, s * 186], px[s > 0 ? 16 : 15], out]);
  m.add(14, 2, paint('acier', washer(6, 11, 2)), [[1170, 905, s * 150], px[14], out]);
}

// ------------------------------------------------------------------ Fixations, posées sur le bord des panneaux
const beakLine = nose([[206, 319], [224, 318], [304, 283], [296, 252], [342, 218], [374, 187], [366, 165], [324, 202], [262, 229]]);
const on = { blade: [bladeLine, bladeDepth], duct: [ductLine, ductDepth], intake: [intakeLine, intakeDepth], beak: [beakLine, beak] };
const fix = (name, i, s, lift = 0) => pin(...on[name], i, s, { lift });
const outward = (s) => [0.15, 0, s];
const silent = [['duct', 0, 1, [[62, 230], [76, 231], [91, 232]]], ['beak', 2, 1, [[156, 242], [171, 244], [185, 246]]], ['beak', 2, -1, [[344, 260], [329, 258], [314, 257]]], ['duct', 9, -1, [[556, 174], [541, 172], [524, 170]]]];
m.add(2, 1, paint('acier', hexScrew(6, 25, 7)), ...silent.map(([name, i, s, px]) => [fix(name, i, s, 9), px[0], outward(s)]));
m.add(3, 1, paint('acier', flangedBush(3.4, 5, 14, 11, 1.8)), ...silent.map(([name, i, s, px]) => [fix(name, i, s, 7), px[1], outward(s)]));
m.add(4, 2, paint('caoutchouc', grommet(5.4, 13, 16)), ...silent.map(([name, i, s, px]) => [fix(name, i, s, -2), px[2], outward(s)]));
m.add(5, 1, paint('acier', panScrew(5, 12)), ...[
  ['blade', 5, 1, [60, 155]], ['blade', 10, 1, [85, 252]], ['duct', 5, 1, [127, 243]], ['duct', 8, 1, [161, 195]],
  ['duct', 5, -1, [412, 221]], ['duct', 1, -1, [347, 276]], ['duct', 17, -1, [430, 292]], ['blade', 10, -1, [699, 223]]
].map(([name, i, s, px]) => [fix(name, i, s, 1), px, outward(s)]));
const upright = turned([1, 0, 0], [0, 0, 1]);
m.add(6, 2, paint('acier', clipNut(5, 16, 12)), ...[
  ['blade', 4, 1, [98, 119]], ['blade', 1, 1, [69, 236]], ['blade', 13, 1, [98, 187]], ['blade', 8, 1, [131, 163]], ['duct', 9, 1, [141, 166]], ['duct', 15, 1, [146, 261]], ['intake', 3, 1, [162, 325]],
  ['beak', 6, 1, [256, 147]], ['beak', 5, 1, [259, 159]], ['beak', 7, 1, [267, 180]], ['intake', 3, -1, [251, 339]], ['beak', 7, -1, [318, 182]], ['beak', 6, -1, [341, 159]], ['beak', 5, -1, [402, 188]],
  ['duct', 0, -1, [334, 281]], ['duct', 8, -1, [525, 207]], ['blade', 8, -1, [551, 205]], ['duct', 11, -1, [546, 238]], ['duct', 14, -1, [500, 287]], ['blade', 4, -1, [589, 200]]
].map(([name, i, s, px]) => [fix(name, i, s, -4), px, upright]));
m.add(9, 1, paint('acier', cylinder([-13, 0, 0], [0, 0, 0], 2.1, 16, 1.2), cylinder([0, 0, 0], [2.4, 0, 0], 4.4, 20, 0.8)), ...[
  ['duct', 7, 1, [167, 217]], ['duct', 16, 1, [177, 218]], ['intake', 6, 1, [145, 385]], ['duct', 3, -1, [348, 220]], ['duct', 16, -1, [374, 217]], ['intake', 6, -1, [264, 401]]
].map(([name, i, s, px]) => [fix(name, i, s, 1), px, outward(s)]));
m.add(19, 1, paint('acier', panScrew(5, 16)), ...[[1, [187, 391]], [-1, [285, 398]]].map(([s, px]) => [fix('intake', 2, s, 1), px, outward(s)]));

await m.write();
