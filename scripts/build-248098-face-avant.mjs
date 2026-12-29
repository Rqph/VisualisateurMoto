// Face avant : bec, conduits d'air, lames latérales et clignotants, dessin 248098. Usage : node scripts/build-248098-face-avant.mjs
//
// Contours relevés sur la vue de profil ; largeur et galbe estimés (voir bike-body.mjs). Solides taillés dans Sculta.
import { blend, contours, deck, decal, dish, flankWidth, near, plate, ridge, rolled, sieve, spot } from './bike-body.mjs';
import { indicator, lug, onSide } from './fairing-shapes.mjs';
import { assembly, block, clipNut, cylinder, flangedBush, grommet, hexScrew, paint, panScrew, turned, washer } from './model-shapes.mjs';

const m = assembly({ file: 'face-avant-retroviseur-248098', name: 'face-avant', stages: 4, scale: 2.1, depth: 0.2, yaw: -95, anchor: { px: [282, 250], at: [1420, 880, 0] } });

// ------------------------------------------------------------------ Bec central : deux bras sous les lames, un dessus à arête
const { blade, beak, duct, mouth, gill } = contours;
const beakDepth = blend(rolled(beak, flankWidth, 4, 16), ridge([[1696, 864], [1610, 890], [1470, 879]], 5, 14));
const beakSide = plate(beak, beakDepth, { r: 5 });
const wide = (x, y, trim = 1) => Math.max(8, flankWidth(x, y) - trim);
// Milieu de la rangée, puis son bord, qui passe juste sous la lame.
const snout = deck([[1716, 838, 1708, 838, 18], [1712, 866, 1700, 862, 24], [1700, 902, 1690, 890, wide(1690, 890)], [1668, 934, 1654, 910, wide(1654, 910)], [1628, 968, 1612, 930, wide(1612, 930)], [1572, 1002, 1552, 956, wide(1552, 956, 4)], [1524, 1032, 1500, 984, wide(1500, 984, 4)]], 3.2, { power: 1.7 });
const belly = deck([[1712, 836, 1706, 836, 18], [1660, 852, 1652, 850, wide(1652, 850, 3)], [1590, 868, 1580, 868, wide(1580, 868, 3)], [1540, 872, 1532, 874, wide(1532, 874, 3)]], 3, { power: 2 });
m.add(1, 4, paint('plastique noir', snout, belly, [1, -1].flatMap((s) => [onSide(beakSide, s), lug([1420, 882, wide(1420, 882, 7)], s), block(26, 34, 6, [1530, 960, s * 34], 4)]), block(8, 30, 74, [1524, 950, 0], 4)), []);

// ------------------------------------------------------------------ Panneaux latéraux
const stripe = [[1240, 1052], [1300, 1036], [1400, 1008], [1500, 973], [1590, 934]];
const bladeDepth = blend(rolled(blade, (x, y) => flankWidth(x, y) + 3, 6, 26), ridge(stripe, -3.5, 13), ridge([[1060, 1036], [1150, 1066], [1210, 1088], [1300, 1062], [1400, 1026], [1500, 984]], 5, 26));
const bladePanel = plate(blade, bladeDepth, { r: 7, screws: [near(blade, 5), near(blade, 10)] });
const ductDepth = blend(rolled(duct, (x, y) => flankWidth(x, y) - 7, 3, 14), dish(mouth.map(([x, y]) => [1396 + (x - 1396) * 1.22, 948 + (y - 948) * 1.3]), 10, 18));
const ductPanel = plate(duct, ductDepth, { r: 5, holes: [mouth], screws: [near(duct, 5), near(duct, 8), near(duct, 1)] });
const gillDepth = blend((x, y) => flankWidth(x, y) + 1, dish(gill, 7, 9));
const gillPanel = plate(gill, gillDepth, { r: 7, holes: [[[1642, 874], [1684, 861], [1680, 876], [1644, 898]]] });
const net = sieve(mouth.map(([x, y]) => [1396 + (x - 1396) * 1.12, 948 + (y - 948) * 1.12]), (x, y) => flankWidth(x, y) - 21);
const sticker = decal([[1262, 1040], [1300, 1030], [1400, 1001], [1496, 966], [1560, 938], [1500, 955], [1400, 986.5], [1300, 1017]], bladeDepth);
const mark = decal([[1604, 897], [1654, 881], [1672, 887], [1622, 916]], beakDepth);
for (const [s, px] of [
  [1, { 13: [86, 184], 8: [134, 218], 18: [156, 360], 11: [149, 219], 23: [48, 143], 21: [127, 313], 16: [170, 134], 14: [199, 137] }],
  [-1, { 12: [595, 252], 7: [440, 250], 17: [256, 375], 10: [372, 234], 22: [606, 274], 20: [147, 319], 15: [430, 153], 14: [399, 151] }]
]) {
  const put = (part, stage, material, geometry) => m.add(part, stage, paint(material, onSide(geometry, s)), [[], px[part]]);
  put(s > 0 ? 13 : 12, 2, 'peinture rouge', bladePanel);
  put(s > 0 ? 8 : 7, 3, 'plastique noir', ductPanel);
  put(s > 0 ? 18 : 17, 3, 'plastique noir', gillPanel);
  put(s > 0 ? 11 : 10, 2, 'acier sombre', net);
  put(s > 0 ? 23 : 22, 1, 'laqué noir', sticker);
  put(s > 0 ? 21 : 20, 1, 'plastique gris', mark);
  const out = [0.1, 0, s];
  m.add(s > 0 ? 16 : 15, 2, indicator(), [[1236, 1074, s * (flankWidth(1236, 1074) + 38)], px[s > 0 ? 16 : 15], out]);
  m.add(14, 2, paint('acier', washer(6, 11, 2)), [[1236, 1074, s * (flankWidth(1236, 1074) + 3)], px[14], out]);
}

// ------------------------------------------------------------------ Fixations, posées sur le bord des panneaux
const on = { blade: [blade, bladeDepth], duct: [duct, ductDepth], intake: [gill, gillDepth], beak: [beak, beakDepth] };
const fix = (name, i, s, lift = 0) => spot(on[name], i, s, lift);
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
