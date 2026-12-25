// Repose-pieds avant, pédale de frein et sélecteur, dessin 248105. Usage : node scripts/build-248105-repose-pieds.mjs
//
// Le cadre du dessin n'est pas une pièce de cette vue : tout s'écarte. Formes de fonderie relevées sur le dessin, sans cote au manuel.
import { evenly, polygon, extrude } from './model-kit.mjs';
import { assembly, bent, block, circlip, cylinder, hexScrew, nut, oRing, paint, side, sleeve, socketScrew, spring, stud, top, washer } from './model-shapes.mjs';

const m = assembly({ file: 'front-footpeg-248105', name: 'repose-pieds-avant', stages: 5, scale: 1.35, depth: 0.12, yaw: -75, anchor: { px: [390, 300], at: [600, 330, 0] } });
const right = [0, 0, 1];
const left = [0, 0, -1];
const up = [0, 1, 0];
const down = [0, -1, 0];

// ------------------------------------------------------------------ Platines et repose-pieds, un par côté (s = 1 : droite)
const holder = (s) => paint('aluminium',
  side([[-16, 66], [2, 74], [14, 62], [16, 20], [44, -6], [44, -34], [16, -42], [-22, -30], [-28, -6], [-10, 10]], s * 0, s * 9, { r: 9, bevel: 2, holes: [[0, 60, 4.4], [-14, -18, 4.4], [[-2, 34], [6, 34], [6, 14], [0, 10]]] }),
  sleeve([0, 60, s * -4], [0, 60, s * 14], 4.4, 13, 32, 1.5), sleeve([-14, -18, s * -4], [-14, -18, s * 14], 4.4, 13, 32, 1.5),
  [-12, 26].map((y) => side([[-2, y - 32], [40, y - 32], [40, y - 23], [-2, y - 23]], s * 8, s * 50, { r: 3, bevel: 1.5 })), block(44, 34, 8, [20, -20, s * 11], 3), sleeve([24, -46, s * 40], [24, -36, s * 40], 4.2, 11, 28, 1), sleeve([24, -8, s * 40], [24, 2, s * 40], 4.2, 11, 28, 1)
);
const peg = (s) => {
  const teeth = (x) => Array.from({ length: 9 }, (_, i) => block(5, 9, 6, [x, 14, s * (24 + i * 10)], 1.5));
  const deck = [[-26, s * 14], [26, s * 14], [28, s * 110], [16, s * 120], [-16, s * 120], [-28, s * 110]];
  return paint('acier sombre', top(deck, -10, 10, { r: 8, bevel: 1.5, holes: [[[-19, s * 22], [19, s * 22], [20, s * 104], [12, s * 111], [-12, s * 111], [-20, s * 104]]] }), top(deck.map(([x, z]) => [x * 0.96, z]), -10, -6, { r: 8, bevel: 0.6, holes: [[0, s * 40, 2.8], [0, s * 86, 2.8]] }), teeth(-23), teeth(23),
    side([[-12, -14], [12, -14], [14, 10], [-14, 10]], s * 0, s * 18, { r: 5, bevel: 1.5 }), sleeve([0, -17, s * 4], [0, 14, s * 4], 4.2, 11, 32, 1.5));
};
const rubber = (s) => paint('caoutchouc', top([[-18, s * 24], [18, s * 24], [19, s * 103], [11, s * 109], [-11, s * 109], [-19, s * 103]], -5, 13, { r: 6, bevel: 2 }), evenly(8).map((_, i) => block(30, 5, 4, [0, 14, s * (32 + i * 10)], 1.5)), 'acier', [40, 86].map((z) => cylinder([0, -16, s * z], [0, -5, s * z], 2.5)));
const at = (s) => [600, 318, s * 152];
const axis = (s, y = 0) => [624, 298 + y, s * 192];
const px = {
  '1': { holder: [275, 318], pin: [240, 314], plate: [226, 326], peg: [322, 394], pad: [317, 359], nuts: [[306, 411], [314, 409]], ring: [367, 416], washer: [375, 423], split: [384, 431], bolts: [[263, 294], [208, 322]] },
  '-1': { holder: [574, 355], pin: [547, 341], plate: [601, 368], peg: [648, 404], pad: [657, 365], nuts: [[656, 421], [664, 420]], ring: [646, 421], washer: [658, 432], split: [667, 440], bolts: [[640, 338], [712, 381]] }
};
for (const [s, part, pegPart] of [[1, 9, 10], [-1, 1, 4]]) {
  const p = px[s];
  m.add(part, 5, holder(s), [at(s), p.holder]);
  m.add(8, 4, paint('acier', socketScrew(8, 20)), [[600, 378, s * 167], p.bolts[0], s > 0 ? right : left], [[586, 300, s * 167], p.bolts[1], s > 0 ? right : left]);
  m.add(3, 4, paint('acier', side([[-13, -11], [13, -11], [13, 11], [-13, 11]], -0.8, 0.8, { r: 2, bevel: 0.2 })), [[624, 298, s * 168.5], p.plate]);
  m.add(pegPart, 3, peg(s), [axis(s), p.peg]);
  m.add(5, 2, rubber(s), [axis(s), p.pad]);
  m.add(6, 1, paint('acier', nut(5, 5, 6)), ...[40, 86].map((z, i) => [axis(s, -11).map((v, k) => v + (k === 2 ? s * z : 0)), p.nuts[i], down]));
  m.add(2, 2, paint('acier', cylinder([-52, 0, 0], [0, 0, 0], 4, 24, 0.6), cylinder([0, 0, 0], [3, 0, 0], 6.4, 28, 0.8)), [[624, 322, s * 196], p.pin, up]);
  m.add(7, 2, paint('acier', circlip(3.6, 1, 1.8)), [[624, 277, s * 196], p.ring, up]);
  m.add(11, 1, paint('acier', washer(4.2, 8.5, 1.4)), [[624, 275, s * 196], p.washer, up]);
  m.add(12, 1, paint('acier', [-1.1, 1.1].map((k) => cylinder([-11, 0, k], [9, 0, k], 0.9, 10, 0.2)), oRing(2.2, 0.9).rotateY(Math.PI / 2).translate(11, 0, 0)), [[624, 272.6, s * 196], p.split]);
}

// ------------------------------------------------------------------ Pédale de frein, à droite
const hub = [566, 372];
m.add(16, 4, paint('laqué noir',
  bent([[hub[0] + 16, hub[1] + 16, 158], [630, 432, 168], [712, 396, 182], [768, 326, 190]], 9, { bend: 60, sides: 16 }), bent([[hub[0] + 20, hub[1] + 2, 158], [640, 404, 166], [712, 376, 180], [762, 316, 190]], 6, { bend: 60 }),
  sleeve([...hub, 144], [...hub, 172], 11, 20, 44, 2), side([[540, 366], [566, 356], [530, 336], [516, 340], [514, 352]], 152, 160, { r: 6, bevel: 1.5, holes: [[524, 346, 3.4]] }), side([[756, 338], [784, 330], [788, 304], [764, 302]], 186, 196, { r: 8, bevel: 2, holes: [[774, 318, 3.4]] }),
  side([[560, 392], [580, 390], [586, 420], [572, 424]], 150, 156, { r: 5, holes: [[578, 414, 3]] })
), [[], [213, 235]]);
m.add(13, 1, paint('acier', cylinder([-32, 0, 0], [0, 0, 0], 8.6, 32, 1), cylinder([-48, 0, 0], [-32, 0, 0], 5, 24, 0.8), cylinder([0, 0, 0], [5, 0, 0], 17, 40, 1.4), extrude(polygon(6, 9), 5, 6.4, 0.3)), [[...hub, 174], [121, 217], right]);
m.add(14, 2, paint('bronze', sleeve([-14, 0, 0], [14, 0, 0], 8.8, 11, 36, 0.6)), [[...hub, 158], [151, 221], right]);
m.add(15, 2, paint('caoutchouc', oRing(12, 1.4)), [[...hub, 171], [177, 226], right]);
m.add(20, 2, paint('acier sombre', top([[-22, -34], [20, -40], [26, 32], [-16, 36]], -4, 3, { r: 7, bevel: 1.5, holes: [[[-11, -24], [10, -28], [15, 22], [-7, 26]]] }), Array.from({ length: 6 }, (_, i) => [-20, 21].map((x) => block(5, 6, 6, [x + i * 0.8, 5, -28 + i * 11], 1.4))).flat(), bent([[-14, 0, -30], [-18, 34, -34], [6, 36, -36], [12, 0, -34]], 3.4, { bend: 12 }), sleeve([0, -6, -42], [0, -6, -28], 3.4, 8, 24, 1)), [[776, 322, 236], [124, 263]]);
m.add(19, 1, paint('acier', socketScrew(6, 25)), [[774, 318, 200], [73, 253], right], [[524, 346, 163], [216, 230], right]);
m.add(21, 3, paint('acier', nut(6, 6, 7)), [[774, 318, 185], [190, 274], left], [[524, 346, 128], [320, 247], left]);
m.add(17, 2, paint('acier', hexScrew(6, 35, 7)), [[600, 420, 152], [229, 175], up]);
m.add(18, 3, paint('acier', nut(6, 6, 7)), [[600, 384, 152], [254, 269], down]);
m.add(27, 3, paint('acier', stud(5, 18), cylinder([-3, 0, 0], [1, 0, 0], 4, 6, 0.4)), [[578, 414, 146], [259, 202], right]);
m.add(26, 2, paint('acier sombre', spring([578, 414, 140], [560, 476, 140], 6, 1.4, 14, true)), [[], [257, 171]]);
m.add(30, 2, paint('acier', washer(3.4, 8, 1.4)), [[524, 346, 162], [231, 233], right]);
m.add(31, 2, paint('acier', washer(3.4, 9.5, 2)), [[524, 346, 149], [237, 234], right]);
m.add(22, 3, paint('acier', sleeve([0, 0, -5], [0, 0, 5], 3.4, 9, 32, 1), cylinder([0, 7, 0], [0, 34, 0], 6, 6, 1), 'bronze', sleeve([0, 0, -6.4], [0, 0, 6.4], 3.2, 5.4, 24, 0.8)), [[524, 346, 141], [297, 236]]);
m.add(23, 3, paint('acier', nut(6, 5)), [[524, 381, 141], [295, 218], up]);
m.add(24, 3, paint('acier', cylinder([0, -26, 0], [0, 26, 0], 3, 20, 0.6), Array.from({ length: 12 }, (_, i) => cylinder([0, -25 + i * 1.8, 0], [0, -24 + i * 1.8, 0], 3.4, 16, 0.2)), cylinder([0, 20, 0], [0, 28, 0], 4.4, 6, 0.6)), [[524, 404, 141], [292, 199]]);
m.add(25, 1, paint('acier', socketScrew(6, 22)), [[524, 470, 160], [250, 137], right]);

// ------------------------------------------------------------------ Sélecteur, à gauche
m.add(28, 3, paint('laqué noir', side([[-15, 14], [14, 16], [14, -12], [6, -26], [30, -62], [18, -72], [-2, -58], [-16, -20]], -8, 5, { r: 8, bevel: 2, holes: [[0, 2, 6]] }), sleeve([0, 2, -11], [0, 2, 8], 6, 13, 36, 1.5), 'caoutchouc', sleeve([22, -64, -56], [22, -64, -6], 4, 10, 32, 3), Array.from({ length: 8 }, (_, i) => sleeve([22, -64, -52 + i * 5.6], [22, -64, -49 + i * 5.6], 9, 11.4, 28, 0.8)), 'acier', cylinder([22, -64, -58], [22, -64, 4], 4)), [[690, 380, -170], [582, 251]]);
m.add(29, 1, paint('acier', socketScrew(6, 25)), [[678, 366, -170], [585, 299], down]);

await m.write();
